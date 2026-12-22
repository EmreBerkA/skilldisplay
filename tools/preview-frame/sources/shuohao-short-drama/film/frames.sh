#!/bin/bash
# previs stills -> storyboard frame slots (<segment>/f<cut>.png), as the report expects
S=$1; F=$2
cp $S/build/shots/door.png $F/E01-01/f1.png
cp $S/build/shots/master.png $F/E01-01/f2.png
cp $S/build/shots/cupsclose.png $F/E01-03/f3.png
true
