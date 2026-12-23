#!/bin/bash
# Install the private machine listener as a user LaunchAgent. The owner gateway is untouched.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
bind=${1:?Mac LAN IPv4}
peer=${2:?Remote machine LAN IPv4}
api=${3:?Existing Mission Control API loopback port}
root="$HOME/Library/Application Support/Tutti Mission Control/private-gateway"
label=to.tutti.mission-control.private
plist="$HOME/Library/LaunchAgents/$label.plist"
domain="gui/$(id -u)"
python3 - "$bind" "$peer" "$api" <<'PY'
from ipaddress import IPv4Address, IPv4Network
import sys
for ip in sys.argv[1:3]:
    if not any(IPv4Address(ip) in IPv4Network(net) for net in ['10.0.0.0/8','172.16.0.0/12','192.168.0.0/16']):
        sys.exit('Both addresses must be private LAN IPv4 addresses')
if sys.argv[1]==sys.argv[2] or not 0<int(sys.argv[3])<65536:
    sys.exit('Check addresses and loopback port')
PY
if ! /sbin/ifconfig | grep -F "inet $bind " >/dev/null; then echo 'Local address not assigned' >&2; exit 1; fi
if [[ -e "$plist" ]] || launchctl print "$domain/$label" >/dev/null 2>&1; then
  echo 'Existing installation. Preserve its TLS directory and review the LaunchAgent before changing configuration.' >&2
  exit 1
fi
curl --noproxy '*' -fsS -H 'Host: tutti-mission-control.local' "http://127.0.0.1:$api/api/session" |
  python3 -c 'import sys,json; sys.exit(0 if json.load(sys.stdin).get("localOwner") is True else 1)'
mkdir -p "$root" "$HOME/Library/LaunchAgents"
if [[ ! -d "$root/tls" ]]; then tools/home/create-tls.sh "$root/tls"; fi
openssl verify -CAfile "$root/tls/authority.pem" -verify_hostname machines.home.arpa "$root/tls/server.pem"
dotnet publish backend/MissionControl.Gateway -c Release -o "$root/bin"
python3 - "$plist" "$root" "$label" "$(command -v dotnet)" "$bind" "$peer" "$api" <<'PY'
import plistlib, sys
plist,root,label,dotnet,bind,peer,api=sys.argv[1:]
env=dict(MACHINE_BIND=bind,MACHINE_PEER=peer,DISPATCH_PORT=api,GATEWAY_PORT='9443',
         GATEWAY_CERT=root+'/tls/server.pem',GATEWAY_KEY=root+'/tls/server.key',
         DOTNET_NOLOGO='1',DOTNET_CLI_TELEMETRY_OPTOUT='1')
with open(plist,'xb') as f:
    plistlib.dump(dict(Label=label,ProgramArguments=[dotnet,root+'/bin/MissionControl.Gateway.dll'],
        WorkingDirectory=root,EnvironmentVariables=env,KeepAlive=True,RunAtLoad=True,
        ThrottleInterval=15,StandardOutPath=root+'/gateway.log',StandardErrorPath=root+'/gateway.log'),f)
PY
launchctl bootstrap "$domain" "$plist"
for i in {1..15}; do
  pid=$(launchctl list | awk -v label="$label" '$3==label {print $1}')
  if [[ "$pid" =~ ^[0-9]+$ ]] && /usr/sbin/lsof -nP -a -p "$pid" -iTCP@"$bind":9443 -sTCP:LISTEN >/dev/null; then
    echo 'Private gateway listening. Verify from the approved computer before pairing.'
    exit 0
  fi
  sleep 1
done
echo 'Listener did not start. Inspect the private gateway log.' >&2
exit 1
