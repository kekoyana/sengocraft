// ============================================================
// SengoCraft - リッチタイル描画エンジン
// ============================================================
// 各バイオームに固有の装飾(草・木・岩・波等)をCanvas2Dで描画する。
// チャンク単位でオフスクリーンCanvasにプリレンダリングしてキャッシュ。

import { TileType } from '../data/types.ts';
import { TILE_SIZE, CHUNK_SIZE, TILE_COLORS } from '../data/constants.ts';

/** シード付き簡易ハッシュ (タイル座標→装飾用乱数) */
function tileHash(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return (h >>> 0) / 4294967296;
}

/** 色を明るく/暗くする */
function shadeColor(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}

/** リッチタイル描画エンジン */
export class TileRenderer {
  private chunkCache = new Map<string, HTMLCanvasElement>();
  private worldSeed = 42;
  private animTime = 0;

  setSeed(seed: number): void {
    this.worldSeed = seed;
  }

  /** アニメーション時間を更新 */
  tick(dt: number): void {
    this.animTime += dt;
  }

  /** キャッシュをクリア */
  clearCache(): void {
    this.chunkCache.clear();
  }

  /** チャンクを描画 (キャッシュ利用、水タイルのみ毎フレーム更新) */
  renderChunk(
    ctx: CanvasRenderingContext2D,
    tiles: Uint8Array,
    cx: number,
    cy: number,
    screenX: number,
    screenY: number
  ): void {
    const key = `${cx},${cy}`;
    let cached = this.chunkCache.get(key);

    if (!cached) {
      cached = this.prerenderChunk(tiles, cx, cy);
      this.chunkCache.set(key, cached);
    }

    ctx.drawImage(cached, screenX, screenY);

    // 水タイルのアニメーション (キャッシュの上に重ね描き)
    this.renderWaterAnimation(ctx, tiles, cx, cy, screenX, screenY);
  }

  /** チャンクをオフスクリーンCanvasにプリレンダリング */
  private prerenderChunk(
    tiles: Uint8Array,
    cx: number,
    cy: number
  ): HTMLCanvasElement {
    const size = CHUNK_SIZE * TILE_SIZE;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const baseX = cx * CHUNK_SIZE;
    const baseY = cy * CHUNK_SIZE;

    for (let ty = 0; ty < CHUNK_SIZE; ty++) {
      for (let tx = 0; tx < CHUNK_SIZE; tx++) {
        const tileType = tiles[ty * CHUNK_SIZE + tx];
        const wx = baseX + tx;
        const wy = baseY + ty;
        const px = tx * TILE_SIZE;
        const py = ty * TILE_SIZE;

        this.drawTile(ctx, tileType, wx, wy, px, py);
      }
    }

    return canvas;
  }

  /** 1タイルをリッチに描画 */
  private drawTile(
    ctx: CanvasRenderingContext2D,
    tileType: number,
    wx: number,
    wy: number,
    px: number,
    py: number
  ): void {
    const hash = tileHash(wx, wy, this.worldSeed);
    const hash2 = tileHash(wx + 1000, wy + 1000, this.worldSeed);
    const baseColor = TILE_COLORS[tileType] ?? '#FF00FF';

    // ベース色 + ノイズバリエーション
    const variation = Math.floor((hash - 0.5) * 20);
    ctx.fillStyle = shadeColor(baseColor, variation);
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    switch (tileType) {
      case TileType.DEEP_SEA:
        this.drawDeepSea(ctx, px, py, hash);
        break;
      case TileType.SHALLOW_SEA:
        this.drawShallowSea(ctx, px, py, hash);
        break;
      case TileType.BEACH:
        this.drawBeach(ctx, px, py, hash, hash2);
        break;
      case TileType.PLAIN:
        this.drawPlain(ctx, px, py, hash, hash2);
        break;
      case TileType.FOREST:
        this.drawForest(ctx, px, py, hash, hash2);
        break;
      case TileType.MOUNTAIN:
        this.drawMountain(ctx, px, py, hash, hash2);
        break;
      case TileType.RIVER:
        this.drawRiverBase(ctx, px, py, hash);
        break;
      case TileType.CASTLE_TOWN:
        this.drawCastleTown(ctx, px, py, hash, hash2);
        break;
      case TileType.CASTLE:
        this.drawCastle(ctx, px, py, hash);
        break;
    }

    // 微妙な境界グリッド線 (奥行き感)
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    ctx.fillRect(px, py, TILE_SIZE, 1);
    ctx.fillRect(px, py, 1, TILE_SIZE);
  }

  // ── 各バイオーム装飾 ──────────────────────────────

