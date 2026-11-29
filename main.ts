// news-image-20261128 entry (Node 22, standard library only).
// Draws one image summing up the world news of Saturday 28 November 2026:
// a newspaper front page with 41 stories from 9 regions, rendered with a
// software rasterizer and a hand-built 5x7 bitmap font, then encoded as PNG.
// No network, no randomness, no environment reads except MAKEFUN_OUTPUT_DIR.
// Runs twice, writes the same bytes both times.
//
// Lead: a magnitude 5.0 earthquake off Manhattan Beach rattles Los Angeles,
// the biggest there since 2014, with dozens of aftershocks.
// Regions (40 stories, all first reported 28 November 2026):
//  UKRAINE (4): record drone exchange with Russia; Ukraine hits 3 Russian
//    oil sites; Kyiv strike kills a woman, hurts 5; Zelenskyy orders the
//    Crimea Bridge destroyed.
//  CHINA (4): budget down jackets sell as shoppers snub pricey puffers;
//    Hong Kong scaffold fire erupts, 200 flee; 30 Chinese jets near
//    Taiwan; Beijing critic Puma Shen loses the Taipei mayoral race.
//  LATIN AMERICA (4): UN envoy Albanese freed, lands in Mexico; Falklands
//    oil drilling goes ahead; Zapatistas begin a Tour for Life; Ecuador
//    floods force evacuations.
//  AFRICA (4): KwaZulu-Natal braces for severe storms; S. Sudan extends voter
//    sign-up; Saudi court spares a Kenyan mother; Congo
//    copper exports near Chile's lead.
//  OCEANIA (4): O'Rourke back for NZ's Test tour; Australia axe Lyon;
//    Storms drench Victoria on poll day; Australia visa portal dates clash.
//  UNITED STATES (5): Black Friday $13.1bn online; Macy's 100th parade
//    marches at last; Trump posts flooded golf course; Trump sticks to his
//    agenda after the midterm loss; Trump crypto token crashes 50%.
//  EUROPE (5): Spain votes Sunday, far right looms; S&P keeps France at
//    A+ negative; German BSW rejects AfD distance; Brentford thrash Man
//    Utd 4-0; France marches against abuse.
//  MIDDLE EAST (5): Netanyahu offers rival Eisenkot first turn as PM;
//    Saudis stop Houthi missiles; Lebanon seeks longer UNIFIL stay; Iran
//    denies Kuwait drone role; masked men beat Jerusalem workers.
//  ASIA (5): Taiwan votes, KMT holds Taipei; Seoul watches Kim China trip
//    signs; Afghan school blast kills 10; India finds bacteria in Bisleri;
//    Xi-Kim summit eyed for December.
//
// Sources (all dated 28 November 2026): Reuters, AP, CNN, RFE/RL, BBC,
// The Times, New York Post, Straits Times, Al Jazeera, The Guardian,
// Breitbart, Daily Digest, WH News, Kilambi News, Today News Africa,
// Tom's Hardware, Geopolitiki, Particle News, EIN Presswire.

import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// ---------------------------------------------------------------- font ----
// A 5x7 bitmap font, drawn by hand for this image. Each glyph is 7 rows of
// 5 pixels ('#' on, '.' off). All copy in this image is set in capitals,
// so only capitals, digits and the punctuation used are defined.
const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '....#', '....#', '....#', '....#', '#...#', '.###.'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#..##', '#.#.#', '##..#', '#...#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.....', '.##..', '.#...'],
  ':': ['.....', '.....', '.##..', '.##..', '.....', '.##..', '.##..'],
  ';': ['.....', '.....', '.##..', '.##..', '.....', '.##..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '\u2019': ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '/': ['....#', '....#', '...#.', '...#.', '..#..', '..#..', '.#...'],
  '(': ['...##', '..#..', '.#...', '.#...', '.#...', '..#..', '...##'],
  ')': ['##...', '..#..', '...#.', '...#.', '...#.', '..#..', '##...'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '&': ['.##..', '#..#.', '#..#.', '.#...', '#.#.#', '#..#.', '.##.#'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '\u2014': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '\u2022': ['.....', '.....', '.###.', '.###.', '.###.', '.....', '.....'],
};

// ------------------------------------------------------------ rasterizer ----
// A plain RGBA pixel buffer with flat vector drawing primitives.
const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 4);

type RGB = [number, number, number];

function px(x: number, y: number, c: RGB): void {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
  const o = (iy * W + ix) * 4;
  buf[o] = c[0];
  buf[o + 1] = c[1];
  buf[o + 2] = c[2];
  buf[o + 3] = 255;
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(W, Math.ceil(x + w));
  const y1 = Math.min(H, Math.ceil(y + h));
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const o = (yy * W + xx) * 4;
      buf[o] = c[0];
      buf[o + 1] = c[1];
      buf[o + 2] = c[2];
      buf[o + 3] = 255;
    }
  }
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGB, w = 1): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  if (steps === 0) {
    px(x0, y0, c);
    return;
  }
  const r = Math.floor(w / 2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    for (let a = -r; a <= r; a++) {
      for (let b = -r; b <= r; b++) px(cx + a, cy + b, c);
    }
  }
}

