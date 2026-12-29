R="node .design-review/render.mjs .design-review/page/index.html --out .design-review/shots"
$R --widths 1440,390,768 > .design-review/shots-log.txt 2>&1 || true
$R --widths 1440,390 --motion --steps .design-review/steps.json >> .design-review/shots-log.txt 2>&1 || true
mkdir -p .design-review/shots; mv .design-review/shots-log.txt .design-review/shots/log.txt; rm -f .design-review/shots/*-motion-[0-9]*.png
