R="node .design-review/render.mjs .design-review/page/index.html --out"
D=.design-review/shots/$(cat .design-review/round.txt)
mkdir -p $D
$R $D --widths sweep > .design-review/log.txt 2>&1 || true
$R $D/sweep --widths sweep --motion --steps .design-review/steps-sweep.json >> .design-review/log.txt 2>&1 || true
$R $D/resize --widths 1440 --motion --steps .design-review/steps-resize.json >> .design-review/log.txt 2>&1 || true
$R $D/resize --widths 1440 --steps .design-review/steps-resize.json >> .design-review/log.txt 2>&1 || true
$R $D/detail --widths 1440,390 --motion --steps .design-review/steps.json >> .design-review/log.txt 2>&1 || true
cp .design-review/log.txt $D/log.txt

cp .design-review/log.txt $D/log.txt
for P in new old; do
  F=.design-review/page/index.html; [ $P = old ] && F=.design-review/page/old.html
  C=$D/cmp-$P
  node .design-review/render.mjs $F --out $C --widths 320,390,600,768,1024,1440,1920 >> .design-review/log.txt 2>&1 || true
  node .design-review/render.mjs $F --out $C --widths 1440,390 --motion >> .design-review/log.txt 2>&1 || true
  node .design-review/render.mjs $F --out $C/act --widths 1440,390 --motion --steps .design-review/steps-cmp-$P.json >> .design-review/log.txt 2>&1 || true
done
cp .design-review/log.txt $D/log.txt
