R="node .design-review/render.mjs .design-review/page/index.html --out .design-review/shots"
$R --widths 1440,390,768,1024 > .design-review/log.txt 2>&1 || true
$R --widths 1440,390 --motion --steps .design-review/steps.json >> .design-review/log.txt 2>&1 || true
cp .design-review/log.txt .design-review/shots/log.txt
