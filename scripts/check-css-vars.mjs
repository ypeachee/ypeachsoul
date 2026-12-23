// 防错闸门：每个 var(--x) 都必须能在 src/styles/*.css 里找到定义，或在 src 的内联样式（TS 模板串 / index.html）里注入。
// 起因：series 区用了未定义的 --rule / --paper-raised，回退到 rgba(0,0,0,.12)，深色底上边框几乎看不见，直到肉眼审图才发现。
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const full = join(dir, e.name);
  return e.isDirectory() ? walk(full) : [full];
});

const cssFiles = walk(join(root, 'src/styles')).filter((f) => f.endsWith('.css'));
const inlineFiles = [
  ...walk(join(root, 'src')).filter((f) => /\.(ts|tsx|html)$/.test(f)),
  join(root, 'index.html'),
];

const defined = new Map();
for (const f of [...cssFiles, ...inlineFiles]) {
  if (!f.endsWith('.css') && !f.endsWith('.ts') && !f.endsWith('.tsx') && !f.endsWith('.html')) continue;
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(/(--[\w-]+)\s*:/g)) defined.set(m[1], relative(root, f));
}

const missing = [];
for (const f of cssFiles) {
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) {
    if (!defined.has(m[1])) {
      missing.push(`${relative(root, f)}: var(${m[1]}) 未定义${m[2] ? '（有 fallback，但会悄悄回退）' : ''}`);
    }
  }
}

if (missing.length) {
  console.error('✗ CSS 变量检查失败：\n  ' + missing.join('\n  '));
  process.exit(1);
}
console.log(`✓ CSS 变量检查通过（${defined.size} 个已定义）`);
