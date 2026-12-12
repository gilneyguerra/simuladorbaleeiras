#!/bin/bash
# uso: snaps.sh ID saida.png camera1 camera2 ...
export PATH=$HOME/.local/bin:$PATH
ID=$1; OUT=$2; shift 2; i=0; files=""
for c in "$@"; do cad model snapshot $ID /tmp/_s$i.png --camera $c >/dev/null 2>&1; files="$files /tmp/_s$i.png"; i=$((i+1)); done
python3 - $OUT $files <<'PY'
import sys
from PIL import Image
out, fs = sys.argv[1], sys.argv[2:]
ims=[Image.open(f).resize((800,600)) for f in fs]
cols=2; rows=(len(ims)+1)//2
sh=Image.new('RGB',(800*cols,600*rows),'white')
for k,i in enumerate(ims): sh.paste(i,((k%cols)*800,(k//cols)*600))
sh.save(out)
PY
