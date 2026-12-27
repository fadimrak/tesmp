#!/usr/bin/env bash
# Modu Modrinth'teki kurulu 26.4 dosyalarıyla derler, dener, exports/ içine koyar ve mp profiline kurar. Kullanım: bash mod/derle.sh
set -euo pipefail
cd "$(dirname "$0")"
M="$(cygpath -m "$APPDATA")/ModrinthApp"; V="$M/meta/versions/26.4-0.20.1/26.4-0.20.1"; T="$(cygpath -m "$(mktemp -d)")"; CIK=../../exports
unzip -oqj "$M"/profiles/mp/mods/fabric-api-*.jar 'META-INF/jars/fabric-lifecycle-events-v1*' 'META-INF/jars/fabric-api-base*' -d "$T/api"
CP="$(python -I -X utf8 - "$V.json" "$M/meta/libraries" <<'P'
import json,os,sys
def yol(l):
    a=l.get('downloads',{}).get('artifact',{}).get('path')
    if a: return a
    g,n,v,*c=l['name'].split(':'); return f"{g.replace('.','/')}/{n}/{v}/{n}-{v}{''.join('-'+x for x in c)}.jar"
print(';'.join(p for p in (sys.argv[2]+'/'+yol(l) for l in json.load(open(sys.argv[1],encoding='utf8'))['libraries']) if os.path.exists(p)))
P
);$V.jar;$(ls "$T"/api/*.jar | tr '\n' ';')"
javac --release 25 -encoding UTF-8 -proc:none -d "$T/sinif" -cp "$CP" Siralama.java
javac --release 25 -encoding UTF-8 -proc:none -d "$T/deneme" -cp "$T/sinif;$CP" Deneme.java
(cd "$T" && java -Dfile.encoding=UTF-8 -cp "$T/sinif;$T/deneme;$CP" xyz.fadimrak.siralama.Deneme 2>&1) | grep -vE "WARNING|DEBUG" | tail -${SATIR:-1}
jar --create --file "$CIK/tesmp-siralama-1.0.0.jar" -C "$T/sinif" . -C . fabric.mod.json
rm -rf "$T"
# Oyun açıkken Windows eski jar'ı kilitler
cp "$CIK/tesmp-siralama-1.0.0.jar" "$M/profiles/mp/mods/" || { echo "Kurulamadı: oyunu kapatıp yeniden çalıştır"; exit 1; }
ls -l "$M/profiles/mp/mods/tesmp-siralama-1.0.0.jar"
