// news-image-20261204: draws Friday 4 December 2026 world news as one
// newspaper front page and writes it to /output/entry.png.
//
// Node 22, standard library only. No network, no files read: every pixel
// comes from the code below, so two runs write identical bytes.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Stories (checked against wire and news roundups for 4 Dec 2026):
//  1. Russian strike hits the Oasis mall in Kyiv: 4 killed, dozens hurt.
//  2. US Senate votes to release the Epstein files; Trump under pressure.
//  3. Nvidia chief Huang grilled in the Senate over AI chips smuggled to China.
//  4. Strongest El Nino on record set to peak in December-January (UN).
//  5. India passes women's reservation / delimitation bills, 177-65.
//  6. Norway drops the Nobel Peace Prize committee chief.
//  Also: Nepal flood toll 5,366; quake 5.5 in Turkey; Gukesh draws Game 7;
//  Assad aide held in France; UAE quits the Sudan Quad.

import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

const W = 1024;
const H = 1024;

// ---------- palette ----------
const PAPER = [247, 241, 222, 255];
const INK = [20, 20, 20, 255];
const NAVY = [16, 41, 75, 255];
const NAVY_LT = [38, 68, 110, 255];
const RED = [169, 31, 31, 255];
const RED_LT = [205, 72, 52, 255];
const GOLD = [185, 138, 29, 255];
const GOLD_LT = [232, 196, 90, 255];
const GREY = [90, 90, 84, 255];
const WHITE = [255, 255, 255, 255];
const SKY = [207, 227, 238, 255];
const BLUE = [43, 108, 176, 255];
const ORANGE = [230, 126, 34, 255];
const SMOKE = [120, 120, 118, 255];

// ---------- 5x7 bitmap font (uppercase, digits, punctuation) ----------
const GLYPHS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00010', '00100', '00000', '00100'],
  '\u2022': ['00000', '00100', '01110', '01110', '01110', '00100', '00000'],
};

// ---------- canvas ----------
class Canvas {
  px = new Uint8Array(W * H * 4);
  constructor() {
    this.fillRect(0, 0, W, H, PAPER);
  }
  set(x: number, y: number, c: number[]): void {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    this.px[i] = c[0]!; this.px[i + 1] = c[1]!; this.px[i + 2] = c[2]!; this.px[i + 3] = c[3]!;
  }
  fillRect(x: number, y: number, w: number, h: number, c: number[]): void {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
  }
  rect(x: number, y: number, w: number, h: number, c: number[], t = 1): void {
    this.fillRect(x, y, w, t, c);
    this.fillRect(x, y + h - t, w, t, c);
    this.fillRect(x, y, t, h, c);
    this.fillRect(x + w - t, y, t, h, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: number[], t = 1): void {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, x = x0, y = y0;
    for (;;) {
      this.fillRect(x - ((t / 2) | 0), y - ((t / 2) | 0), t, t, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }
  circle(cx: number, cy: number, r: number, c: number[]): void {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) this.set(cx + x, cy + y, c);
    }
  }
  ring(cx: number, cy: number, r: number, c: number[], t = 3): void {
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      for (let k = 0; k < t; k++) {
        this.set(Math.round(cx + (r - k) * Math.cos(rad)), Math.round(cy + (r - k) * Math.sin(rad)), c);
      }
    }
  }
  triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[]): void {
    const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
    const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
    const d = (ax: number, ay: number, bx: number, by: number, px: number, py: number) =>
      (px - bx) * (ay - by) - (ax - bx) * (py - by);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const d0 = d(x0, y0, x1, y1, x, y), d1 = d(x1, y1, x2, y2, x, y), d2 = d(x2, y2, x0, y0, x, y);
      const neg = d0 < 0 || d1 < 0 || d2 < 0, pos = d0 > 0 || d1 > 0 || d2 > 0;
      if (!(neg && pos)) this.set(x, y, c);
    }
  }
  textWidth(s: string, scale: number): number {
    return s.length * 6 * scale - scale;
  }
  text(x: number, y: number, s: string, scale: number, c: number[]): void {
    let cx = x;
    for (const ch of s) {
      const g = GLYPHS[ch] ?? GLYPHS['?']!;
      for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++) {
        if (g[r]![col] === '1') this.fillRect(cx + col * scale, y + r * scale, scale, scale, c);
      }
      cx += 6 * scale;
    }
  }
  textCenter(x: number, y: number, w: number, s: string, scale: number, c: number[]): void {
    this.text(x + Math.round((w - this.textWidth(s, scale)) / 2), y, s, scale, c);
  }
  wrap(s: string, maxW: number, scale: number): string[] {
    const words = s.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? cur + ' ' + w : w;
      if (this.textWidth(next, scale) <= maxW) cur = next;
      else {
        if (cur) lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }
  para(x: number, y: number, maxW: number, s: string, scale: number, c: number[], gap = 4): number {
    let yy = y;
    for (const ln of this.wrap(s, maxW, scale)) {
      this.text(x, yy, ln, scale, c);
      yy += 7 * scale + gap;
    }
    return yy;
  }
}

