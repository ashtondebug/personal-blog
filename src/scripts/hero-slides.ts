/**
 * 首页主视觉插画轮播。
 *
 * 约束（ADR-0011 / 交互准则）：
 * - `prefers-reduced-motion: reduce` → 完全不轮播，保留第一张。
 * - 鼠标悬停或键盘聚焦到主视觉区域时暂停，移开继续。
 * - 标签页不可见时暂停，回来继续，不在后台空转。
 * - 轮播只做透明度交叉淡入，不做位移动画。
 */

const root = document.querySelector<HTMLElement>('[data-hero-slides]');

if (root) {
  const slides = Array.from(root.querySelectorAll<HTMLImageElement>('[data-hero-slide]'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const interval = Number(root.dataset.interval ?? '6500');

  if (slides.length > 1 && !reduced) {
    let index = 0;
    let timer: number | undefined;

    // 首屏只加载第一张，其余在空闲时预取，避免拖慢 LCP
    const prefetch = () => {
      for (const slide of slides.slice(1)) {
        const img = new Image();
        img.src = slide.currentSrc || slide.src;
      }
    };
    window.addEventListener('load', prefetch, { once: true });

    const show = (next: number): void => {
      slides[index]?.classList.remove('is-active');
      index = next % slides.length;
      slides[index]?.classList.add('is-active');
    };

    const start = (): void => {
      if (timer !== undefined) return;
      timer = window.setInterval(() => {
        if (!document.hidden) show(index + 1);
      }, interval);
    };

    const stop = (): void => {
      if (timer === undefined) return;
      window.clearInterval(timer);
      timer = undefined;
    };

    const hero = root.closest('.hero') ?? root;
    hero.addEventListener('pointerenter', stop);
    hero.addEventListener('pointerleave', start);
    hero.addEventListener('focusin', stop);
    hero.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    start();
  }
}
