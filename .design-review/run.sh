R="node .design-review/render.mjs .design-review/page/index.html --out"
D=.design-review/shots/$(cat .design-review/round.txt)
mkdir -p $D
$R $D --widths sweep > .design-review/log.txt 2>&1 || true
$R $D/sweep --widths sweep --motion --steps .design-review/steps-sweep.json >> .design-review/log.txt 2>&1 || true
$R $D/resize --widths 1440 --motion --steps .design-review/steps-resize.json >> .design-review/log.txt 2>&1 || true
$R $D/resize --widths 1440 --steps .design-review/steps-resize.json >> .design-review/log.txt 2>&1 || true
$R $D/detail --widths 1440,390 --motion --steps .design-review/steps.json >> .design-review/log.txt 2>&1 || true
cp .design-review/log.txt $D/log.txt
