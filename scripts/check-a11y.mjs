#!/usr/bin/env node
/**
 * 构建产物的静态无障碍检查（无第三方依赖，需先 npm run build）。
 *
 * 只覆盖"能从 HTML 结构判断"的部分：语义 landmark、标题层级、图片替代文本、
 * 可访问名称、重复 id、语言声明。对比度由 check-contrast 负责；
 * 键盘流程与读屏体验仍需人工验收（见 docs/engineering/testing-strategy.md L5）。
 *
 * 用法：node scripts/check-a11y.mjs
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const failures = [];
const warnings = [];
let pageCount = 0;

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, files);
    else if (name.endsWith('.html')) files.push(full);
  }
  return files;
}

/** 粗略提取元素内的可见文本（去掉标签与常见实体） */
function textOf(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

for (const file of walk(DIST)) {
  const html = readFileSync(file, 'utf8');
  const short = file.replace(`${DIST}/`, '');

  // 根路径是 Astro 生成的 meta refresh 重定向页，天然没有导航结构，跳过结构检查
  if (/http-equiv="refresh"/.test(html)) continue;

  pageCount += 1;
  const fail = (message) => failures.push(`${short}: ${message}`);

  // 1. 语言声明
  const lang = html.match(/<html[^>]*\slang="([^"]*)"/);
  if (!lang || lang[1].trim() === '') fail('html 缺少 lang 属性');

  // 2. landmark 与跳过导航
  if (!/<main\b/.test(html)) fail('缺少 <main> 地标');
  if (!/class="skip-link"/.test(html)) fail('缺少跳到正文链接');

  // 3. 标题：恰好一个 h1
  const h1Count = (html.match(/<h1\b/g) || []).length;
  if (h1Count !== 1) fail(`h1 数量为 ${h1Count}，期望 1`);

  // 4. 标题层级跳级（h1 → h3 之类）只警告
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  for (let i = 1; i < levels.length; i += 1) {
    if (levels[i] - levels[i - 1] > 1) {
      warnings.push(`${short}: 标题层级从 h${levels[i - 1]} 跳到 h${levels[i]}`);
      break;
    }
  }

  // 5. 图片必须有 alt（允许空 alt 表示装饰图）
  for (const match of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt=/.test(match[0])) fail(`图片缺少 alt：${match[0].slice(0, 80)}`);
  }

  // 6. 链接与按钮要有可访问名称
  for (const match of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
    const openTag = match[0].slice(0, match[0].indexOf('>') + 1);
    const inner = match[1];
    const name = textOf(inner);
    const hasLabel = /\saria-label="[^"]+"/.test(openTag) || /<img\b[^>]*\salt="[^"]+"/.test(inner);
    if (name === '' && !hasLabel) fail(`链接没有可访问名称：${openTag.slice(0, 80)}`);
  }

  for (const match of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)) {
    const openTag = match[0].slice(0, match[0].indexOf('>') + 1);
    const name = textOf(match[1]);
    if (name === '' && !/\saria-label="[^"]+"/.test(openTag)) {
      fail(`按钮没有可访问名称：${openTag.slice(0, 80)}`);
    }
  }

  // 7. 表单控件要有可访问名称（hidden 除外）：aria-label 或 <label for="id">
  const hasLabelFor = (id) => new RegExp(`<label[^>]*\\sfor="${id}"`).test(html);
  for (const match of html.matchAll(/<(input|select|textarea)\b[^>]*>/g)) {
    const tag = match[0];
    if (/type="hidden"/.test(tag)) continue;
    if (/\saria-label="[^"]+"/.test(tag)) continue;
    const id = tag.match(/\sid="([^"]+)"/)?.[1];
    if (id && hasLabelFor(id)) continue;
    fail(`表单控件缺少可访问名称：${tag.slice(0, 80)}`);
  }

  // 8. 重复 id
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) fail(`重复的 id：${id}`);
    seen.add(id);
  }
}

if (warnings.length > 0) {
  console.log(`警告 ${warnings.length} 条：`);
  for (const warning of warnings.slice(0, 10)) console.log(`  ! ${warning}`);
}

if (failures.length > 0) {
  console.error(`无障碍检查失败 ${failures.length} 条：`);
  for (const item of failures.slice(0, 40)) console.error(`  x ${item}`);
  process.exit(1);
}

console.log(`通过：${pageCount} 个页面（lang、landmark、h1、alt、可访问名称、id 唯一性）。`);
