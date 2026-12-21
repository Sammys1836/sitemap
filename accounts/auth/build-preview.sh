#!/bin/sh
set -eu
cd "$(dirname "$0")"
./node_modules/.bin/esbuild preview-entry.js --bundle --platform=browser --loader:.css=text --target=es2022 --format=iife --define:globalThis.BroadcastChannel=undefined --loader:.png=dataurl --loader:.woff2=dataurl --minify --outfile=preview/preview.js
cp sso-frame.js preview/
cp ../ecwid/session-frame.js ../ecwid/checkout-frame.js preview/