// ---------- PNG encoder (stdlib zlib + CRC32) ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0;
    Buffer.from(cv.px.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- layout ----------
const cv = new Canvas();
const M = 24; // margin
const CW = W - 2 * M; // 976 content width

function kicker(x: number, y: number, s: string, c: number[] = RED): void {
  cv.text(x, y, s, 2, c);
  cv.fillRect(x, y + 18, cv.textWidth(s, 2), 3, GOLD);
}
function panel(x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, WHITE);
  cv.rect(x, y, w, h, NAVY, 2);
}

// ----- masthead -----
cv.fillRect(M, M, CW, 152, NAVY);
cv.textCenter(M, 44, CW, 'THE WORLD IN ONE DAY', 6, WHITE);
cv.fillRect(M + 60, 108, CW - 120, 3, GOLD);
cv.textCenter(M, 122, CW, 'FRIDAY 4 DECEMBER 2026', 4, GOLD_LT);
cv.textCenter(M, 152, CW, 'FIVE STORIES FROM AROUND THE GLOBE', 2, [200, 210, 225, 255]);

// ----- lead story: Kyiv -----
const LY = 192, LH = 308;
panel(M, LY, 624, LH);
kicker(M + 16, LY + 16, 'UKRAINE - WAR IN EUROPE');
cv.text(M + 16, LY + 46, 'MISSILE HITS', 7, INK);
cv.text(M + 16, LY + 102, 'KYIV MALL', 7, INK);
cv.fillRect(M + 16, LY + 162, 470, 34, RED);
cv.text(M + 28, LY + 170, '4 KILLED IN DAYTIME STRIKE', 3, WHITE);
cv.para(M + 16, LY + 210, 592, 'THIRD STRAIGHT DAY OF DAYTIME ATTACKS ON KYIV.', 2, [60, 60, 58, 255]);
// skyline scene strip
const SY = LY + 258;
cv.fillRect(M + 16, SY, 592, 34, SKY);
cv.fillRect(M + 16, SY, 592, 34, [70, 80, 95, 255]); // dusk sky
for (const [bx, bw, bh] of [[0, 70, 22], [80, 46, 30], [136, 90, 18], [236, 60, 28], [306, 120, 20], [436, 70, 30], [516, 76, 16]] as const) {
  cv.fillRect(M + 16 + bx, SY + 34 - bh, bw, bh, [24, 32, 48, 255]);
}
// fire glow + smoke over the hit mall
cv.circle(M + 16 + 330, SY + 12, 12, ORANGE);
cv.circle(M + 16 + 330, SY + 16, 8, RED_LT);
cv.circle(M + 16 + 322, SY - 2, 7, SMOKE);
cv.circle(M + 16 + 334, SY - 10, 9, SMOKE);
cv.circle(M + 16 + 326, SY - 20, 6, [150, 150, 148, 255]);

// ----- Epstein files -----
const EX = M + 640, EW = 336;
panel(EX, LY, EW, LH);
kicker(EX + 16, LY + 16, 'UNITED STATES');
cv.text(EX + 16, LY + 46, 'SENATE VOTES', 4, INK);
cv.text(EX + 16, LY + 82, 'TO RELEASE', 4, INK);
cv.text(EX + 16, LY + 118, 'EPSTEIN FILES', 4, INK);
cv.para(EX + 16, LY + 158, EW - 32, 'TRUMP UNDER PRESSURE AS THE BILL TO RELEASE THE FILES CLEARS CONGRESS.', 2, [60, 60, 58, 255]);
// document stack drawing
const DX = EX + 16, DY = LY + 228;
cv.fillRect(DX + 8, DY + 8, 120, 56, [220, 220, 214, 255]);
cv.fillRect(DX, DY, 120, 56, WHITE);
cv.rect(DX, DY, 120, 56, NAVY, 2);
for (let i = 0; i < 4; i++) cv.fillRect(DX + 10, DY + 10 + i * 11, 78, 4, [120, 120, 116, 255]);
cv.ring(DX + 92, DY + 40, 15, RED, 3);
cv.text(EX + 150, DY + 8, 'RELEASED', 2, RED);
cv.text(EX + 150, DY + 24, 'TO THE PUBLIC', 2, RED);

