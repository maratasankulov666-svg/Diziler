#!/bin/bash
# jn.sh <часть> — склеить листы vv в /tmp/e25/vv<часть>.jpg
python3 -c "
from PIL import Image
import glob
L=sorted(glob.glob('/tmp/e25/vv_$1_*.jpg'))
I=[Image.open(f) for f in L];o=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save('/tmp/e25/vv$1.jpg',quality=88)"
