// ============================================================
// SengoCraft - シード付き疑似乱数生成器 (xorshift128)
// ============================================================

export class SeededRandom {
  private s0: number;
  private s1: number;
  private s2: number;
  private s3: number;

  constructor(seed: number) {
    // シードからxorshift128の初期状態を生成
    this.s0 = this.hash(seed);
    this.s1 = this.hash(this.s0);
    this.s2 = this.hash(this.s1);
    this.s3 = this.hash(this.s2);
  }

  private hash(n: number): number {
    n = ((n + 0x6d2b79f5) | 0);
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0);
  }

  /** 0以上1未満の乱数を返す */
  next(): number {
    const t = this.s3;
    let s = this.s0;
    this.s3 = this.s2;
    this.s2 = this.s1;
    this.s1 = s;
    s ^= s << 11;
    s ^= s >>> 8;
    this.s0 = s ^ t ^ (t >>> 19);
    return (this.s0 >>> 0) / 4294967296;
  }

  /** min以上max未満の整数を返す */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min)) + min;
  }

  /** min以上max以下の小数を返す */
  nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }
}
