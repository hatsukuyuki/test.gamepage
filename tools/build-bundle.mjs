// 將模組化 JavaScript 合併成可直接由 index.html 載入的 classic script。
// 不需要安裝任何 npm 套件；請在 character_showcase 專案根目錄執行：node tools/build-bundle.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const projectRoot = process.cwd();
const order = ['data.js', 'card.js', 'character.js', 'intro.js', 'cursor.js', 'petals.js', 'carousel.js', 'app.js'];
const chunks = [
  '/* 月令花精 V10 - 單檔 classic bundle，由 tools/build-bundle.mjs 產生。 */',
  '(function () {',
  "  'use strict';"
];

for (const file of order) {
  let source = await readFile(resolve(projectRoot, 'js', file), 'utf8');
  source = source.replace(/^import\s+.*?;\s*\n/gm, '');
  source = source.replace(/^export\s+/gm, '');
  chunks.push(`\n  // ---- ${file} ----\n`);
  chunks.push(source.split('\n').map(line => line ? `  ${line}` : '').join('\n'));
}

chunks.push('\n})();\n');
await writeFile(resolve(projectRoot, 'js', 'app.bundle.js'), chunks.join('\n'), 'utf8');
console.log('已更新 js/app.bundle.js');
