#requires -Version 7.4
# Run under the same non-elevated Windows account as the existing Tutti client.
[CmdletBinding()]
param(
    [ValidateSet('Install','VerifyPackage','Prepare','Pair','Check','Enable','Disable','RotateToken','Status','Run')]
    [string] $Action = 'VerifyPackage'
)
if (-not $IsWindows -or [Environment]::MachineName -ine '@COMPUTER@') { throw 'Wrong or unverifiable computer. Stopped.' }
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$base = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'TuttiMissionControl-Home'
$archive = Join-Path $PSScriptRoot 'TuttiHome-win-arm64.zip'
$expected = '@PACKAGE_SHA256@'
$launcher = Join-Path $base 'Setup-TuttiHome.ps1'
$bin = Join-Path $base 'bin'
$settings = Join-Path $base 'origins.json'
$credential = Join-Path $base 'local.dpapi'
$journal = Join-Path $base 'home.sqlite'
$armed = Join-Path $base 'enabled'
$health = Join-Path $base 'health.txt'
$taskName = 'Tutti Mission Control - Home'
$account = [Security.Principal.WindowsIdentity]::GetCurrent()
$sid = $account.User
$pwsh = Join-Path $PSHOME 'pwsh.exe'
$dotnet = Join-Path $env:ProgramFiles 'dotnet\dotnet.exe'
$taskArgs = '-NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -File "' + $launcher + '" -Action Run'
$safeFailure = 'Setup stopped. Check permissions, runtime, package and private setup state.'

