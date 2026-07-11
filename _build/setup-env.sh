#!/usr/bin/env bash
# Elmビルド環境の再構築(サンドボックスがARM64でも動く手順)
# 前提: package.elm-lang.org は遮断されている想定 → GitHub cloneで代替
set -e
mkdir -p /tmp/elmtool && cd /tmp/elmtool
npm init -y -s >/dev/null 2>&1 || true
npm i -s @lydell/elm jsdom elm-format >/dev/null 2>&1
node_modules/.bin/elm --version

ELMHOME=/tmp/elmhome; PKG=$ELMHOME/0.19.1/packages; mkdir -p $PKG
clone() { d=$PKG/$1/$2/$3; [ -f $d/elm.json ] && return 0; rm -rf $d; git clone -q --depth 1 --branch $3 https://github.com/$1/$2.git $d && rm -rf $d/.git; }
clone elm browser 1.0.2; clone elm core 1.0.5; clone elm html 1.0.0
clone elm json 1.1.3;    clone elm random 1.0.0; clone elm time 1.0.0
clone elm url 1.0.0;     clone elm virtual-dom 1.0.3
clone elm http 2.0.0;    clone elm bytes 1.0.8;  clone elm file 1.0.5

python3 - << 'PY'
import struct
pkgs = [("elm","browser",(1,0,2)),("elm","bytes",(1,0,8)),("elm","core",(1,0,5)),
        ("elm","file",(1,0,5)),("elm","html",(1,0,0)),("elm","http",(2,0,0)),
        ("elm","json",(1,1,3)),("elm","random",(1,0,0)),("elm","time",(1,0,0)),
        ("elm","url",(1,0,0)),("elm","virtual-dom",(1,0,3))]
out = bytearray(struct.pack(">qq", len(pkgs), len(pkgs)))
for a,p,(x,y,z) in pkgs:
    A,P=a.encode(),p.encode()
    out += bytes([len(A)])+A+bytes([len(P)])+P+bytes([x,y,z])+struct.pack(">q",0)
open("/tmp/elmhome/0.19.1/packages/registry.dat","wb").write(out)
print("registry.dat OK")
PY
echo "ビルド例: cd examples/counter && ELM_HOME=/tmp/elmhome HTTP_PROXY=. HTTPS_PROXY=. /tmp/elmtool/node_modules/.bin/elm make src/Main.elm --optimize --output=elm.js"