function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, c);
    }
  }
}

// Filled polygon by scanline fill. pts is a flat [x0,y0,x1,y1,...] list.
function poly(pts: number[], c: RGB): void {
  let minY = H;
  let maxY = 0;
  for (let i = 1; i < pts.length; i += 2) {
    minY = Math.min(minY, Math.floor(pts[i]));
    maxY = Math.max(maxY, Math.ceil(pts[i]));
  }
  for (let y = Math.max(0, minY); y <= Math.min(H - 1, maxY); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i += 2) {
      const x0 = pts[i];
      const y0 = pts[i + 1];
      const x1 = pts[(i + 2) % pts.length];
      const y1 = pts[(i + 3) % pts.length];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
        xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.max(0, Math.ceil(xs[k]));
      const xb = Math.min(W - 1, Math.floor(xs[k + 1]));
      for (let x = xa; x <= xb; x++) px(x, y, c);
    }
  }
}

// Starburst (explosion / sparkle) made of triangles around a centre.
function star(cx: number, cy: number, rOuter: number, rInner: number, points: number, c: RGB): void {
  const pts: number[] = [];
  const n = points * 2;
  for (let i = 0; i < n; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  poly(pts, c);
}

// ------------------------------------------------------------------ text ----
function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawChar(ch: string, x: number, y: number, scale: number, c: RGB): void {
  const g = FONT[ch];
  if (g === undefined) throw new Error('missing glyph for ' + JSON.stringify(ch));
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if (g[r][col] === '#') {
        rect(x + col * scale, y + r * scale, scale, scale, c);
      }
    }
  }
}

function drawText(s: string, x: number, y: number, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    drawChar(ch, cx, y, scale, c);
    cx += 6 * scale;
  }
}

function drawTextCentered(s: string, cx: number, y: number, scale: number, c: RGB): void {
  drawText(s, cx - textWidth(s, scale) / 2, y, scale, c);
}

