/**
 * 首页专用配置。
 *
 * HERO_IMAGES：首页主视觉**整个面板**的底图轮播（作者 2026-12-07 指定：素材铺满那个深色长方形）。
 * - 值写相对站点根的路径（组件会自动加 base），文件放 `public/images/hero/`。
 * - 顺序即播放顺序；第一张是首屏立即加载的图，其余按需预取。
 * - 数组为空时回落到 CSS 几何主视觉（月牙 + 地平线），不会出现破图。
 * - 轮播会遵守 `prefers-reduced-motion`：偏好减少动效时只显示第一张。
 */
export const HERO_IMAGES: string[] = [
  'images/hero/forest.webp',
  'images/hero/city.webp',
  'images/hero/sea.webp',
  'images/hero/boy-sun.webp',
  'images/hero/boy-bed.webp',
  'images/hero/doraemon.webp',
];

/** 轮播间隔（毫秒）；太短会干扰阅读，太长又像没动 */
export const HERO_INTERVAL_MS = 6500;

/** 主视觉上的日文副标题（装饰用，不参与词典） */
export const HERO_JP_LABEL = 'ザ・コモンズ';

/**
 * 首页主视觉的打字机句子（按语言）。
 *
 * - 中文两句由作者提供；繁体为同一文本的繁体写法。
 * - 其他语言暂无对应文案，回退到该语言的 `site.tagline`（不擅自机器翻译）。
 * 新增语言文案时在这里补一个 key 即可，不要写进组件。
 */
export const HERO_LINES: Record<string, string[]> = {
  'zh-CN': [
    '蠢事赢蠢奖，把头伸进马桶测抽水速度赢不了诺贝尔奖，只会把自己闷死在里面收获达尔文奖',
    '万物皆有裂痕，那是光照进来的地方',
  ],
  'zh-TW': [
    '蠢事贏蠢獎，把頭伸進馬桶測抽水速度贏不了諾貝爾獎，只會把自己悶死在里面收穫達爾文獎',
    '萬物皆有裂痕，那是光照進來的地方',
  ],
};
