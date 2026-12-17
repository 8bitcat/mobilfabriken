#!/usr/bin/env bash
# Lägger upp appen (variant konsol = Console Empire, telefon = Smartphone Empire) som SwiftPM-projekt för xtool i WSL
# (~/xt/<APPNAMN>, se variant.sh). Mallen är ios-linux/mall/ (@BUNDLE@, @APPNAMN@ … byts här).
# Före: på Windows i repot  cd app && npm ci && node tools/variant.mjs <variant> && node build.mjs && npx cap sync ios
# (bygg.sh gör allt i ordning).
#   bash ios-linux/forbered.sh <version> <byggnummer> [konsol|telefon]      (t.ex. 1.1 4; standard konsol)
set -euo pipefail
VERSION=${1:?version}
BUILD=${2:?byggnummer}
HAR=$(cd "$(dirname "$0")" && pwd)
. "$HAR/variant.sh" "${3:-konsol}"
REPO=$(cd "$HAR/.." && pwd)
APP="$REPO/app"
UT="${UT:-$HOME/xt/$APPNAMN}"
IOS="$APP/ios/App/App"
MALL="$HAR/mall"
fyll() { sed -e "s/@VERSION@/$VERSION/g" -e "s/@BUILD@/$BUILD/g" -e "s/@BUNDLE@/$BUNDLE/g" -e "s/@APPNAMN@/$APPNAMN/g" \
             -e "s/@NAMN@/$NAMN/g" -e "s/@SCHEMA@/$SCHEMA/g" "$1" | tr -d '\r'; }

[ -f "$IOS/public/index.html" ] || { echo "saknar $IOS/public – kör npx cap sync ios först"; exit 1; }
grep -q "\"$BUNDLE\"" "$IOS/capacitor.config.json" || { echo "capacitor.config.json är inte varianten $VARIANT ($BUNDLE) – kör node tools/variant.mjs $VARIANT + npx cap sync ios"; exit 1; }

mkdir -p "$UT"
# behåll .build (SwiftPM-cachen), byt allt annat
find "$UT" -mindepth 1 -maxdepth 1 ! -name .build ! -name xtool -exec rm -rf {} +
for f in Package.swift xtool.yml Info.plist; do fyll "$MALL/$f" > "$UT/$f"; done
grep -q '@[A-Z]*@' "$UT/Package.swift" "$UT/xtool.yml" "$UT/Info.plist" && { echo "mallen har kvar @…@"; exit 1; }
tr -d '\r' < "$IOS/App.entitlements" > "$UT/App.entitlements"

mkdir -p "$UT/Sources/$APPNAMN"
# @UIApplicationMain fungerar inte i ett bibliotek (xtool länkar appen som SwiftPM-bibliotek) → @main.
# Första raden i didFinishLaunching rör XtoolPluginer.klasser så att lld inte tar bort pluginerna.
tr -d '\r' < "$IOS/AppDelegate.swift" | sed -e 's/^@UIApplicationMain/@main/' \
  -e '/didFinishLaunchingWithOptions launchOptions/a\        _ = XtoolPluginer.klasser' > "$UT/Sources/$APPNAMN/AppDelegate.swift"
grep -q 'XtoolPluginer.klasser' "$UT/Sources/$APPNAMN/AppDelegate.swift" || { echo "hittade inte didFinishLaunching i AppDelegate.swift"; exit 1; }
cp "$MALL/XtoolPluginer.swift" "$UT/Sources/$APPNAMN/"
tr -d '\r' < "$IOS/SceneDelegate.swift" > "$UT/Sources/$APPNAMN/SceneDelegate.swift"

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

# 🏆 s2: vår egen Game Center-plugin (inget npm-paket)
rsync -a "$APP/plugins/game-center/" "$UT/plugins/game-center/"
# miljöslingorna i skalet: pluginen som pekar ut mappen miljo/ (js/core/miljo.js)
rsync -a "$APP/plugins/miljo/" "$UT/plugins/miljo/"

mkdir -p "$UT/res"
rsync -a "$IOS/public" "$IOS/capacitor.config.json" "$IOS/config.xml" "$UT/res/"
# cap sync känner inte till den egna pluginen: lägg den i packageClassList, annars hittar Capacitor den inte
python3 - "$UT/res/capacitor.config.json" <<'PY'
import json, sys
p = sys.argv[1]; c = json.load(open(p))
l = c.setdefault('packageClassList', [])
if 'GameCenterPlugin' not in l: l.append('GameCenterPlugin')
if 'MiljoPlugin' not in l: l.append('MiljoPlugin')
json.dump(c, open(p, 'w'), indent='\t')
PY
grep -q GameCenterPlugin "$UT/res/capacitor.config.json" || { echo "GameCenterPlugin saknas i capacitor.config.json"; exit 1; }
grep -q MiljoPlugin "$UT/res/capacitor.config.json" || { echo "MiljoPlugin saknas i capacitor.config.json"; exit 1; }
# Sonniss-slingorna (app/build.mjs → app/miljo-app) i skalet, utanför spelpaketet: de finns kvar efter självuppdateringar.
# Telefonspelet har inga, men mappen måste finnas för xtool.yml.
mkdir -p "$UT/res/miljo"
if [ -d "$APP/miljo-app" ] && ls "$APP/miljo-app"/*.m4a >/dev/null 2>&1; then cp "$APP/miljo-app"/*.m4a "$UT/res/miljo/"; else echo "inga miljöslingor i skalet" > "$UT/res/miljo/tom.txt"; fi
if [ "$VARIANT" = konsol ]; then n=$(ls "$UT/res/miljo"/*.m4a 2>/dev/null | wc -l); [ "$n" -ge 3 ] || { echo "Console Empire: $n miljöslingor i res/miljo (minst 3) – kör node build.mjs utan --ota"; exit 1; }; fi
for l in en sv es de fr pl it pt nl nb da id tr vi ar; do rsync -a "$IOS/$l.lproj" "$UT/res/"; done
echo "klart: $UT ($NAMN, $BUNDLE, version $VERSION, bygge $BUILD, $(ls "$UT/res/miljo"/*.m4a 2>/dev/null | wc -l) miljöslingor i skalet)"