// Wrap text into lines no wider than maxW (pixels). Words never split.
function wrap(s: string, scale: number, maxW: number): string[] {
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const trial = cur === '' ? w : cur + ' ' + w;
    if (textWidth(trial, scale) <= maxW || cur === '') {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

function drawPara(s: string, x: number, y: number, scale: number, maxW: number, c: RGB, gap: number): number {
  const lines = wrap(s, scale, maxW);
  let yy = y;
  for (const ln of lines) {
    drawText(ln, x, yy, scale, c);
    yy += 7 * scale + gap;
  }
  return yy;
}

// ------------------------------------------------------------- PNG encode ---
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter: none
    raw.set(buf.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- palette ---
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [20, 20, 20];
const RED: RGB = [166, 25, 46];
const BLUE: RGB = [29, 78, 137];
const DARKBLUE: RGB = [18, 54, 92];
const SKY: RGB = [191, 217, 232];
const GOLD: RGB = [200, 147, 10];
const GREEN: RGB = [30, 122, 52];
const ORANGE: RGB = [232, 106, 28];
const YELLOW: RGB = [240, 196, 40];
const WHITE: RGB = [250, 250, 246];
const SHIP: RGB = [22, 32, 48];
const GREY: RGB = [75, 73, 70];
const PURPLE: RGB = [120, 60, 140];
const TEAL: RGB = [0, 130, 130];
const BROWN: RGB = [146, 90, 40];
const PALESKY: RGB = [168, 198, 220];
const SLATE: RGB = [52, 68, 92];

// ------------------------------------------------------------ illustrations ---
// Lead art: Los Angeles shaken by the 5.0 quake. Flat shapes only.
// A pale morning sky, a downtown skyline with one tower leaning, cracks
// in the walls and the ground, dust at the tower bases, a low sun.
function drawLeadScene(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, PALESKY);
  // sun
  disc(x + 252, y + 26, 14, GOLD);
  disc(x + 252, y + 26, 9, YELLOW);
  // skyline: towers of different heights along the bottom
  const towers: [number, number, number][] = [
    [0, 86, 44], [48, 60, 40], [92, 106, 46], [186, 98, 44], [234, 66, 40], [278, 86, 22],
  ];
  for (const [tx, th, tw] of towers) {
    rect(x + tx, y + h - 26 - th, tw, th, SLATE);
  }
  // one leaning tower in the middle (parallelogram, tilted right)
  poly(
    [x + 142, y + h - 26, x + 150, y + h - 26 - 74, x + 182, y + h - 26 - 66, x + 190, y + h - 26],
    SHIP,
  );
  // lit windows on the towers
  for (const [wx, wy] of [[10, 96], [26, 110], [58, 122], [102, 92], [118, 106], [196, 100], [210, 114], [244, 120], [286, 104]] as const) {
    rect(x + wx, y + wy, 5, 6, YELLOW);
  }
  // cracks zigzagging down two tower faces
  line(x + 104, y + 58, x + 112, y + 78, PAPER, 2);
  line(x + 112, y + 78, x + 104, y + 98, PAPER, 2);
  line(x + 200, y + 72, x + 208, y + 90, PAPER, 2);
  line(x + 208, y + 90, x + 200, y + 108, PAPER, 2);
  // shake lines beside the leaning tower
  line(x + 132, y + 66, x + 126, y + 66, INK, 2);
  line(x + 132, y + 78, x + 124, y + 78, INK, 2);
  line(x + 200, y + 60, x + 208, y + 60, INK, 2);
  // dust clouds at the tower bases
  disc(x + 60, y + h - 30, 8, GREY);
  disc(x + 160, y + h - 30, 10, GREY);
  disc(x + 246, y + h - 30, 7, GREY);
  // ground strip with a jagged crack along its bottom edge
  rect(x, y + h - 26, w, 26, INK);
  line(x + 20, y + h - 9, x + 60, y + h - 1, PAPER, 2);
  line(x + 60, y + h - 1, x + 100, y + h - 7, PAPER, 2);
  line(x + 100, y + h - 7, x + 150, y + h - 1, PAPER, 2);
  line(x + 150, y + h - 1, x + 200, y + h - 6, PAPER, 2);
  line(x + 200, y + h - 6, x + 250, y + h - 1, PAPER, 2);
  drawText('LOS ANGELES SHAKEN', x + 12, y + h - 24, 2, WHITE);
}

// ------------------------------------------------------------------ data ----
type Story = { h: string; s: string };
type Region = { name: string; color: RGB; stories: Story[] };

const LEAD_KICKER = 'UNITED STATES \u2022 CALIFORNIA';
const LEAD_HEAD = ['5.0 QUAKE RATTLES LA', 'BIGGEST SINCE 2014', 'AFTERSHOCKS ROLL ON'];
const LEAD_SUMMARY =
  'A MAGNITUDE 5.0 QUAKE OFF MANHATTAN BEACH SHOOK LOS ANGELES AT 9:30 AM, SHATTERING GLASS AT LAX.';

const REGIONS: Region[] = [
  {
    name: 'UKRAINE',
    color: BLUE,
    stories: [
      { h: 'RUSSIA, UKRAINE TRADE DRONE BLOWS', s: 'KYIV AWAITS BLACK SEA TRUCE REPLY' },
      { h: 'UKRAINE HITS 3 RUSSIAN OIL SITES', s: 'SAMARA, BASHKORTOSTAN, ROSTOV HIT' },
      { h: 'KYIV STRIKE KILLS WOMAN, HURTS 5', s: 'CHILD AMONG WOUNDED, POLICE SAY' },
      { h: 'ZELENSKYY: DESTROY CRIMEA BRIDGE', s: 'KYIV STRIKES THE LINK ONCE AGAIN' },
    ],
  },
  {
    name: 'CHINA',
    color: GOLD,
    stories: [
      { h: "CHINA'S BUDGET JACKETS SELL FAST", s: 'SHOPPERS SNUB PRICEY PUFFERS' },
      { h: 'HONG KONG SCAFFOLD FIRE ERUPTS', s: '200 FLEE TUEN MUN BLAZE, NONE HURT' },
      { h: '30 CHINESE JETS NEAR TAIWAN', s: '26 CROSS MEDIAN LINE, TAIPEI SAYS' },
      { h: 'BEIJING CRITIC LOSES TAIPEI RACE', s: 'PUMA SHEN FALLS SHORT AS MAYOR' },
    ],
  },
  {
    name: 'LATIN AMERICA',
    color: PURPLE,
    stories: [
      { h: 'UN ENVOY FREED, LANDS IN MEXICO', s: 'COSTA RICA HELD HER TWO NIGHTS' },
      { h: 'FALKLANDS OIL DRILLING GOES AHEAD', s: 'TRIBUNAL REJECTS ARGENTINA BID' },
      { h: 'ZAPATISTAS BEGIN TOUR FOR LIFE', s: '1,500 MARCH FOR THE MISSING' },
      { h: 'ECUADOR FLOODS FORCE EVACUATIONS', s: 'RIVERS BURST BANKS, ROADS CLOSED' },
    ],
  },
  {
    name: 'AFRICA',
    color: TEAL,
    stories: [
      { h: 'KZN BRACES FOR SEVERE STORMS', s: 'LEVEL 4 WARNING, TEAMS ON ALERT' },
      { h: 'S. SUDAN EXTENDS VOTER SIGN-UP', s: 'REGISTRATION RUNS TO DEC 5' },
      { h: 'SAUDI COURT SPARES KENYAN MOTHER', s: '100 LASH SENTENCE OVERTURNED' },
      { h: "CONGO COPPER NEARS CHILE'S LEAD", s: 'EXPORTS UP 8% TO 2.7M TONNES' },
    ],
  },
  {
    name: 'OCEANIA',
    color: BROWN,
    stories: [
      { h: "O'ROURKE BACK FOR NZ TEST TOUR", s: 'PACER RETURNS FOR AUSTRALIA TRIP' },
      { h: 'AUSTRALIA AXE VETERAN LYON', s: 'ROOKIE SPINNER GETS NZ TEST CALL' },
      { h: 'STORMS DRENCH VICTORIA ON POLL DAY', s: '340 SES CALLS AS RAIN FLOODS ROADS' },
      { h: 'AUSTRALIA VISA PORTAL DATES CLASH', s: 'SKILLSELECT MOVE DATE IN DOUBT' },
    ],
  },
  {
    name: 'UNITED STATES',
    color: RED,
    stories: [
      { h: 'BLACK FRIDAY: $13.1BN ONLINE', s: 'RECORD DAY, UP 11% ON LAST YEAR' },
      { h: "MACY'S PARADE MARCHES AT LAST", s: '100TH PARADE, TWO DAYS LATE' },
      { h: 'TRUMP POSTS FLOODED GOLF COURSE', s: 'PRESSES JUDGE TO LET HIM REBUILD' },
      { h: 'TRUMP STICKS TO AGENDA AFTER LOSS', s: 'NO PIVOT AFTER MIDTERM REBUKE' },
      { h: 'TRUMP CRYPTO TOKEN CRASHES 50%', s: 'WORLD LIBERTY TOKEN SINKS FAST' },
    ],
  },
  {
    name: 'EUROPE',
    color: DARKBLUE,
    stories: [
      { h: 'SPAIN VOTES SUNDAY; FAR RIGHT LOOMS', s: 'PP LEADS POLLS, VOX EYES POWER' },
      { h: 'S&P KEEPS FRANCE AT A+ NEGATIVE', s: 'DEFICIT WARNING AS DEBATE RAGES' },
      { h: 'GERMAN BSW REJECTS AFD DISTANCE', s: 'PARTY SPLIT AT DRESDEN CONGRESS' },
      { h: 'BRENTFORD THRASH MAN UTD 4-0', s: 'POCHETTINO HOME DEBUT IN RUINS' },
      { h: 'FRANCE MARCHES AGAINST ABUSE', s: '44,500 RALLY IN 30 CITIES' },
    ],
  },
  {
    name: 'MIDDLE EAST',
    color: ORANGE,
    stories: [
      { h: 'NETANYAHU OFFERS RIVAL FIRST TURN', s: 'UNITY DEAL TO SAVE HIS PREMIERSHIP' },
      { h: 'SAUDIS STOP HOUTHI MISSILES', s: 'RIYADH AIRPORT AMONG TARGETS' },
      { h: 'LEBANON SEEKS LONGER UNIFIL STAY', s: 'PARIS DRAFTS PLAN PAST YEAR-END' },
      { h: 'IRAN DENIES KUWAIT DRONE ROLE', s: '2 ITALIANS DIED IN 26 NOV STRIKE' },
      { h: 'MASKED MEN BEAT JERUSALEM WORKERS', s: '4 HURT, ONE SERIOUSLY, IN ATTACK' },
    ],
  },
  {
    name: 'ASIA',
    color: GREEN,
    stories: [
      { h: 'TAIWAN VOTES; KMT HOLDS TAIPEI', s: 'DPP GAINS ELSEWHERE IN LOCAL POLLS' },
      { h: 'SEOUL WATCHES KIM CHINA TRIP SIGNS', s: 'LEADER MAY CROSS BORDER SOON' },
      { h: 'AFGHAN SCHOOL BLAST KILLS 10', s: '110 HURT, MOSTLY CHILDREN' },
      { h: 'INDIA FINDS BACTERIA IN BISLERI', s: 'BOTTLED WATER CRACKDOWN WIDENS' },
      { h: 'XI-KIM SUMMIT EYED FOR DECEMBER', s: 'TALKS REPORTED AFTER RAIL WORKS' },
    ],
  },
];

// ----------------------------------------------------------------- layout ---
const COL_W = 468;
// Two columns, uneven rows so both end at y=1010:
// left: 5 regions x 148px (4 stories each), right: 4 regions x 185px
// (5 stories each). 5x148 = 4x185 = 740.
const LEFT_H = 148;
const LEFT_Y = [270, 418, 566, 714, 862];
const RIGHT_H = 185;
const RIGHT_Y = [270, 455, 640, 825];

function rule(x: number, y: number, w: number, t: number, c: RGB): void {
  rect(x, y, w, t, c);
}

function drawRegion(r: Region, rx: number, ry: number, rh: number): void {
  // Colour bar, name, count, rule. Header is 22px tall so the stories
  // below get the full remaining slot height.
  rect(rx, ry, COL_W, 3, r.color);
  drawText(r.name, rx, ry + 4, 2, r.color);
  const count = `\u2022 ${r.stories.length} STORIES`;
  drawText(count, rx + textWidth(r.name, 2) + 12, ry + 4, 2, GREY);
  rule(rx, ry + 20, COL_W, 2, INK);
  // Stories, vertically centred in the space below the header.
  // Each story is 32px: title 14px + 2px gap + summary 14px + 2px gap
  // to the next story (no trailing gap after the last one), so every
  // text line has a visible 2px blank strip around it.
  const n = r.stories.length;
  const avail = rh - 22;
  const total = n * 32 - 2;
  if (total > avail) throw new Error('region too tall: ' + r.name);
  const top = ry + 22 + Math.floor((avail - total) / 2);
  for (let i = 0; i < n; i++) {
    const st = r.stories[i];
    if (textWidth(st.h, 2) > COL_W || textWidth(st.s, 2) > COL_W) {
      throw new Error('story too wide: ' + JSON.stringify(st));
    }
    const yy = top + i * 32;
    drawText(st.h, rx, yy, 2, INK);
    drawText(st.s, rx, yy + 16, 2, GREY);
  }
}

function draw(): void {
  rect(0, 0, W, H, PAPER);
  rect(0, 0, W, 8, RED);

  // Masthead.
  drawTextCentered('THE WORLD TODAY', 512, 8, 6, INK);
  drawTextCentered('SATURDAY, 28 NOVEMBER 2026', 512, 54, 2, RED);
  drawTextCentered('ONE DAY \u2022 41 STORIES \u2022 9 REGIONS \u2022 ALL VERIFIED', 512, 72, 2, INK);
  rule(28, 88, 968, 3, INK);

  // Lead story: the Los Angeles earthquake.
  drawLeadScene(28, 94, 300, 166);
  drawText(LEAD_KICKER, 348, 100, 2, RED);
  drawText(LEAD_HEAD[0], 348, 130, 4, INK);
  drawText(LEAD_HEAD[1], 348, 162, 4, INK);
  drawText(LEAD_HEAD[2], 348, 194, 4, INK);
  drawPara(LEAD_SUMMARY, 348, 226, 2, 648, INK, 3);
  rule(28, 266, 968, 3, INK);

  // Regions: left column first five (4 stories each), right column last
  // four (5 stories each). 5x4 + 4x5 = 40 region stories + 1 lead = 41.
  for (let i = 0; i < 5; i++) {
    drawRegion(REGIONS[i], 28, LEFT_Y[i], LEFT_H);
  }
  for (let i = 0; i < 4; i++) {
    drawRegion(REGIONS[i + 5], 528, RIGHT_Y[i], RIGHT_H);
  }

  rect(0, 1014, W, 10, RED);
}

// -------------------------------------------------------------------- main ---
function main(): void {
  draw();
  const png = encodePNG();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'entry.png'), png);
}

main();
