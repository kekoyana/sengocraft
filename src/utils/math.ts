// ============================================================
// SengoCraft - 数学ユーティリティ
// ============================================================

import type { Point } from '../game/data/types.ts';

/** 値をmin-maxの範囲にクランプする */
export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/** 線形補間 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** 2点間のユークリッド距離 */
export function distance(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** 2点間の距離の2乗 (sqrtを省略した高速版) */
export function distanceSq(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/** 点がポリゴン内にあるか判定 (ray casting) */
export function pointInPolygon(point: Point, polygon: Point[]): boolean {
  let inside = false;
  const n = polygon.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }
  return inside;
}

/** 点から線分への最短距離 */
export function pointToSegmentDistance(
  point: Point,
  a: Point,
  b: Point
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) return distance(point, a);

  let t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / lenSq;
  t = clamp(t, 0, 1);

  const proj: Point = {
    x: a.x + t * dx,
    y: a.y + t * dy,
  };

  return distance(point, proj);
}

/** 点からポリライン (折れ線) への最短距離 */
export function pointToPolylineDistance(
  point: Point,
  polyline: Point[]
): number {
  let minDist = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const d = pointToSegmentDistance(point, polyline[i], polyline[i + 1]);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

/** 点からポリゴン境界への最短距離 (内側は正、外側は負) */
export function pointToPolygonDistance(
  point: Point,
  polygon: Point[]
): number {
  let minDist = Infinity;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const d = pointToSegmentDistance(point, polygon[i], polygon[j]);
    if (d < minDist) minDist = d;
  }
  const inside = pointInPolygon(point, polygon);
  return inside ? minDist : -minDist;
}

/** スムーズステップ補間 (0-1に正規化された値のスムーズ化) */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}
