# Connect Windows ARM64 to Home

These scripts add a private HTTPS listener to an existing Mac installation and prepare a package for one Windows computer. The passwordless UI stays on loopback. The gateway permits one private IPv4 source, checks SNI and Host, and forwards only the six machine routes. Enrollment still requires a single-use code. Later requests require the machine credential.

## Mac

Use a trusted LAN with stable DHCP reservations. Check the Windows computer name and both IPv4 addresses first. Confirm Home has no previous registration for the computer, including an offline one. Keep the API on loopback with the existing owner origin `https://tutti-mission-control.local`. Use a regular account with .NET 10 SDK, OpenSSL 3 or newer, Python 3 and zip.

From the repository root, set `MAC_IP`, `WINDOWS_IP`, `API_PORT` and `COMPUTER` privately. The port is the current Mission Control API port on the Mac. The computer name is the Windows computer name.

```bash
tools/home/install-mac.sh "$MAC_IP" "$WINDOWS_IP" "$API_PORT"
tls="$HOME/Library/Application Support/Tutti Mission Control/private-gateway/tls"
tools/home/package-windows.sh "$MAC_IP" "$COMPUTER" "$tls" "$HOME/Connect-Home.zip"
```

The Mac script installs the gateway as the current user's LaunchAgent on TCP 9443. It calls `create-tls.sh` on first install. Keep the signing key offline in protected storage after issuance. The server certificate lasts 365 days. Renew under the same authority before expiry and restart the service. Repackage when changing the address or authority. Preserve all journals. Do not put private configuration, certificates, keys or generated packages in Git.

Transfer the outer ZIP privately and compare the printed SHA-256 on Windows with `Get-FileHash .\Connect-Home.zip`. It contains a templated launcher and an inner ZIP. The launcher checks the target computer and the inner digest. Only the application trusts the dedicated authority. The client connects to the configured private IP with the TLS name `machines.home.arpa`, without changing OS trust or DNS.

## Windows

Use native ARM64 .NET 10, PowerShell 7.4 or later and the regular Windows account running Tutti. Keep the normal script execution policy. Extract the outer ZIP only. In that directory run:

```powershell
.\Setup-TuttiHome.ps1 -Action Install
```

1. Accept the default local Tutti origin for a standard installation. For a custom loopback port provide its verified numeric HTTP origin and a dedicated token manually.
2. Type `CREATE` to provision a dedicated local Tutti client, or enter an existing dedicated credential at the masked prompt. The setup verifies the HTTPS boundary and a job-list read. It protects the token with current-user DPAPI.
3. Confirm there is no prior registration or journal. At the code prompt open Home → Machines → Pair machine on the Mac. Enter the code privately within ten minutes. Pair and Check send telemetry with jobs disabled.
4. Confirm one matching Home entry with fresh contact and reachable Tutti. Only type `ENABLE` and confirm if the queue is clear and polling is authorized. This starts real work polling now and at future sign-ins. An unassigned job can be claimed. Tutti decides where a claimed job runs. Workflow templates and result sharing remain off.

## Check and recover

```powershell
$setup = Join-Path $env:LOCALAPPDATA 'TuttiMissionControl-Home\Setup-TuttiHome.ps1'
& $setup -Action Status
```

The installer also supports individual actions. Use `VerifyPackage` and `Prepare` from the extracted folder. Use the installed copy for `Pair`, `Check`, `Enable`, `Disable`, `RotateToken` and `Status`. Disable waits for the active cycle to finish in the background. Wait for Stopped before maintenance. Check sends a single snapshot without claims. Enable starts the limited scheduled task. Verify the same machine ID and advancing contact after two polls and again after sign-in.

If setup stops, preserve the directory and attempt marker. Check Home and use Check before considering a retry. Never repeat an uncertain enrollment. For a missing or invalid client credential after preparation use RotateToken with a dedicated token. Do not delete other clients. If the scheduled task is unavailable, check permissions in the signed-in account. A Tutti job workspace cannot install services for that user.

Inspect the Mac service with `launchctl print gui/$(id -u)/to.tutti.mission-control.private`. To stop it, run `launchctl bootout gui/$(id -u)/to.tutti.mission-control.private` and move the corresponding plist out of LaunchAgents. Preserve the private gateway directory. A different source address is denied before the TLS handshake. Keep port 9443 off public networks and never forward the UI or Tutti ports.