function Confirm-Package {
    if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -cne $expected) { throw 'package' }
    $zip = [IO.Compression.ZipFile]::OpenRead($archive)
    try {
        foreach ($entry in $zip.Entries) {
            if ($entry.FullName -cne $entry.Name -or $entry.Name -notmatch '^[a-z0-9][a-z0-9._-]*$') { throw 'entry' }
        }
        foreach ($file in 'MissionControl.Connector.dll','HomeCheck.dll','e_sqlite3.dll','authority.pem') {
            if (!$zip.GetEntry($file)) { throw 'payload' }
        }
    } finally { $zip.Dispose() }
}
function Confirm-Runtime {
    $exe = [IO.File]::ReadAllBytes($dotnet)
    $machine = [BitConverter]::ToUInt16($exe, [BitConverter]::ToInt32($exe,60) + 4)
    if ($machine -ne 0xAA64 -or
        -not ((& $dotnet --list-runtimes) -match '^Microsoft.NETCore.App 10\.0\.\d+ ')) { throw 'runtime' }
}
function New-PrivateDirectory([string] $Path) {
    if (Test-Path -LiteralPath $Path) { throw 'already installed' }
    $acl = [Security.AccessControl.DirectorySecurity]::new()
    $acl.SetOwner($sid)
    $acl.SetAccessRuleProtection($true,$false)
    $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new(
        $sid,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
    [IO.FileSystemAclExtensions]::Create([IO.DirectoryInfo]::new($Path), $acl)
    Confirm-PrivateDirectory $Path
}
function Confirm-PrivateDirectory([string] $Path) {
    $dir = Get-Item -Force -LiteralPath $Path
    if (!$dir.PSIsContainer -or ($dir.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'unsafe directory' }
    $acl = Get-Acl -LiteralPath $Path
    $rules = $acl.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier])
    if (!$acl.AreAccessRulesProtected -or $acl.GetOwner([Security.Principal.SecurityIdentifier]) -ne $sid -or
        $rules.Count -ne 1 -or $rules[0].IdentityReference -ne $sid -or $rules[0].AccessControlType -ne 'Allow') {
        throw 'private directory required'
    }
    foreach ($item in (Get-ChildItem -LiteralPath $Path -Force)) {
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'unsafe entry' }
        $child = Get-Acl -LiteralPath $item.FullName
        if ($child.AreAccessRulesProtected -or $child.GetAccessRules($true,$false,[Security.Principal.SecurityIdentifier]).Count) {
            throw 'unexpected access rules'
        }
    }
}
function Test-PrivateAddress([Net.IPAddress] $Ip) {
    if ($Ip.IsIPv4MappedToIPv6) { $Ip = $Ip.MapToIPv4() }
    $b = $Ip.GetAddressBytes()
    if ($b.Length -eq 16) { return (($b[0] -band 254) -eq 252) }
    return ($b[0] -eq 10 -or ($b[0] -eq 172 -and $b[1] -in 16..31) -or
        ($b[0] -eq 192 -and $b[1] -eq 168) -or ($b[0] -eq 100 -and $b[1] -in 64..127))
}
function Confirm-OriginSyntax($Config) {
    $remote = [Uri]::new($Config.board,[UriKind]::Absolute)
    if ($remote.Scheme -ne 'https' -or $remote.UserInfo -or $remote.HostNameType -ne 'Dns' -or
        $remote.IsLoopback -or $remote.Port -lt 1 -or $remote.GetLeftPart([UriPartial]::Authority) -cne $Config.board -or
        $remote.Host -notmatch '^[a-z0-9-]+(\.[a-z0-9-]+)+$' -or $remote.Host -match '\.(local|localhost)$') {
        throw 'invalid machine origin'
    }
    if ($Config.local -cne 'https://tutti.local') {
        if ($Config.local -cnotmatch '^http://127\.0\.0\.1:[1-9]\d{0,4}$' -or
            ([uri]$Config.local).GetLeftPart([UriPartial]::Authority) -cne $Config.local) { throw 'invalid local origin' }
    }
}
function Confirm-Origins($Config) {
    Confirm-OriginSyntax $Config
    $own = @([Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
        ForEach-Object { $_.GetIPProperties().UnicastAddresses } | ForEach-Object { $_.Address })
    if ($Config.board -cne 'https://machines.home.arpa:9443') { throw 'incorrect endpoint' }
    $ips = @([Net.IPAddress]::Parse('@ADDRESS@'))
    if (!$ips.Length -or !$own.Count) { throw 'DNS' }
    foreach ($ip in $ips) {
        if ($ip.IsIPv4MappedToIPv6) { $ip = $ip.MapToIPv4() }
        if (!(Test-PrivateAddress $ip) -or $ip -in $own -or [Net.IPAddress]::IsLoopback($ip)) { throw 'wrong host' }
    }
    if ($Config.local -ceq 'https://tutti.local') {
        $localIps = [Net.Dns]::GetHostAddresses('tutti.local')
        if (!$localIps.Length) { throw 'local DNS' }
        foreach ($ip in $localIps) { if (![Net.IPAddress]::IsLoopback($ip)) { throw 'nonlocal Tutti' } }
    }
}
function Read-Secret([string] $Prompt) {
    $value = Read-Host $Prompt -AsSecureString
    if (!$value.Length) { throw 'empty' }
    return $value
}
function Save-Token([Security.SecureString] $Token) {
    # Windows PowerShell secure-string serialization without a supplied key uses current-user DPAPI.
    $cipher = ConvertFrom-SecureString -SecureString $Token
    $roundtrip = ConvertTo-SecureString -String $cipher
    try { if ($roundtrip.Length -ne $Token.Length) { throw 'protection failed' } }
    finally { $roundtrip.Dispose() }
    $tempFile = Join-Path $base ([IO.Path]::GetRandomFileName())
    [IO.File]::WriteAllText($tempFile,$cipher)
    [IO.File]::Move($tempFile,$credential,$true)
}
function Get-Token {
    return (ConvertTo-SecureString -String ([IO.File]::ReadAllText($credential)))
}
function Invoke-Child([string] $Mode, $Config, [Security.SecureString] $Token, [Security.SecureString] $Code) {
    Confirm-Origins $Config
    $start = [Diagnostics.ProcessStartInfo]::new()
    $start.FileName = $dotnet
    $start.WorkingDirectory = $bin
    $start.UseShellExecute = $false
    $start.CreateNoWindow = $true
    $start.RedirectStandardInput = $true
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    $start.StandardInputEncoding = [Text.UTF8Encoding]::new($false)
    $start.Environment.Clear()
    foreach ($key in 'SystemRoot','WINDIR','ProgramFiles','USERPROFILE','LOCALAPPDATA','TEMP','TMP','SystemDrive') {
        $val = [Environment]::GetEnvironmentVariable($key)
        if ($val) { $start.Environment[$key] = $val }
    }
    $start.Environment['PATH'] = (Split-Path $dotnet) + ';' + [Environment]::SystemDirectory
    $start.Environment['NO_PROXY'] = '*'
    $start.Environment['DOTNET_CLI_TELEMETRY_OPTOUT'] = '1'
    $start.Environment['DOTNET_NOLOGO'] = '1'
    $start.Environment['DISPATCH_NAME'] = '@COMPUTER@'
    $start.Environment['DISPATCH_JOURNAL'] = $journal
    $start.Environment['DISPATCH_URL'] = $Config.board
    $start.Environment['DISPATCH_ADDRESS'] = '@ADDRESS@'
    $start.Environment['DISPATCH_CA'] = Join-Path $bin 'authority.pem'
    $start.Environment['TUTTI_URL'] = $Config.local
    $plain = $null
    $process = $null
    try {
        if ($null -ne $Token) {
            $plain = [Net.NetworkCredential]::new('client',$Token).Password
            if ($plain -notmatch '^[!-~]+$') { throw 'token format' }
        }
        if ($Mode -eq 'Work') {
            $start.ArgumentList.Add('MissionControl.Connector.dll')
            $start.ArgumentList.Add('--once')
            $start.Environment['TUTTI_TOKEN'] = $plain
            $start.Environment['DISPATCH_JOBS'] = '1'
            $start.Environment['DISPATCH_PEERS'] = '1'
            $start.Environment['DISPATCH_FACTORY'] = '1'
            $start.Environment['DISPATCH_RESULTS'] = '0'
        } else {
            $start.ArgumentList.Add('HomeCheck.dll')
            $start.ArgumentList.Add($Mode)
        }
        $process = [Diagnostics.Process]::Start($start)
        $null = $start.Environment.Remove('TUTTI_TOKEN')
        $out = $process.StandardOutput.BaseStream.CopyToAsync([IO.Stream]::Null)
        $err = $process.StandardError.BaseStream.CopyToAsync([IO.Stream]::Null)
        if ($Mode -notin 'Work','Guard','Boundary') {
            $process.StandardInput.WriteLine($plain)
            if ($Mode -eq 'Pair') {
                $secret = [Net.NetworkCredential]::new('code',$Code).Password
                if ($secret -cnotmatch '^[A-F0-9]{16}$') { throw 'code format' }
                $process.StandardInput.WriteLine($secret)
            }
        }
        $process.StandardInput.Close()
        $plain = $secret = $null
        $process.WaitForExit()
        $out.GetAwaiter().GetResult() | Out-Null
        $err.GetAwaiter().GetResult() | Out-Null
        return $process.ExitCode
    } finally {
        $start.Environment.Clear()
        $plain = $secret = $null
        if ($null -ne $process) { $process.Dispose() }
    }
}
function Confirm-Result([int] $Result) {
    if (!$Result) { return }
    $script:safeFailure = switch ($Result) {
        11 { 'Machine endpoint, TLS, scope header or owner-route isolation failed. Check the Mac.' }
        12 { 'Local Tutti job-list read failed. Verify the local origin and dedicated credential.' }
        13 { 'Missing, busy, mismatched or previously attempted journal. Preserve it. Check Home before recovery.' }
        14 { 'Invalid code format. No enrollment attempted.' }
        15 { 'Enrollment rejected or uncertain. Do not repeat. Check Home and preserve all files.' }
        16 { 'Machine session, board or identity did not match. Check Home and the original journal.' }
        17 { 'Home advertisement failed. Preserve the journal and use Check after repair.' }
        18 { 'Home accepted contact. CPU, factory or peer data incomplete. Fix local reads and run Check.' }
        19 { 'Home accepted contact. Tutti is not accepting work or has no configured slots.' }
        default { 'Setup check failed. Verify runtime, package, identity and access.' }
    }
    throw 'check'
}

function Get-HomeTask {
    $task = Get-ScheduledTask -TaskPath '\' -TaskName $taskName -ErrorAction SilentlyContinue
    if ($null -ne $task) {
        $owner = $task.Principal.UserId
        if ($owner -notin $account.Name,$sid.Value) {
            $owner = [Security.Principal.NTAccount]::new($owner).Translate([Security.Principal.SecurityIdentifier]).Value
        }
        if ($task.Actions.Count -ne 1 -or $task.Actions[0].Execute -ine $pwsh -or
            $task.Actions[0].Arguments -cne $taskArgs -or $owner -notin $account.Name,$sid.Value -or
            [string]$task.Principal.RunLevel -notin 'Limited','0' -or [string]$task.Principal.LogonType -notin 'Interactive','3') {
            throw 'task collision'
        }
    }
    return $task
}
function Start-HomeTask {
    $task = Get-HomeTask
    if ($null -eq $task) {
        $principal = New-ScheduledTaskPrincipal -UserId $account.Name -LogonType Interactive -RunLevel Limited
        $trigger = New-ScheduledTaskTrigger -AtLogOn -User $account.Name
        $job = New-ScheduledTaskAction -Execute $pwsh -Argument $taskArgs -WorkingDirectory $base
        $options = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -RestartCount 10 -RestartInterval ([TimeSpan]::FromMinutes(1)) -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
        Register-ScheduledTask -TaskName $taskName -TaskPath '\' -Action $job -Trigger $trigger -Principal $principal -Settings $options | Out-Null
        $task = Get-HomeTask
        if (!$task) { throw 'registration' }
    }
    if ($task.State -eq 'Disabled') { Enable-ScheduledTask -InputObject $task | Out-Null }
    [IO.File]::WriteAllText($health,'Starting')
    [IO.File]::WriteAllText($armed,'direct')
    Start-ScheduledTask -InputObject $task
}
function Start-Polling($Config) {
    $lease = [IO.File]::Open((Join-Path $base 'worker.lock'),'OpenOrCreate','ReadWrite','None')
    try {
        while ([IO.File]::Exists($armed)) {
            $state = 'Retrying'
            $delay = 30
            $token = $null
            try {
                $status = Invoke-Child Guard $Config $null $null
                if (!$status -and [IO.File]::Exists($armed)) {
                    $token = Get-Token
                    if ((Invoke-Child Work $Config $token $null) -eq 0) { $state = 'Poll completed'; $delay = 10 }
                }
            } catch { $state = 'Retrying' }
            finally { if ($null -ne $token) { $token.Dispose() } }
            [IO.File]::WriteAllText($health,$state)
            for ($n = 0; $n -lt $delay -and [IO.File]::Exists($armed); $n++) { Start-Sleep -Seconds 1 }
        }
        [IO.File]::WriteAllText($health,'Stopped')
    } finally { $lease.Dispose() }
}
function Confirm-Operator([string] $Text) {
    if ((Read-Host ($Text + ' Type YES to confirm')) -cne 'YES') {
        $script:safeFailure = 'Confirmation absent. Stopped.'
        throw 'stopped'
    }
}
function New-LocalClient([string] $Origin) {
    $web = [Microsoft.PowerShell.Commands.WebRequestSession]::new()
    $request = @{WebSession=$web; MaximumRedirection=0; NoProxy=$true; TimeoutSec=15}
    $null = Invoke-RestMethod @request -Uri "$Origin/api/session"
    $csrf = $web.Cookies.GetCookies([uri]$Origin)['__Host-Tutti-CSRF']
    if (!$csrf) { throw 'local session' }
    $headers = @{Origin=$Origin; 'X-CSRF-Token'=$csrf.Value}
    $response = Invoke-RestMethod @request -Uri "$Origin/api/client-tokens" -Method Post -Headers $headers `
        -ContentType 'application/json' -Body '{"name":"Mission Control Home","allowedOrigins":[]}'
    if (!$response.token) { throw 'local credential' }
    return ConvertTo-SecureString -String $response.token -AsPlainText -Force
}

function Invoke-HomeSetup {
    if ($Action -eq 'Install') {
        # Complete initial enrollment under the interactive user's permissions.
        foreach ($step in 'Prepare','Pair','Check') {
            & $pwsh -NoLogo -NoProfile -File $PSCommandPath -Action $step
            if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
        }
        if ((Read-Host 'Enable direct polling at sign-in and now? Type ENABLE or press Enter to leave it off') -ceq 'ENABLE') {
            & $pwsh -NoLogo -NoProfile -File $launcher -Action Enable
            if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
        }
        return
    }
    if ($Action -in 'VerifyPackage','Prepare') {
        $script:safeFailure = 'Verify the original package, native Windows ARM64 .NET 10 runtime and PowerShell version.'
        Confirm-Runtime
        Confirm-Package
        if ($Action -eq 'VerifyPackage') {
            Write-Output 'Host, runtime, archive digest and layout verified. No installation or network check.'
            return
        }
    }
    if ([Security.Principal.WindowsPrincipal]::new($account).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        $script:safeFailure = 'Use the regular, non-elevated Tutti user session.'
        throw 'elevated'
    }
    if ($Action -eq 'Prepare') {
        $script:safeFailure = 'Setup location or task is occupied. Reuse the original setup. Check Home before proceeding.'
        if ((Test-Path -LiteralPath $base) -or (Get-HomeTask)) { throw 'exists' }
        $config = [pscustomobject]@{
            board = 'https://machines.home.arpa:9443'
            local = (Read-Host 'Existing Tutti origin, Enter for https://tutti.local or known http://127.0.0.1:port')
        }
        if (!$config.local) { $config.local = 'https://tutti.local' }
        $script:safeFailure = 'Rejected origins or private address. Check the private Mac address and loopback Tutti origin.'
        Confirm-Origins $config
        $script:safeFailure = 'Private folder or unpack failed. Preserve any existing files.'
        New-PrivateDirectory $base
        [IO.Compression.ZipFile]::ExtractToDirectory($archive,$bin)
        Copy-Item -LiteralPath $PSCommandPath -Destination $launcher
        [IO.File]::WriteAllText($settings,($config | ConvertTo-Json -Compress))
        Confirm-PrivateDirectory $base
    } else {
        $script:safeFailure = 'Private installation missing or ACL changed. Do not create another registration.'
        Confirm-PrivateDirectory $base
    }
    if ($Action -eq 'Run') {
        if (![IO.File]::Exists($armed)) { return }
        Confirm-Runtime
        Start-Polling ([IO.File]::ReadAllText($settings) | ConvertFrom-Json)
        return
    }
    if ($Action -eq 'Disable') {
        $script:safeFailure = 'Check task ownership and permissions. Confirm it stops before maintenance.'
        [IO.File]::Delete($armed)
        $task = Get-HomeTask
        if ($task) { Disable-ScheduledTask -InputObject $task | Out-Null }
        Write-Output 'Further polls disabled. Wait for the current cycle to finish before maintenance.'
        return
    }
    if ($Action -eq 'Status') {
        $task = Get-HomeTask
        if ($task) { Write-Output ('Task state ' + $task.State) } else { Write-Output 'No matching task visible.' }
        if ([IO.File]::Exists($health)) {
            $status = [IO.File]::ReadAllText($health)
            if ($status -in 'Starting','Stopped','Retrying','Poll completed') {
                $age = [Math]::Round(([DateTime]::UtcNow - [IO.File]::GetLastWriteTimeUtc($health)).TotalSeconds)
                Write-Output ("Last local state $status ($age seconds ago). Verify contact on Home.")
            }
        }
        return
    }
    $script:safeFailure = 'Stop with Disable first and wait for the previous cycle, or check for another setup.'
    if ([IO.File]::Exists($armed)) { throw 'running' }
    $lease = [IO.File]::Open((Join-Path $base 'worker.lock'),'OpenOrCreate','ReadWrite','None')
    $token = $code = $null
    try {
        $script:safeFailure = 'Verify runtime, private configuration, private address and local loopback resolution.'
        Confirm-Runtime
        $config = [IO.File]::ReadAllText($settings) | ConvertFrom-Json
        Confirm-Origins $config
        if ($Action -in 'Prepare','RotateToken') {
            $script:safeFailure = 'Token check or current-user DPAPI failed. Fix access and use RotateToken. No enrollment attempted.'
            Confirm-Result (Invoke-Child Boundary $config $null $null)
            if ($Action -eq 'Prepare' -and $config.local -ceq 'https://tutti.local' -and
                (Read-Host 'Type CREATE for a dedicated local Tutti client or press Enter to provide its token') -ceq 'CREATE') {
                $script:safeFailure = 'Client setup failed. Check local Tutti clients and use RotateToken. No enrollment attempted.'
                $token = New-LocalClient $config.local
                Save-Token $token
                Confirm-Result (Invoke-Child Probe $config $token $null)
            } else {
                $token = Read-Secret 'Dedicated local Tutti client token, without Bearer'
                Confirm-Result (Invoke-Child Probe $config $token $null)
                Save-Token $token
            }
            Write-Output 'Local job list and machine boundary checked. Token protected. No enrollment or job submission.'
            return
        }
        $script:safeFailure = 'Cannot read the protected local credential. Run RotateToken under the installing account.'
        $token = Get-Token
        if ($Action -eq 'Pair') {
            $script:safeFailure = 'Existing or attempted registration. Preserve the journal and use Check. Do not pair again.'
            if ((Get-ChildItem -LiteralPath $base -Filter 'home.sqlite*' -Force) -or (Get-HomeTask)) { throw 'duplicate' }
            Confirm-Operator 'Home has no prior @COMPUTER@ registration and no other connector, task or journal exists for it.'
            Confirm-Result (Invoke-Child Probe $config $token $null)
            $script:safeFailure = 'Pairing incomplete. Check Home and local state before any retry.'
            $code = Read-Secret 'Fresh Home code, entered privately'
            Confirm-Result (Invoke-Child Pair $config $token $code)
        } else {
            $script:safeFailure = 'Unable to check the original registration. Preserve the journal.'
            Confirm-Result (Invoke-Child Check $config $token $null)
        }
        Write-Output 'Home identity and telemetry advertisement accepted. Direct jobs still off. Verify Home on the Mac.'
        if ($Action -ne 'Enable') { return }
        Confirm-Operator 'Home shows exactly one matching registration, no eligible work is waiting, and direct jobs are now authorized.'
    } finally {
        if ($null -ne $token) { $token.Dispose() }
        if ($null -ne $code) { $code.Dispose() }
        $lease.Dispose()
    }
    $script:safeFailure = 'Startup failed. Inspect the task and permissions. Do not repeat pairing.'
    try { Start-HomeTask } catch { [IO.File]::Delete($armed); throw }
    Write-Output 'Requested direct polling now and at future sign-ins. Check Status and verify fresh contact on Home.'
}
try { Invoke-HomeSetup } catch {
    if ($Action -ne 'Run') { [Console]::Error.WriteLine($safeFailure) }
    exit 1
}
