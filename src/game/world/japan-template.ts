// ============================================================
// SengoCraft - 日本地形テンプレート
// ============================================================
// ワールドサイズ: 1024 x 1280 タイル (64x80 チャンク)
// 座標系: 左上が原点、右がX+、下がY+
// 日本列島を上 (北) から下 (南) へ配置

import type { Point, DaimyoDefinition } from '../data/types.ts';

// ── 島のポリゴン ──────────────────────────────────────

/** 北海道 */
export const HOKKAIDO_POLYGON: Point[] = [
  { x: 620, y: 40 },
  { x: 680, y: 30 },
  { x: 740, y: 50 },
  { x: 780, y: 80 },
  { x: 800, y: 130 },
  { x: 790, y: 170 },
  { x: 760, y: 190 },
  { x: 720, y: 200 },
  { x: 680, y: 210 },
  { x: 630, y: 200 },
  { x: 590, y: 180 },
  { x: 570, y: 150 },
  { x: 560, y: 120 },
  { x: 570, y: 80 },
  { x: 590, y: 55 },
];

/** 本州 */
export const HONSHU_POLYGON: Point[] = [
  // 東北 (北端)
  { x: 620, y: 230 },
  { x: 660, y: 225 },
  { x: 690, y: 240 },
  { x: 710, y: 270 },
  { x: 720, y: 310 },
  // 関東
  { x: 710, y: 350 },
  { x: 720, y: 400 },
  { x: 730, y: 440 },
  { x: 720, y: 480 },
  // 中部
  { x: 700, y: 520 },
  { x: 680, y: 560 },
  { x: 650, y: 590 },
  // 近畿
  { x: 610, y: 610 },
  { x: 570, y: 630 },
  { x: 530, y: 640 },
  // 中国地方 (南西)
  { x: 480, y: 650 },
  { x: 430, y: 660 },
  { x: 380, y: 670 },
  { x: 340, y: 660 },
  { x: 310, y: 640 },
  // 中国地方 (北)
  { x: 300, y: 610 },
  { x: 320, y: 580 },
  { x: 350, y: 560 },
  { x: 390, y: 550 },
  // 北陸
  { x: 430, y: 540 },
  { x: 470, y: 530 },
  { x: 500, y: 510 },
  { x: 530, y: 490 },
  { x: 560, y: 460 },
  // 新潟方面
  { x: 580, y: 420 },
  { x: 590, y: 380 },
  { x: 600, y: 340 },
  { x: 610, y: 300 },
  { x: 610, y: 260 },
];

/** 四国 */
export const SHIKOKU_POLYGON: Point[] = [
  { x: 420, y: 680 },
  { x: 470, y: 675 },
  { x: 520, y: 680 },
  { x: 550, y: 700 },
  { x: 540, y: 730 },
  { x: 500, y: 745 },
  { x: 450, y: 740 },
  { x: 410, y: 720 },
  { x: 400, y: 700 },
];

/** 九州 */
export const KYUSHU_POLYGON: Point[] = [
  { x: 280, y: 680 },
  { x: 320, y: 670 },
  { x: 350, y: 690 },
  { x: 360, y: 730 },
  { x: 350, y: 780 },
  { x: 340, y: 830 },
  { x: 320, y: 870 },
  { x: 290, y: 900 },
  { x: 260, y: 880 },
  { x: 240, y: 840 },
  { x: 230, y: 800 },
  { x: 230, y: 760 },
  { x: 240, y: 720 },
  { x: 260, y: 695 },
];

/** 全島ポリゴンの配列 */
export const ISLAND_POLYGONS: Point[][] = [
  HOKKAIDO_POLYGON,
  HONSHU_POLYGON,
  SHIKOKU_POLYGON,
  KYUSHU_POLYGON,
];

// ── 山脈ポリライン ────────────────────────────────────

/** 奥羽山脈 (東北の背骨) */
export const OHOU_MOUNTAINS: Point[] = [
  { x: 640, y: 240 },
  { x: 650, y: 280 },
  { x: 660, y: 320 },
  { x: 665, y: 360 },
];

/** 日本アルプス (中部山岳) */
export const JAPAN_ALPS: Point[] = [
  { x: 660, y: 420 },
  { x: 670, y: 460 },
  { x: 660, y: 500 },
  { x: 640, y: 540 },
  { x: 620, y: 570 },
];

