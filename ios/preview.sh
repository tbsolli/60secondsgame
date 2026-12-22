#!/bin/bash
set -euo pipefail
mkdir -p screenshots
for model in iPhone iPad; do
  id=$(xcrun simctl list devices available -j | python3 -c '
import json,sys
devices=json.load(sys.stdin)["devices"]
options=[d for r in devices if ".iOS-" in r for d in devices[r] if d["name"].startswith(sys.argv[1])]
assert options, "No simulator found"
print(max(options,key=lambda d:("Pro Max" in d["name"] or "13-inch" in d["name"],d["name"]))["udid"])
' "$model")
  xcrun simctl bootstatus "$id" -b
  xcrun simctl install "$id" build/Build/Products/Debug-iphonesimulator/App.app
  xcrun simctl launch "$id" io.github.tbsolli.sixtyseconds
  sleep 12
  xcrun simctl io "$id" screenshot "screenshots/$model.png"
  xcrun simctl shutdown "$id"
done
