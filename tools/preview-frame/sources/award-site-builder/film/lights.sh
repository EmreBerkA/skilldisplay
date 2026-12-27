# lights.sh <exr dir>: pack, encode AVIF/WebP into the site, write lights.json
cd /root/S/film; D=$1; mkdir -p pk ../site/public/light; echo '{' > pk/l.json
for s in forest mouth bench; do echo "\"$s\": $(../venv/bin/python prep.py $D $s pk)," >> pk/l.json; done
P=../venv/bin/python; $P look.py $D forest pk/forest-still.png .5,.0,.0,.02,.12,.45,.05,.4; $P look.py $D mouth pk/mouth-still.png .5,.2,.05,0,0,.02,.12,.1; $P look.py $D bench pk/bench-still.png .6,.4,.2,.05,0,.02,0,.3
echo "\"keys\": [$(grep KEY $D/bench.log | awk '{printf "%s[%.5f,%.5f,%s]", (NR>1?",":""), .5+$2/7.2, ($3/2+.012)/7.2, $4}')] }" >> pk/l.json
cd ../site; node /root/S/film/enc.mjs
