#!/bin/bash
# Build a per-computer ARM64 package. No private key or enrollment code enters it.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
address=${1:?Mac private IPv4}
computer=${2:?Windows computer name}
tls=${3:?Absolute TLS directory}
output=${4:?Absolute path for a new setup ZIP}
[[ "$tls" = /* && "$output" = /*.zip && ! -e "$output" ]]
python3 - "$address" "$computer" <<'PY'
from ipaddress import IPv4Address, IPv4Network
import re, sys
if not any(IPv4Address(sys.argv[1]) in IPv4Network(net) for net in ['10.0.0.0/8','172.16.0.0/12','192.168.0.0/16']):
    sys.exit('Use a private LAN address')
if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9-]{0,14}',sys.argv[2]):
    sys.exit('Invalid Windows computer name')
PY
openssl verify -CAfile "$tls/authority.pem" -verify_hostname machines.home.arpa "$tls/server.pem"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
mkdir "$stage/package"
for project in MissionControl.Connector HomeCheck; do
  dotnet publish "backend/$project" -c Release -r win-arm64 --no-self-contained \
    -p:UseAppHost=false -p:DebugType=None -o "$stage/$project"
  cp "$stage/$project/"*.{dll,json} "$stage/package/"
done
cp "$tls/authority.pem" "$stage/package/"
cp LICENSE "$stage/package/"
(cd "$stage/package" && zip -q -X ../TuttiHome-win-arm64.zip ./*)
digest=$(shasum -a 256 "$stage/TuttiHome-win-arm64.zip" | awk '{print toupper($1)}')
sed -e "s/@PACKAGE_SHA256@/$digest/" -e "s/@COMPUTER@/$computer/g" -e "s/@ADDRESS@/$address/g" \
    tools/home/Setup-TuttiHome.ps1 > "$stage/Setup-TuttiHome.ps1"
(cd "$stage" && zip -q -X "$output" Setup-TuttiHome.ps1 TuttiHome-win-arm64.zip)
shasum -a 256 "$output"
