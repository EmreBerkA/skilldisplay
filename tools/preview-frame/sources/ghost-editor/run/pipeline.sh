#!/usr/bin/env bash
# the run, end to end (sandbox paths). Skill: kurbaitaev/ghost-editor at 3f0fd7dd32f78b1d75542fbc7d3ff9e673b5c130.
set -euo pipefail
G=/tmp/claude-0/ge2; S=$G/skill; P=$G/reel; R=$G/run
export PATH=$G/venv/bin:$PATH DO_NOT_TRACK=1 HYPERFRAMES_NO_TELEMETRY=1 HF_CLI_TELEMETRY_DISABLED=1
cp docs/samples/tos-05-vertical.mp4 $G/work/raw.mp4                       # the raw phone take, as provided
bash $S/scripts/prep.sh $G/work/raw.mp4 $P                                # 1080x1920, 30 fps, voice at -16 LUFS
mkdir -p $P/build
python $S/scripts/face_track.py $P/assets/talk.mp4 --out $P/build/face.json
python $R/mkwords.py $P/build/words.whisper.json                          # Whisper weights unreachable: see README
python $S/scripts/transcribe.py $P/assets/talk.mp4 --raw $P/build/words.whisper.json --out $P/build/words.whisper.json
python $S/scripts/autocut.py $P/assets/talk.mp4 --noise -30               # tried: 0 pauses found (score bed)
ffmpeg -v error -y -i $P/assets/talk.mp4 -vn -ac 1 -ar 48000 $G/work/talk.wav
python $S/recipes/clean-os/assemble.py $P                                 # cut.json -> wide.mp4, voice.wav, edl_map.json
python $R/cutwords.py $P                                                  # word times in edit seconds
cp $P/assets/wide.mp4 $P/assets/plate.mp4
python $S/scripts/face_track.py $P/assets/plate.mp4 --out $P/build/face.json
echo '[]' > $P/build/cover_windows.json
python $R/sfx_standins.py $S/library/sfx                                  # Mixkit unreachable: silent stand-ins
(cd $P && python tools/build.py .)                                        # the Kinetic doc builder
cp $G/hf/node_modules/gsap/dist/gsap.min.js $P/assets/gsap.min.js         # jsDelivr unreachable: same file from npm
sed -i 's#https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js#assets/gsap.min.js#' $P/index.html
cd $G/hf                                                                  # hyperframes@0.8.159 installed here
bash $S/scripts/hf.sh lint $P
bash $S/scripts/hf.sh snapshot $P -o $G/work/snaps --no-end --describe false --at 0.2,0.35,0.6,1.3,2.2,2.95,3.3,4.0
bash $S/scripts/hf.sh render $P -o $P/build/reel.mp4 -q delivery
