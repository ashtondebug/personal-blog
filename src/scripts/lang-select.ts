/**
 * 语言下拉菜单：选中即跳转到对应语言版本。
 *
 * - 值就是目标地址（构建期由 localeUrl 生成，已带 base 与语言段）。
 * - 无 JS 时下拉框被 CSS 隐藏，改用 <noscript> 里的链接列表（组件内渲染）。
 * - 幂等绑定：同一页面只有一处切换器，仍加守卫以防重复初始化。
 */
for (const select of document.querySelectorAll<HTMLSelectElement>('[data-lang-select]')) {
  if (select.dataset.langBound) continue;
  select.dataset.langBound = '1';

  select.addEventListener('change', () => {
    const target = select.value;
    if (!target) return;
    window.location.assign(target);
  });
}