/** 紀伊山地 */
export const KII_MOUNTAINS: Point[] = [
  { x: 590, y: 600 },
  { x: 570, y: 630 },
  { x: 550, y: 650 },
];

/** 中国山地 */
export const CHUGOKU_MOUNTAINS: Point[] = [
  { x: 460, y: 570 },
  { x: 420, y: 580 },
  { x: 380, y: 590 },
  { x: 340, y: 600 },
  { x: 310, y: 620 },
];

/** 四国山地 */
export const SHIKOKU_MOUNTAINS: Point[] = [
  { x: 430, y: 700 },
  { x: 470, y: 710 },
  { x: 510, y: 710 },
];

/** 九州山地 */
export const KYUSHU_MOUNTAINS: Point[] = [
  { x: 300, y: 720 },
  { x: 310, y: 770 },
  { x: 300, y: 820 },
];

/** 北海道の山脈 (日高山脈+大雪山系) */
export const HOKKAIDO_MOUNTAINS: Point[] = [
  { x: 660, y: 80 },
  { x: 680, y: 120 },
  { x: 690, y: 160 },
  { x: 670, y: 190 },
];

/** 全山脈ポリラインの配列 */
export const MOUNTAIN_RANGES: Point[][] = [
  OHOU_MOUNTAINS,
  JAPAN_ALPS,
  KII_MOUNTAINS,
  CHUGOKU_MOUNTAINS,
  SHIKOKU_MOUNTAINS,
  KYUSHU_MOUNTAINS,
  HOKKAIDO_MOUNTAINS,
];

// ── 河川ポリライン ────────────────────────────────────

/** 信濃川 (新潟方面) */
export const SHINANO_RIVER: Point[] = [
  { x: 650, y: 440 },
  { x: 620, y: 420 },
  { x: 595, y: 390 },
];

/** 利根川 (関東) */
export const TONE_RIVER: Point[] = [
  { x: 680, y: 460 },
  { x: 710, y: 440 },
  { x: 725, y: 420 },
];

/** 木曽川 (中部→伊勢湾) */
export const KISO_RIVER: Point[] = [
  { x: 650, y: 530 },
  { x: 660, y: 560 },
  { x: 650, y: 590 },
];

/** 淀川 (琵琶湖→大阪湾) */
export const YODO_RIVER: Point[] = [
  { x: 580, y: 560 },
  { x: 560, y: 590 },
  { x: 540, y: 620 },
];

/** 石狩川 (北海道) */
export const ISHIKARI_RIVER: Point[] = [
  { x: 670, y: 100 },
  { x: 640, y: 130 },
  { x: 620, y: 160 },
];

/** 筑後川 (九州) */
export const CHIKUGO_RIVER: Point[] = [
  { x: 300, y: 730 },
  { x: 280, y: 750 },
  { x: 260, y: 770 },
];

/** 全河川ポリラインの配列 */
export const RIVER_LINES: Point[][] = [
  SHINANO_RIVER,
  TONE_RIVER,
  KISO_RIVER,
  YODO_RIVER,
  ISHIKARI_RIVER,
  CHIKUGO_RIVER,
];

// ── 城の配置 (大名) ──────────────────────────────────

export const DAIMYO_LIST: DaimyoDefinition[] = [
  {
    id: 'oda',
    name: '織田信勝',
    region: '尾張',
    position: { x: 650, y: 560 },
    color: '#FF0000',
  },
  {
    id: 'takeda',
    name: '武田信虎',
    region: '甲斐',
    position: { x: 690, y: 470 },
    color: '#8B0000',
  },
  {
    id: 'uesugi',
    name: '上杉景勝',
    region: '越後',
    position: { x: 610, y: 380 },
    color: '#0000CD',
  },
  {
    id: 'mouri',
    name: '毛利元康',
    region: '安芸',
    position: { x: 370, y: 620 },
    color: '#006400',
  },
  {
    id: 'shimazu',
    name: '島津義弘',
    region: '薩摩',
    position: { x: 280, y: 860 },
    color: '#4B0082',
  },
  {
    id: 'imagawa',
    name: '今川氏親',
    region: '駿河',
    position: { x: 700, y: 510 },
    color: '#FF8C00',
  },
];
