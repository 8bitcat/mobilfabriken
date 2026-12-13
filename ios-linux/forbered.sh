#!/usr/bin/env bash
# Lägger upp Console Empire som SwiftPM-projekt för xtool i WSL (~/xt/ConsoleEmpire).
# Före: på Windows i repot  cd app && npm ci && node tools/variant.mjs konsol && node build.mjs && npx cap sync ios
#   bash ios-linux/forbered.sh <version> <byggnummer>      (t.ex. 1.1 4)
set -euo pipefail
VERSION=${1:?version}
BUILD=${2:?byggnummer}
HAR=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HAR/.." && pwd)
APP="$REPO/app"
UT="${UT:-$HOME/xt/ConsoleEmpire}"
IOS="$APP/ios/App/App"

[ -f "$IOS/public/index.html" ] || { echo "saknar $IOS/public – kör npx cap sync ios först"; exit 1; }
grep -q consoleempire "$IOS/capacitor.config.json" || { echo "capacitor.config.json är inte konsol-varianten"; exit 1; }

mkdir -p "$UT"
# behåll .build (SwiftPM-cachen), byt allt annat
find "$UT" -mindepth 1 -maxdepth 1 ! -name .build ! -name xtool -exec rm -rf {} +
cp "$HAR/ConsoleEmpire/Package.swift" "$HAR/ConsoleEmpire/xtool.yml" "$UT/"
sed -e "s/@VERSION@/$VERSION/" -e "s/@BUILD@/$BUILD/" "$HAR/ConsoleEmpire/Info.plist" | tr -d '\r' > "$UT/Info.plist"
tr -d '\r' < "$IOS/App.entitlements" > "$UT/App.entitlements"

mkdir -p "$UT/Sources/ConsoleEmpire"
# @UIApplicationMain fungerar inte i ett bibliotek (xtool länkar appen som SwiftPM-bibliotek) → @main.
# Första raden i didFinishLaunching rör XtoolPluginer.klasser så att lld inte tar bort pluginerna.
tr -d '\r' < "$IOS/AppDelegate.swift" | sed -e 's/^@UIApplicationMain/@main/' \
  -e '/didFinishLaunchingWithOptions launchOptions/a\        _ = XtoolPluginer.klasser' > "$UT/Sources/ConsoleEmpire/AppDelegate.swift"
grep -q 'XtoolPluginer.klasser' "$UT/Sources/ConsoleEmpire/AppDelegate.swift" || { echo "hittade inte didFinishLaunching i AppDelegate.swift"; exit 1; }
cp "$HAR/ConsoleEmpire/XtoolPluginer.swift" "$UT/Sources/ConsoleEmpire/"
tr -d '\r' < "$IOS/SceneDelegate.swift" > "$UT/Sources/ConsoleEmpire/SceneDelegate.swift"

mkdir -p "$UT/plugins"
for p in @capacitor-community/in-app-review @capacitor/app @capacitor/local-notifications @capacitor/push-notifications \
         @capgo/capacitor-updater @capgo/native-purchases; do
  n=${p#*/}
  rsync -a --exclude android --exclude node_modules "$APP/node_modules/$p/" "$UT/plugins/$n/"
  # npm-paketen saknar ibland testmappar som deras Package.swift pekar på (capgo-updater) – SwiftPM vägrar då
  grep -oE 'path: *"[^"]+"' "$UT/plugins/$n/Package.swift" | sed -E 's/path: *"([^"]+)"/\1/' | while read -r d; do
    if [ ! -e "$UT/plugins/$n/$d" ]; then mkdir -p "$UT/plugins/$n/$d"; echo "// tom (saknas i npm-paketet)" > "$UT/plugins/$n/$d/Tom.swift"; fi
  done
done

mkdir -p "$UT/res"
rsync -a "$IOS/public" "$IOS/capacitor.config.json" "$IOS/config.xml" "$UT/res/"
for l in en sv es de fr pl it pt nl nb da id tr vi ar; do rsync -a "$IOS/$l.lproj" "$UT/res/"; done
echo "klart: $UT (version $VERSION, bygge $BUILD)"
