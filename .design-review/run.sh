R="node .design-review/render.mjs .design-review/page/index.html --out"
D=.design-review/shots/$(cat .design-review/round.txt)
mkdir -p $D
$R $D --widths 1440,390,768 > .design-review/log.txt 2>&1 || true
$R $D/sweep --widths 320,375,390,1440 --motion --steps .design-review/steps-sweep.json >> .design-review/log.txt 2>&1 || true
$R $D/resize --widths 1440 --motion --steps .design-review/steps-resize.json >> .design-review/log.txt 2>&1 || true
cp .design-review/log.txt $D/log.txt
