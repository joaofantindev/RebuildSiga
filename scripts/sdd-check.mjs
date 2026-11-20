/**
 * Verificador SDD: garante que toda spec tenha critérios de aceite
 * referenciados no harness.
 * @sdd ADR-002
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve(process.cwd());
const specsDir = join(root, '.sdd', 'specs');
const harnessDir = join(root, '.harness');

const specFiles = readdirSync(specsDir).filter((f) => f.endsWith('.md'));
const harnessFiles = [];
for (const sub of ['unit', 'integration', 'contract', 'e2e']) {
  const dir = join(harnessDir, sub);
  if (existsSync(dir)) {
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.spec.ts'))) {
      harnessFiles.push(join(dir, f));
    }
  }
}

const harnessText = harnessFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
let failures = 0;

for (const spec of specFiles) {
  const text = readFileSync(join(specsDir, spec), 'utf8');
  const criteria = [...text.matchAll(/CA-(\d{3})\.(\d+)/g)].map((m) => `CA-${m[1]}.${m[2]}`);
  const unique = [...new Set(criteria)];
  const missing = unique.filter((c) => !harnessText.includes(c));
  if (missing.length) {
    console.error(`✗ ${spec}: critérios sem teste → ${missing.join(', ')}`);
    failures += missing.length;
  } else {
    console.log(`✓ ${spec}: ${unique.length} critérios cobertos`);
  }
}

if (failures) {
  console.error(`\nSDD check falhou: ${failures} critério(s) sem teste.`);
  process.exit(1);
}
console.log('\nSDD check OK.');
