// Shared by the tests. Not a test file itself, so importing it runs nothing twice.

// A strict YAML loader rejects a plain value that holds ": " or " #", or starts with an indicator, and
// may then refuse the skill or drop its description. This checks the same rules without a dependency.
export function frontmatterProblems(block) {
  const problems = [];
  const seen = new Set();
  for (const line of block.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = line.match(/^([a-z][a-zA-Z0-9-]*):(?: (.*))?$/);
    if (!m) { problems.push(`not a one-line key: value pair: ${line.slice(0, 60)}`); continue; }
    const [, key, raw = ''] = m;
    if (seen.has(key)) problems.push(`${key} appears twice`);
    seen.add(key);
    const value = raw.trim();
    if (/^"/.test(value)) { if (!/^"(?:[^"\\]|\\.)*"$/.test(value)) problems.push(`${key}: unbalanced double quotes`); continue; }
    if (/^'/.test(value)) { if (!/^'(?:[^']|'')*'$/.test(value)) problems.push(`${key}: unbalanced single quotes`); continue; }
    if (/^[-?:,\[\]{}#&*!|>%@`]/.test(value)) problems.push(`${key}: a plain value cannot start with ${value[0]}`);
    if (/: /.test(value) || /:$/.test(value)) problems.push(`${key}: a plain value cannot hold ": " (quote it or reword)`);
    if (/ #/.test(value)) problems.push(`${key}: " #" starts a comment in a plain value`);
  }
  return problems;
}