  private drawDeepSea(ctx: CanvasRenderingContext2D, px: number, py: number, h: number): void {
    // 暗い波紋
    ctx.fillStyle = 'rgba(0,20,60,0.15)';
    const ox = h * 16;
    const oy = h * 10;
    ctx.beginPath();
    ctx.arc(px + ox + 8, py + oy + 8, 4 + h * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawShallowSea(ctx: CanvasRenderingContext2D, px: number, py: number, h: number): void {
    // 明るい波紋
    ctx.fillStyle = 'rgba(100,180,255,0.12)';
    ctx.beginPath();
    ctx.arc(px + h * 20 + 6, py + 16, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawBeach(ctx: CanvasRenderingContext2D, px: number, py: number, h: number, h2: number): void {
    // 砂粒テクスチャ
    ctx.fillStyle = 'rgba(180,160,100,0.3)';
    for (let i = 0; i < 3; i++) {
      const sx = (h * (i + 1) * 17) % TILE_SIZE;
      const sy = (h2 * (i + 1) * 13) % TILE_SIZE;
      ctx.fillRect(px + sx, py + sy, 2, 1);
    }
    // 貝殻
    if (h > 0.85) {
      ctx.fillStyle = 'rgba(255,240,230,0.6)';
      ctx.beginPath();
      ctx.arc(px + h2 * 24 + 4, py + h * 20 + 6, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPlain(ctx: CanvasRenderingContext2D, px: number, py: number, h: number, h2: number): void {
    // 草のタフト (2-4本)
    const grassCount = 2 + Math.floor(h * 3);
    ctx.strokeStyle = 'rgba(60,120,30,0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < grassCount; i++) {
      const gx = px + ((h * (i + 1) * 31) % 28) + 2;
      const gy = py + ((h2 * (i + 1) * 23) % 24) + 8;
      const lean = (h - 0.5) * 4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + lean, gy - 5, gx + lean * 0.5, gy - 7 - h * 3);
      ctx.stroke();
    }
    // 花 (低確率)
    if (h > 0.8) {
      const fx = px + h2 * 24 + 4;
      const fy = py + h * 20 + 4;
      ctx.fillStyle = h2 > 0.5 ? '#FFE44D' : '#FF88AA';
      ctx.beginPath();
      ctx.arc(fx, fy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawForest(ctx: CanvasRenderingContext2D, px: number, py: number, h: number, h2: number): void {
    // 木の影 (地面)
    ctx.fillStyle = 'rgba(0,40,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 26, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 木の幹
    const trunkX = px + 14 + h * 4;
    ctx.fillStyle = '#5C3A1E';
    ctx.fillRect(trunkX, py + 14, 4, 12);

    // 木の葉 (三角形の針葉樹風)
    const leafColor = h2 > 0.5 ? '#1E6B1E' : '#2D7A2D';
    ctx.fillStyle = leafColor;
    // 下段の葉
    ctx.beginPath();
    ctx.moveTo(trunkX + 2, py + 4);
    ctx.lineTo(trunkX - 7, py + 16);
    ctx.lineTo(trunkX + 11, py + 16);
    ctx.closePath();
    ctx.fill();
    // 上段の葉
    ctx.fillStyle = shadeColor(leafColor, 15);
    ctx.beginPath();
    ctx.moveTo(trunkX + 2, py - 1 + h * 3);
    ctx.lineTo(trunkX - 5, py + 10);
    ctx.lineTo(trunkX + 9, py + 10);
    ctx.closePath();
    ctx.fill();

    // 小さな下草
    if (h > 0.6) {
      ctx.fillStyle = 'rgba(40,100,20,0.4)';
      ctx.beginPath();
      ctx.arc(px + h2 * 20 + 6, py + 28, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawMountain(ctx: CanvasRenderingContext2D, px: number, py: number, h: number, h2: number): void {
    // 岩テクスチャ (濃淡パッチ)
    ctx.fillStyle = 'rgba(100,80,60,0.25)';
    ctx.fillRect(px + h * 12, py + h2 * 10, 8 + h * 6, 6 + h2 * 4);

    ctx.fillStyle = 'rgba(160,140,120,0.2)';
    ctx.fillRect(px + h2 * 18 + 2, py + h * 15 + 4, 6, 5);

    // 岩の突起 (三角)
    ctx.fillStyle = 'rgba(120,100,80,0.4)';
    ctx.beginPath();
    ctx.moveTo(px + 8 + h * 10, py + 10 + h2 * 8);
    ctx.lineTo(px + 4 + h * 10, py + 20 + h2 * 6);
    ctx.lineTo(px + 14 + h * 8, py + 20 + h2 * 6);
    ctx.closePath();
    ctx.fill();

    // 雪帽子 (高山感: 一部タイルのみ)
    if (h > 0.75) {
      ctx.fillStyle = 'rgba(240,240,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(px + 10 + h2 * 8, py + 4);
      ctx.lineTo(px + 6 + h2 * 8, py + 12);
      ctx.lineTo(px + 16 + h2 * 6, py + 12);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawRiverBase(ctx: CanvasRenderingContext2D, px: number, py: number, h: number): void {
    // 川底の石
    ctx.fillStyle = 'rgba(60,80,70,0.2)';
    ctx.beginPath();
    ctx.ellipse(px + h * 20 + 6, py + 16, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawCastleTown(ctx: CanvasRenderingContext2D, px: number, py: number, h: number, h2: number): void {
    // 街道 (道のパターン)
    ctx.fillStyle = 'rgba(160,140,100,0.3)';
    ctx.fillRect(px + 12, py, 8, TILE_SIZE);
    ctx.fillRect(px, py + 12, TILE_SIZE, 8);

    // 家屋 (小さな四角)
    if (h > 0.3 && h < 0.85) {
      const hx = px + 2 + Math.floor(h2 * 4) * 6;
      const hy = py + 2 + Math.floor(h * 4) * 6;
      // 壁
      ctx.fillStyle = '#C8B890';
      ctx.fillRect(hx, hy, 8, 7);
      // 屋根
      ctx.fillStyle = '#6B4226';
      ctx.beginPath();
      ctx.moveTo(hx + 4, hy - 3);
      ctx.lineTo(hx - 1, hy + 1);
      ctx.lineTo(hx + 9, hy + 1);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawCastle(ctx: CanvasRenderingContext2D, px: number, py: number, h: number): void {
    // 城壁 (石垣) - ハッシュで色味を変化
    const wallShade = Math.floor(h * 10) - 5;
    ctx.fillStyle = shadeColor('#8A8070', wallShade);
    ctx.fillRect(px + 2, py + 16, 28, 14);
    // 石垣テクスチャ
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(px + 2, py + 20 + i * 4);
      ctx.lineTo(px + 30, py + 20 + i * 4);
      ctx.stroke();
    }

    // 天守閣
    ctx.fillStyle = '#F0E8D8';
    ctx.fillRect(px + 8, py + 4, 16, 14);
    // 屋根
    ctx.fillStyle = '#2B2B3D';
    ctx.beginPath();
    ctx.moveTo(px + 16, py - 2);
    ctx.lineTo(px + 5, py + 6);
    ctx.lineTo(px + 27, py + 6);
    ctx.closePath();
    ctx.fill();
    // 屋根の反り
    ctx.fillStyle = '#3A3A50';
    ctx.beginPath();
    ctx.moveTo(px + 16, py + 1);
    ctx.lineTo(px + 6, py + 10);
    ctx.lineTo(px + 26, py + 10);
    ctx.closePath();
    ctx.fill();

    // 金のしゃちほこ
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(px + 16, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  /** 水タイルのアニメーション (毎フレーム) */
  private renderWaterAnimation(
    ctx: CanvasRenderingContext2D,
    tiles: Uint8Array,
    cx: number,
    cy: number,
    screenBaseX: number,
    screenBaseY: number
  ): void {
    const t = this.animTime;

    for (let ty = 0; ty < CHUNK_SIZE; ty++) {
      for (let tx = 0; tx < CHUNK_SIZE; tx++) {
        const tileType = tiles[ty * CHUNK_SIZE + tx];
        if (
          tileType !== TileType.DEEP_SEA &&
          tileType !== TileType.SHALLOW_SEA &&
          tileType !== TileType.RIVER
        ) {
          continue;
        }

        const px = screenBaseX + tx * TILE_SIZE;
        const py = screenBaseY + ty * TILE_SIZE;
        const wx = cx * CHUNK_SIZE + tx;
        const wy = cy * CHUNK_SIZE + ty;

        // 波紋アニメーション
        const phase = wx * 0.3 + wy * 0.2 + t * 1.5;
        const waveAlpha = (Math.sin(phase) * 0.5 + 0.5) * 0.15;

        ctx.fillStyle =
          tileType === TileType.DEEP_SEA
            ? `rgba(30,80,140,${waveAlpha})`
            : tileType === TileType.RIVER
              ? `rgba(80,160,200,${waveAlpha})`
              : `rgba(60,140,200,${waveAlpha})`;

        // 波の線
        const waveY = py + 8 + Math.sin(phase) * 4;
        ctx.beginPath();
        ctx.moveTo(px, waveY);
        ctx.quadraticCurveTo(px + 8, waveY - 3, px + 16, waveY);
        ctx.quadraticCurveTo(px + 24, waveY + 3, px + 32, waveY);
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(200,230,255,${waveAlpha * 1.5})`;
        ctx.stroke();
      }
    }
  }
}
