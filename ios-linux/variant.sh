# Varianterna för bygget i WSL – samma två appar som app/tools/variant.mjs (och asc-xtool.mjs --variant).
#   . ios-linux/variant.sh <konsol|telefon>     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-konsol}
case "$VARIANT" in
  konsol)  APPNAMN=ConsoleEmpire;    BUNDLE=io.eightbitcat.consoleempire; APPID=6839358453; NAMN="Console Empire";    SCHEMA=consoleempire ;;
  telefon) APPNAMN=SmartphoneEmpire; BUNDLE=io.eightbitcat.mobilfabriken; APPID=6839119728; NAMN="Smartphone Empire"; SCHEMA=smartphoneempire ;;
  *) echo "okänd variant «$VARIANT» (konsol eller telefon)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