// ----- middle row: Nvidia + El Nino -----
const MY = LY + LH + 16, MH = 244;
const MW = (CW - 16) / 2;
// Nvidia
panel(M, MY, MW, MH);
kicker(M + 16, MY + 16, 'TECHNOLOGY');
cv.text(M + 16, MY + 46, 'HUANG GRILLED', 4, INK);
cv.text(M + 16, MY + 82, 'OVER CHIPS', 4, INK);
cv.text(M + 16, MY + 118, 'SMUGGLED TO CHINA', 4, INK);
cv.para(M + 16, MY + 158, MW - 140, 'NVIDIA CHIEF TELLS THE SENATE SOME OF ITS AI CHIPS WERE DIVERTED TO CHINA.', 2, [60, 60, 58, 255]);
// chip drawing
const CX = M + MW - 96, CY = MY + 160;
cv.fillRect(CX - 10, CY + 16, 88, 4, GOLD); cv.fillRect(CX - 10, CY + 34, 88, 4, GOLD);
cv.fillRect(CX + 16, CY - 10, 4, 88, GOLD); cv.fillRect(CX + 34, CY - 10, 4, 88, GOLD);
cv.fillRect(CX, CY, 68, 68, [30, 30, 34, 255]);
cv.rect(CX, CY, 68, 68, GOLD, 2);
cv.text(CX + 20, CY + 22, 'AI', 4, GOLD_LT);
// El Nino
const NX = M + MW + 16;
panel(NX, MY, MW, MH);
kicker(NX + 16, MY + 16, 'CLIMATE');
cv.text(NX + 16, MY + 46, 'STRONGEST EL NINO', 4, INK);
cv.text(NX + 16, MY + 82, 'ON RECORD, SET', 4, INK);
cv.text(NX + 16, MY + 118, 'TO PEAK', 4, INK);
cv.para(NX + 16, MY + 158, MW - 150, 'THE UN SAYS THE RECORD EVENT WILL PEAK IN DECEMBER AND JANUARY.', 2, [60, 60, 58, 255]);
// sun + waves drawing
const WX = NX + MW - 90, WY = MY + 190;
for (let a = 0; a < 8; a++) {
  const rad = (a * Math.PI) / 4;
  cv.line(WX + Math.round(26 * Math.cos(rad)), WY + Math.round(26 * Math.sin(rad)), WX + Math.round(38 * Math.cos(rad)), WY + Math.round(38 * Math.sin(rad)), ORANGE, 4);
}
cv.circle(WX, WY, 22, GOLD_LT);
cv.circle(WX, WY, 22, ORANGE);
cv.circle(WX, WY, 16, GOLD_LT);
for (let i = 0; i < 2; i++) {
  cv.fillRect(NX + 16, MY + 216 + i * 12, MW - 150, 5, BLUE);
}

// ----- bottom row: India + Nobel -----
const BY = MY + MH + 16, BH = 160;
panel(M, BY, 624, BH);
kicker(M + 16, BY + 14, 'INDIA');
cv.text(M + 16, BY + 42, "PARLIAMENT PASSES", 4, INK);
cv.text(M + 16, BY + 78, "WOMEN'S QUOTA BILLS", 4, INK);
cv.para(M + 16, BY + 116, 400, 'BOTH HOUSES BACK THE BILLS, 177 TO 65 IN THE UPPER HOUSE.', 2, [60, 60, 58, 255]);
// parliament dome drawing
const PX = M + 624 - 140, PY = BY + 104;
cv.fillRect(PX + 68, PY + 2, 4, 8, GOLD);
cv.circle(PX + 70, PY + 24, 16, NAVY);
cv.fillRect(PX + 54, PY + 24, 32, 6, NAVY);
for (let i = 0; i < 5; i++) cv.fillRect(PX + 12 + i * 26, PY + 30, 10, 18, NAVY);
cv.fillRect(PX, PY + 48, 140, 6, NAVY);
// Nobel
panel(EX, BY, EW, BH);
kicker(EX + 16, BY + 14, 'NORWAY');
cv.text(EX + 16, BY + 42, 'NOBEL PEACE PRIZE', 3, INK);
cv.text(EX + 16, BY + 70, 'CHIEF DROPPED', 3, INK);
cv.para(EX + 16, BY + 104, EW - 32, 'LAWMAKERS DECLINE A SECOND TERM FOR ITS HEAD.', 2, [60, 60, 58, 255]);

// ----- footer ticker -----
const FY = BY + BH + 16;
cv.fillRect(M, FY, CW, 48, NAVY);
cv.textCenter(M, FY + 8, CW, 'ALSO: NEPAL FLOOD TOLL 5,366 \u2022 QUAKE 5.5 HITS TURKEY \u2022 GUKESH DRAWS GAME 7', 2, WHITE);
cv.textCenter(M, FY + 26, CW, 'ASSAD AIDE HELD IN FRANCE \u2022 UAE QUITS SUDAN QUAD', 2, [200, 210, 225, 255]);
cv.rect(8, 8, W - 16, H - 16, NAVY, 4);

// ---------- write ----------
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const png = encodePNG(cv);
writeFileSync(join(outDir, 'entry.png'), png);
if (png.length > 1048576) console.error(`picture cap: entry.png is ${png.length} bytes (max 1048576)`);
else console.log(`wrote entry.png: ${png.length} bytes, ${W}x${H}`);
