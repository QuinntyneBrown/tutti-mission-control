#!/bin/bash
# Create a dedicated offline authority and a server certificate outside the checkout.
set -euo pipefail
umask 077
dir=${1:?Supply a new private directory}
mkdir "$dir"
cd "$dir"
openssl req -x509 -newkey rsa:3072 -nodes -keyout authority.key -out authority.pem \
  -sha256 -days 1825 -subj '/CN=Home machine gateway authority' \
  -addext 'basicConstraints=critical,CA:TRUE,pathlen:0' -addext 'keyUsage=critical,keyCertSign,cRLSign'
openssl req -new -newkey rsa:2048 -nodes -keyout server.key -out server.csr -subj '/CN=machines.home.arpa'
cat > server.ext <<'EXT'
subjectAltName=DNS:machines.home.arpa
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
EXT
openssl x509 -req -in server.csr -CA authority.pem -CAkey authority.key \
  -set_serial "0x$(openssl rand -hex 16)" -out server.pem -days 365 -sha256 -extfile server.ext
openssl verify -CAfile authority.pem -verify_hostname machines.home.arpa server.pem
