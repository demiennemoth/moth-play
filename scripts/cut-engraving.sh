#!/bin/bash
set -eu
original=$1
while read -r name x y w h;do
 convert "$original" -crop "${w}x${h}+${x}+${y}" +repage -alpha on -channel A -fx 'min(1,max(0,(max(r,max(g,b))-.024)*8))' +channel "engraving/$name.png"
done <<'CUT'
title 646 2 429 73
moth 36 2 241 74
phases 289 15 155 48
west 450 0 192 90
east 1081 0 181 90
spire 0 0 35 81
map 27 114 110 67
home 29 181 110 76
garden 26 257 111 92
shop 26 349 111 77
album 23 426 114 65
oracle 27 491 110 72
journal 26 564 112 82
vanitas 0 645 244 181
coin 1537 15 45 42
dust 1633 12 33 47
key 1264 841 106 54
gear 1499 839 59 59
bones 833 831 49 32
rule 546 845 284 11
rail 590 78 470 17
column 241 200 17 360
tip 196 849 36 42
end 477 849 35 42
fill 231 864 202 11
channel 442 858 29 21
gargoyle 1582 92 126 152
chain 1508 76 23 118
pendant 1555 97 22 148
web 1580 207 118 139
sw 9 822 57 86
se 1655 813 58 96
stone 580 820 218 11
CUT
for n in chain pendant web gargoyle column;do
 convert engraving/$n.png -channel A -fx 'min(1,max(0,(r-.093)*6))' +channel engraving/$n.png
done
convert engraving/moth.png -background none -gravity north -extent 241x106 engraving/moth.png
convert "$original" -crop 30x35+140+74 +repage -alpha on -channel A -fx 'min(1,r*6)' +channel /tmp/tail.png
convert engraving/moth.png /tmp/tail.png -geometry +104+72 -composite engraving/moth.png
convert engraving/se.png -region 13x18+0+47 -alpha transparent +region engraving/se.png
convert engraving/web.png -channel A -fx 'min(1,max(0,(r-.22)*7))' +channel engraving/web.png
convert engraving/se.png -channel A -fx 'i<14&&j>40&&j<70?0:a' +channel engraving/se.png
