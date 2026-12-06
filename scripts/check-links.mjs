#!/usr/bin/env node
/**
 * 站内链接检查（需先 npm run build）。
 *
 * 遍历 dist 下所有 HTML，抽取内部 href/src，逐个确认目标文件存在。
 * 规则：目录式链接（以 / 结尾）→ 对应 index.html；无扩展名路径 → 先试文件再试 index.html。
 * 会去掉 `#锚点` 与 `?查询`，并剥掉站点 base 前缀。
 *
 * 用法：node scripts/check-links.mjs
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const BASE = process.env.SITE_BASE ?? '/personal-blog';
const broken = [];
let pageCount = 0;
let linkCount = 0;

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, files);
    else if (name.endsWith('.html')) files.push(full);
  }
  return files;
}

function targetExists(pathname) {
  const clean = pathname.split('#')[0].split('?')[0];
  if (clean === '' || clean === '/') return true;
  let relative = clean;
  if (BASE && relative.startsWith(BASE)) relative = relative.slice(BASE.length);
  if (!relative.startsWith('/')) relative = `/${relative}`;

  const candidate = join(DIST, relative);
  if (existsSync(candidate) && statSync(candidate).isFile()) return true;
  if (existsSync(join(candidate, 'index.html'))) return true;
  if (existsSync(join(DIST, relative.replace(/^\/+/, ''), 'index.html'))) return true;
  return false;
}

for (const file of walk(DIST)) {
  pageCount += 1;
  const html = readFileSync(file, 'utf8');
  const short = file.replace(`${DIST}/`, '');

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value = match[1].trim();
    if (
      value === '' ||
      value.startsWith('#') ||
      value.startsWith('http://') ||
      value.startsWith('https://') ||
      value.startsWith('mailto:') ||
      value.startsWith('data:') ||
      value.startsWith('tel:')
    ) {
      continue;
    }
    linkCount += 1;
    if (!targetExists(value)) broken.push(`${short}: ${value}`);
  }
}

if (broken.length > 0) {
  console.error(`站内链接检查失败，${broken.length} 条断链：`);
  for (const item of [...new Set(broken)].slice(0, 40)) console.error(`  x ${item}`);
  process.exit(1);
}

console.log(`通过：${pageCount} 个页面、${linkCount} 条内部链接，无断链。`);
