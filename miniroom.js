/* =========================================================
   miniroom.js — 홈 화면의 "미니룸"
   파이널판타지14 황금의 유산의 도시 "솔루션 나인" 느낌
   (별 없는 남보라 안개 하늘 · 비스듬한 마천루 · 분홍/청록 네온)에
   아르카디온의 그랜드 챔피언 "더 타이런트" 컨셉
   (청록 빛 큰 도끼 · 보라 망토 · CHAMPION / IRON FIST 네온 · 네온 왕관 · 콜로세움 "타이런트 링")을 더한 방이에요.
   전부 도트(픽셀)로 그린 팬 그림이에요.

   · 방은 가로 188칸 × 세로 112칸짜리 작은 그림이에요. 화면에는 한 칸을 정수 배로 키워서 또렷하게 보여 줘요.
   · 벽지 · 바닥 · 소품(가구)은 꾸미기 모드에서 골라요. 소품은 방 안에서 끌어서 옮겨요.
   · 저장은 site_data 표의 'miniroom' 이름으로 돼요 (script.js의 saveLater 같은 걸 빌려 써요).
   · 이 파일은 script.js보다 먼저 읽혀요. 그래서 맨 바깥에서는 script.js의 것을 바로 쓰지 않고,
     함수가 불릴 때(홈페이지가 다 열린 뒤)만 써요.
   ========================================================= */

const ROOM_W = 188;  // 홈 칸(꾸미기 모드에서도)에 3배로 쏙 들어가는 크기
const ROOM_H = 112;
const BACK = { x0: 34, y0: 12, x1: ROOM_W - 1 - 34, y1: 73 };  // 뒷벽 (끝 칸까지 포함)
const FLOOR_TOP = BACK.y1 + 1;                      // 바닥이 시작하는 줄
// 방이 크게 바뀌면 이 숫자를 올려요. 저장된 방의 판(v)이 다르면 새 처음 방으로 바꿔서 보여 줘요
const ROOM_VERSION = 2;

// 방에서 쓰는 색 (솔루션 나인의 남보라 + 네온, 타이런트의 금 · 진홍 · 청록)
const RC = {
  k0: '#08071a', k1: '#100e2a', k2: '#1a1742', k3: '#272259', k4: '#37307a', k5: '#4f479c',
  pink: '#ff45c8', pinkL: '#ffa6e6', pinkD: '#6e1a5e',
  cyan: '#22d3ee', cyanL: '#b5f5ff', cyanD: '#0b5566',
  purp: '#a855f7', purpL: '#dcc2ff', purpD: '#4c1d95',
  teal: '#2ee6d6', tealL: '#b8fff6', tealD: '#0d5f5a',
  gold: '#e8b923', goldL: '#fff1a8', goldD: '#a8771c',
  cream: '#efe7da',
  yel: '#fde047', grn: '#4ade80', grnD: '#166534', red: '#f43f5e', org: '#fb923c',
  white: '#f1f5f9', gray: '#94a3b8', grayL: '#cbd5e1',
};

// 늘 같은 "무작위" 수 (0 이상 1 미만). 같은 값을 넣으면 늘 같은 수가 나와서 그림이 매번 똑같아요
function roomHash(a, b = 0) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ---------- 3×5 도트 글자 (네온사인 · 시계 · 포스터) ---------- */
const ROOM_FONT = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
  ':': ['.', '#', '.', '#', '.'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'], C: ['###', '#..', '#..', '#..', '###'],
  E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['###', '#.#', '#.#', '#.#', '###'], P: ['##.', '#.#', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['###', '#..', '###', '..#', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
};

function roomTextWidth(str) {
  return [...str].reduce((sum, ch, i) => sum + (ROOM_FONT[ch]?.[0].length || 3) + (i ? 1 : 0), 0);
}

// 글자 칸들을 하나씩 알려 줘요 (x, y)
function roomTextPixels(str, x, y, each) {
  let cx = x;
  [...str].forEach((ch) => {
    const glyph = ROOM_FONT[ch];
    if (glyph) {
      glyph.forEach((row, gy) => [...row].forEach((c, gx) => { if (c === '#') each(cx + gx, y + gy); }));
      cx += glyph[0].length + 1;
    } else {
      cx += 4;
    }
  });
}

/* ---------- 붓: 소품 안에서의 자리로 칠해요 ---------- */
function roomPen(ctx) {
  return {
    r(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); },
    p(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); },
    text(str, x, y, c) { ctx.fillStyle = c; roomTextPixels(str, x, y, (px, py) => ctx.fillRect(px, py, 1, 1)); },
  };
}

// 글자 그림(문자열 줄)을 색표대로 찍어요. 색표에 없는 글자(.)는 비워 둬요
function roomArt(d, rows, pal, ox = 0, oy = 0) {
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) d.p(ox + x, oy + y, pal[c]); }));
}

// 네온 글자: 켜져 있으면 둘레가 은은하게 빛나고, 꺼지면 어두운 관만 보여요
function neonText(d, str, x, y, core, glow, on) {
  if (on) {
    roomTextPixels(str, x, y, (px, py) => {
      d.p(px - 1, py, glow); d.p(px + 1, py, glow); d.p(px, py - 1, glow); d.p(px, py + 1, glow);
    });
  }
  d.text(str, x, y, on ? core : glow);
}

// 네온이 가끔 지지직 깜빡여요 (seed마다 다르게)
function neonOn(t, seed) {
  return roomHash(Math.floor(t * 8), seed) > 0.04;
}

// 간판 테: 네 귀퉁이를 비스듬히 자르고, 마주 보는 두 귀퉁이에 네온 꺾쇠 (솔루션 나인 간판 느낌)
function neonFrame(d, w, h, accent) {
  d.r(1, 0, w - 2, h, RC.k1); d.r(0, 1, w, h - 2, RC.k1);
  d.r(1, 0, w - 2, 1, RC.k3); d.r(1, h - 1, w - 2, 1, RC.k3);
  d.r(0, 1, 1, h - 2, RC.k3); d.r(w - 1, 1, 1, h - 2, RC.k3);
  d.r(1, 0, 4, 1, accent); d.r(0, 1, 1, 2, accent);
  d.r(w - 5, h - 1, 4, 1, accent); d.r(w - 1, h - 3, 1, 2, accent);
}

/* ---------- 솔루션 나인 야경 (창문 · 통유리 벽지가 같이 써요) ----------
   별 없는 남보라 안개 하늘, 꼭대기가 비스듬한 마천루, 가지런한 창문 불빛, 빌딩 사이를 잇는 공중 다리 */
function makeSkyline(w, h, seed) {
  const buildings = [];
  const lights = [];
  // 먼 빌딩 (안개에 묻혀 밝은 남색) → 가까운 빌딩 (짙은 남색)
  [[0.45, 0.85, '#222c70', 3, 8], [0.22, 0.6, '#0e1242', 5, 11]].forEach(([minH, maxH, color, minW, maxW], layer) => {
    let x = -2 - Math.floor(roomHash(seed, layer) * 4);
    let n = 0;
    while (x < w) {
      const bw = minW + Math.floor(roomHash(seed + layer * 97, n) * (maxW - minW));
      const bh = Math.round(h * (minH + roomHash(seed + layer * 31, n + 50) * (maxH - minH)));
      const slant = Math.floor(roomHash(seed + layer * 11, n + 7) * 3);  // 0 평평 · 1 왼쪽이 낮게 · 2 오른쪽이 낮게
      buildings.push({ x, w: bw, h: bh, color, layer, slant, cut: Math.min(3, bw - 2) });
      // 창문 불빛: 2칸마다 가지런히
      for (let ly = h - bh + 4; ly < h - 1; ly += 2) {
        for (let lx = x + 1; lx < x + bw - 1; lx += 2) {
          const r = roomHash(lx * 13 + seed, ly * 7 + layer);
          if (r < (layer ? 0.4 : 0.3)) {
            const pick = roomHash(lx, ly + seed);
            const color = layer === 0
              ? (pick < 0.75 ? '#5d6fc4' : '#8e9cf0')
              : (pick < 0.6 ? '#a9c4ff' : pick < 0.82 ? '#e3ecff' : pick < 0.93 ? RC.cyanL : RC.pinkL);
            lights.push({ x: lx, y: ly, phase: r * 40, color, layer });
          }
        }
      }
      x += bw + (layer ? 1 : 0);
      n += 1;
    }
  });
  const tallest = buildings.filter((b) => b.layer === 0).sort((a, b) => b.h - a.h)[0];
  const signs = buildings.filter((b) => b.layer === 1 && b.w >= 6).slice(0, 3);
  return { w, h, buildings, lights, tallest, signs, seed, bridge: Math.round(h * 0.42) };
}

// 빌딩의 i번째 세로줄 높이 (꼭대기가 비스듬하면 한쪽이 낮아요)
function towerColH(b, i) {
  if (b.slant === 1) return b.h - Math.max(0, b.cut - i);
  if (b.slant === 2) return b.h - Math.max(0, i - (b.w - 1 - b.cut));
  return b.h;
}

const SKY_BANDS = ['#0a0c30', '#10143f', '#171d52', '#1f2766', '#283179', '#353a8c', '#47429c', '#5e48a8'];

function drawSkyline(d, sky, ox, oy, t) {
  const { w, h } = sky;
  // 하늘: 별 없는 남보라 안개 (아래로 갈수록 도시 불빛에 밝아져요)
  for (let y = 0; y < h; y += 1) {
    const band = Math.min(SKY_BANDS.length - 1, Math.floor((y / h) ** 1.2 * SKY_BANDS.length));
    d.r(ox, oy + y, w, 1, SKY_BANDS[band]);
  }
  const towers = (layer) => sky.buildings.forEach((b) => {
    if (b.layer !== layer) return;
    for (let i = 0; i < b.w; i += 1) {
      const x = b.x + i;
      if (x < 0 || x >= w) continue;
      const ch = Math.min(h, towerColH(b, i));
      d.r(ox + x, oy + h - ch, 1, ch, layer && i === 0 ? '#161b55' : b.color);
    }
  });
  const windows = (layer) => sky.lights.forEach((l, i) => {
    if (l.layer !== layer || l.x < 0 || l.x >= w) return;
    if (roomHash(i, Math.floor(t / 2.5 + l.phase)) < 0.1) return;  // 가끔 꺼졌다 켜져요
    d.p(ox + l.x, oy + l.y, l.color);
  });
  // 날아다니는 차 두 대
  const car = (period, offset, y, dir, body, front, back) => {
    const span = w + 12;
    let cx = ((t + offset) % period) / period * span - 6;
    if (dir < 0) cx = w - cx;
    const x = Math.round(ox + cx);
    const yy = oy + Math.round(h * y);
    if (x < ox - 3 || x > ox + w) return;
    const clip = (px, c) => { if (px >= ox && px < ox + w) d.p(px, yy, c); };
    clip(x, body); clip(x + 1, body); clip(x + 2, body);
    clip(dir > 0 ? x + 3 : x - 1, front);
    clip(dir > 0 ? x - 1 : x + 3, back);
  };
  car(7, 0, 0.18, 1, '#2a2f6e', RC.cyanL, RC.pink);
  car(11, 4, 0.3, -1, '#232766', '#fde68a', RC.pink);

  towers(0);
  windows(0);
  // 공중 다리 + 그 위를 달리는 작은 열차
  const by = oy + sky.bridge;
  d.r(ox, by, w, 1, '#2c3584');
  d.r(ox, by + 1, w, 1, '#151a4e');
  for (let x = Math.floor(t * 2) % 4; x < w; x += 4) d.p(ox + x, by + 1, '#8e9cf0');
  const tram = Math.floor((t * 9) % (w + 8)) - 4;
  for (let k = 0; k < 4; k += 1) {
    if (tram + k >= 0 && tram + k < w) d.p(ox + tram + k, by, k === 3 ? '#ffffff' : '#e3ecff');
  }
  towers(1);
  windows(1);

  // 제일 높은 빌딩 꼭대기 분홍 불 (깜빡깜빡)
  const tb = sky.tallest;
  if (tb) {
    const mid = Math.floor(tb.w / 2);
    const ax = tb.x + mid;
    const top = oy + h - towerColH(tb, mid);
    if (ax >= 0 && ax < w) {
      for (let y = top - 3; y < top; y += 1) if (y >= oy) d.p(ox + ax, y, RC.k4);
      if ((t * 1.2) % 1 < 0.5 && top - 4 >= oy) d.p(ox + ax, top - 4, RC.pink);
    }
  }
  // 가까운 빌딩에 붙은 네온 간판 (분홍 세로 · 청록 가로 · 분홍 꺾쇠)
  sky.signs.forEach((b, i) => {
    const sx = ox + Math.min(w - 3, Math.max(0, b.x + 1));
    const sy = oy + h - b.h + 4;
    const on = neonOn(t, 50 + i);
    if (i === 0) d.r(sx, sy, 1, Math.max(1, Math.min(6, b.h - 5)), on ? RC.pink : RC.pinkD);
    else if (i === 1) d.r(sx, sy, Math.min(3, b.w - 2), 2, on ? RC.cyan : RC.cyanD);
    else {
      const c = on ? RC.pink : RC.pinkD;
      d.p(sx, sy, c); d.p(sx + 1, sy + 1, c); d.p(sx + 2, sy, c);
    }
  });
}

const WINDOW_SKY = makeSkyline(52, 29, 7);
const GLASS_SKY = makeSkyline(BACK.x1 - BACK.x0 + 1, BACK.y1 - BACK.y0 + 1, 19);

/* ---------- 소품 ----------
   layer: wall(뒷벽에 걸기) · floor(바닥에 두기) · rug(바닥에 깔기, 늘 맨 아래)
   flip: false 이면 좌우로 안 뒤집혀요 (글자가 있거나 좌우가 똑같은 것)
   순서: 타이런트 소품 → 솔루션 나인 소품 → 그 밖의 가구 (꾸미기 칸에도 이 순서로 나와요) */
const ROOM_ITEMS = {
  window: {
    name: '큰 창문 (솔루션 나인 야경)', layer: 'wall', w: 56, h: 34, flip: false,
    draw(d, t) {
      d.r(0, 0, 56, 34, RC.k3);
      d.r(1, 1, 54, 31, RC.k1);
      drawSkyline(d, WINDOW_SKY, 2, 2, t);
      d.r(27, 2, 2, 29, RC.k3);         // 가운데 창살
      d.r(1, 1, 54, 1, RC.k4);          // 위 창틀
      d.r(0, 32, 56, 2, RC.k4);         // 창턱
      d.r(0, 33, 56, 1, RC.k3);
      d.r(4, 32, 48, 1, RC.pink);       // 창턱 아래 분홍 네온
      // 유리에 비친 빛 (사선)
      for (let i = 0; i < 5; i += 1) d.p(5 + i, 7 - i, 'rgba(255,255,255,0.14)');
      for (let i = 0; i < 3; i += 1) d.p(33 + i, 6 - i, 'rgba(255,255,255,0.12)');
    },
  },
  neonChamp: {
    name: '네온사인 CHAMPION', layer: 'wall', w: 40, h: 11, flip: false,
    draw(d, t) {
      const on = neonOn(t, 2);
      neonFrame(d, 40, 11, on ? RC.pink : RC.pinkD);
      neonText(d, 'CHAMPION', 3, 3, '#ffe0f6', '#b02a8e', on);
    },
  },
  neonIron: {
    name: '네온사인 IRON FIST', layer: 'wall', w: 42, h: 11, flip: false,
    draw(d, t) {
      const on = neonOn(t, 8);
      neonFrame(d, 42, 11, on ? RC.teal : RC.tealD);
      neonText(d, 'IRON FIST', 3, 3, '#e6fffc', '#0f8f86', on);
    },
  },
  neonCrown: {
    name: '네온 왕관', layer: 'wall', w: 19, h: 11, flip: false,
    draw(d, t) {
      const rows = [
        '#.......#.......#',
        '##.....#.#.....##',
        '#.#...#...#...#.#',
        '#..#.#.....#.#..#',
        '#...#.......#...#',
        '#...............#',
        '#################',
        '#.o.#.o.#.o.#.o.#',
        '#################',
      ];
      const on = neonOn(t, 7);
      if (on) {
        rows.forEach((row, y) => [...row].forEach((c, x) => {
          if (c !== '#') return;
          d.p(x, y + 1, '#6e4f10'); d.p(x + 2, y + 1, '#6e4f10'); d.p(x + 1, y, '#6e4f10'); d.p(x + 1, y + 2, '#6e4f10');
        }));
      }
      roomArt(d, rows, { '#': on ? '#ffe58a' : '#6e4f10', o: on ? RC.pinkL : RC.pinkD }, 1, 1);
    },
  },
  axeMount: {
    name: '타이런트의 큰 도끼 (벽걸이)', layer: 'wall', w: 46, h: 17, flip: true,
    draw(d, t) {
      const teal = Math.sin(t * 2.2) > 0 ? RC.tealL : RC.teal;
      // 벽걸이 고리
      d.r(9, 5, 2, 7, RC.k4); d.r(23, 5, 2, 7, RC.k4);
      // 손잡이 (검정 + 금색 감개)
      d.r(1, 7, 30, 3, '#141320'); d.r(1, 7, 30, 1, '#2b2940');
      [5, 15, 24].forEach((x) => d.r(x, 7, 2, 3, '#c9971f'));
      d.r(0, 6, 2, 5, RC.gold); d.p(0, 6, RC.goldL);      // 끝 장식
      d.r(28, 6, 3, 5, RC.gold); d.p(28, 6, RC.goldL);    // 머리 쪽 금 고리
      // 도끼머리: 위아래로 대칭인 큰 초승달 날 (날은 바깥쪽, 끝은 손잡이 쪽으로 휘어요)
      const span = [[4, 6], [5, 9], [6, 11], [7, 13], [8, 14], [8, 15], [7, 15], [6, 15], [6, 15]];
      for (let r = 0; r <= 16; r += 1) {
        const [a, b] = span[r <= 8 ? r : 16 - r];
        for (let x = a; x <= b; x += 1) {
          let c = '#23263a';
          if (r === 0 || r === 16 || x === a) c = '#5a6178';
          if (x === b) c = '#e6ecf5';
          else if (x === b - 1) c = '#8f9bb0';
          else if (x === b - 3 && r >= 2 && r <= 14) c = teal;          // 청록 빛줄
          else if (x === b - 5 && r >= 4 && r <= 12) c = RC.tealD;
          d.p(30 + x, r, c);
        }
      }
      // 가운데 둥근 심: 청록 고리 + 검은 속 + 금 점
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const r = Math.hypot(dx, dy);
          if (r > 3.4) continue;
          d.p(35 + dx, 8 + dy, r >= 2.4 ? teal : r < 1 ? RC.gold : '#0b0c14');
        }
      }
    },
  },
  capeStand: {
    name: '보라 망토 · 어깨 갑옷', layer: 'floor', w: 18, h: 32, flip: true,
    draw(d, t) {
      const teal = Math.sin(t * 2.2) > 0 ? RC.tealL : RC.teal;
      d.r(8, 0, 2, 2, '#40389a');                        // 맨 위 손잡이
      d.r(8, 2, 2, 27, '#211c52');                       // 기둥
      // 망토: 아래로 갈수록 넓어지고, 끝은 해진 모양. 아랫단이 살랑
      const sway = Math.sin(t * 1.3) > 0.6 ? 1 : 0;
      for (let y = 5; y <= 28; y += 1) {
        const hw = 5 + Math.floor((y - 5) / 6);
        const dx = y >= 20 ? sway : 0;
        for (let x = 9 - hw; x <= 8 + hw; x += 1) {
          if (y >= 25 && y > 24 + Math.floor(roomHash(x, 41) * 5)) continue;
          let c = '#5b2a7a';
          if ((x + 1) % 4 === 0) c = '#43205e';            // 주름
          if (x === 9 - hw) c = '#7d3fa3';                 // 빛 받는 가장자리
          d.p(x + dx, y, c);
        }
      }
      // 어깨 갑옷 (검은 쇠 + 청록 빛줄)
      [[3, 7], [2, 7], [1, 7], [1, 7], [2, 6]].forEach(([a, b], i) => {
        const c = i === 0 ? '#5a6178' : '#2a2d3a';
        d.r(a, 2 + i, b - a + 1, 1, c);
        d.r(17 - b, 2 + i, b - a + 1, 1, c);
      });
      d.r(3, 4, 3, 1, teal); d.r(12, 4, 3, 1, teal);
      d.r(8, 2, 2, 4, '#1a1742');                        // 목
      // 받침
      d.r(4, 29, 10, 1, '#40389a'); d.r(3, 30, 12, 2, '#211c52'); d.r(3, 31, 12, 1, '#141233');
    },
  },
  ringRug: {
    // 콜로세움 한가운데의 네모난 모래돌 무대 (윗면은 뒤가 좁고 앞이 넓게, 앞면은 돌 벽돌)
    name: '타이런트 링 (돌 무대)', layer: 'rug', w: 52, h: 14, flip: false,
    draw(d) {
      const rows = 11;  // 윗면 y 0~10
      for (let i = 0; i < rows; i += 1) {
        const w = 40 + Math.round((i * 12) / (rows - 1));
        const x0 = Math.floor((52 - w) / 2);
        const seams = [1, 2, 3, 4, 5].map((k) => x0 + Math.round((w * k) / 6));
        for (let x = x0; x < x0 + w; x += 1) {
          let c = roomHash(x, i * 7) < 0.07 ? '#c4a571' : '#d9bd88';
          const dx = (x + 0.5 - 26) / 9;
          const dy = (i - 5) / 3;
          if (Math.abs(dx * dx + dy * dy - 1) < 0.22) c = '#bf9d66';     // 가운데 둥근 금
          if (i === 2 || i === 5 || i === 9 || seams.includes(x)) c = '#a8875a';  // 돌판 이음새
          if (i === 0) c = '#ecd6a6';                                    // 뒤 모서리
          if (x === x0 || x === x0 + w - 1) c = '#b8965f';               // 옆 모서리
          d.p(x, i, c);
        }
      }
      // 앞면 (두께)
      d.r(0, 11, 52, 1, '#b8965f');
      d.r(0, 12, 52, 2, '#9c7a48');
      for (let x = 4; x < 52; x += 8) d.r(x, 12, 1, 2, '#6e5230');
      d.r(0, 13, 52, 1, '#7d6038');
    },
  },
  hoverCar: {
    name: '전시용 보라 호버카', layer: 'floor', w: 40, h: 16, flip: true,
    draw(d, t) {
      const bob = Math.sin(t * 1.8) > 0 ? 0 : 1;
      const glow = Math.sin(t * 3) > 0 ? RC.pink : '#b8329a';
      // 둥근 전시대
      d.r(6, 12, 28, 1, '#40389a'); d.r(4, 13, 32, 1, RC.cyan); d.r(4, 14, 32, 2, '#1a1742');
      // 차 (오른쪽이 앞)
      d.r(14, bob + 1, 12, 1, '#a78bfa');
      d.r(12, bob + 2, 16, 3, '#6d28d9');
      d.r(14, bob + 2, 5, 2, '#7dd3fc'); d.r(20, bob + 2, 6, 2, '#7dd3fc'); d.p(14, bob + 2, '#e0f2fe');
      d.r(3, bob + 5, 34, 4, '#7c3aed'); d.r(3, bob + 5, 34, 1, '#a78bfa');
      d.r(37, bob + 6, 2, 2, '#7c3aed'); d.p(38, bob + 6, '#ffffff');
      d.r(1, bob + 6, 2, 2, '#5b21b6'); d.p(1, bob + 6, RC.pink);
      d.r(3, bob + 8, 34, 1, '#4c1d95');
      d.r(10, bob + 6, 18, 1, '#c4b5fd');
      d.r(6, bob + 9, 28, 1, glow);
    },
  },
  neonLove: {
    name: '네온사인 LOVE', layer: 'wall', w: 21, h: 11, flip: false,
    draw(d, t) {
      const on = neonOn(t, 1);
      neonFrame(d, 21, 11, on ? RC.pink : RC.pinkD);
      neonText(d, 'LOVE', 3, 3, RC.pinkL, RC.pinkD, on);
    },
  },
  neonHeart: {
    name: '네온 하트', layer: 'wall', w: 13, h: 11, flip: false,
    draw(d, t) {
      const rows = ['..##...##..', '.#..#.#..#.', '#....#....#', '#.........#', '.#.......#.', '..#.....#..', '...#...#...', '....#.#....', '.....#.....'];
      const on = neonOn(t, 3);
      if (on) rows.forEach((row, y) => [...row].forEach((c, x) => {
        if (c !== '#') return;
        d.p(x, y + 1, RC.pinkD); d.p(x + 2, y + 1, RC.pinkD); d.p(x + 1, y, RC.pinkD); d.p(x + 1, y + 2, RC.pinkD);
      }));
      rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') d.p(x + 1, y + 1, on ? RC.pinkL : RC.pinkD); }));
    },
  },
  clock: {
    name: '디지털 시계', layer: 'wall', w: 23, h: 9, flip: false,
    draw(d, t) {
      d.r(0, 0, 23, 9, RC.k0);
      d.r(0, 0, 23, 1, RC.k3); d.r(0, 8, 23, 1, RC.k3); d.r(0, 0, 1, 9, RC.k3); d.r(22, 0, 1, 9, RC.k3);
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      d.text('88:88', 3, 2, '#0b2a3a');  // 꺼진 칸이 희미하게 보이는 전광판 느낌
      d.text(`${hh}${now.getSeconds() % 2 ? ':' : ' '}${mm}`, 3, 2, RC.cyan);
    },
  },
  poster: {
    name: '홀로그램 포스터', layer: 'wall', w: 14, h: 19, flip: true,
    draw(d, t) {
      d.r(0, 0, 14, 19, RC.k4);
      d.r(1, 1, 12, 17, '#1a1036');
      for (let y = 1; y < 18; y += 1) if (y > 11) d.r(1, y, 12, 1, y % 2 ? '#241448' : '#1f1240');
      // 고리 행성
      const planet = [[5, 3, 4], [4, 4, 6], [4, 5, 6], [4, 6, 6], [5, 7, 4]];
      planet.forEach(([x, y, w]) => d.r(x, y, w, 1, RC.purp));
      d.r(5, 4, 2, 1, RC.purpL);
      d.r(2, 6, 10, 1, RC.cyan);
      d.p(2, 5, RC.cyan); d.p(11, 7, RC.cyan);
      d.p(2, 2, '#ffffff'); d.p(11, 3, RC.purpL); d.p(3, 9, RC.cyanL);
      // 글자 줄 (흉내)
      d.r(3, 13, 8, 1, RC.cyanL); d.r(3, 15, 6, 1, RC.pinkL);
      // 반짝이는 빛줄기가 위에서 아래로
      const sy = 1 + Math.floor(((t % 4) / 4) * 20);
      if (sy < 18) d.r(1, sy, 12, 1, 'rgba(255,255,255,0.18)');
    },
  },
  shelf: {
    name: '벽 선반 · 트로피', layer: 'wall', w: 28, h: 11, flip: true,
    draw(d) {
      d.r(0, 8, 28, 2, RC.k4); d.r(0, 8, 28, 1, RC.k5);
      d.r(3, 10, 1, 1, RC.k3); d.r(24, 10, 1, 1, RC.k3);
      // 책
      d.r(2, 1, 3, 7, RC.purp); d.r(2, 1, 3, 1, RC.purpL);
      d.r(5, 2, 2, 6, RC.cyan); d.r(5, 2, 2, 1, RC.cyanL);
      d.r(7, 1, 3, 7, RC.pink); d.r(7, 1, 3, 1, RC.pinkL);
      d.r(10, 3, 2, 5, RC.k5);
      // 금 트로피
      d.r(13, 1, 5, 3, RC.gold); d.r(13, 1, 5, 1, RC.goldL); d.p(12, 2, RC.gold); d.p(18, 2, RC.gold);
      d.r(15, 4, 1, 2, RC.goldD); d.r(14, 6, 3, 2, RC.goldD);
      // 작은 화분
      d.r(21, 5, 4, 3, RC.k5); d.r(20, 2, 2, 2, RC.grn); d.r(23, 1, 2, 3, RC.grn); d.r(22, 3, 1, 2, RC.grnD);
    },
  },
  sofa: {
    name: '네온 소파', layer: 'floor', w: 38, h: 16, flip: true,
    draw(d) {
      d.r(3, 0, 32, 8, RC.k2); d.r(3, 0, 32, 1, RC.k4);
      d.r(3, 7, 32, 1, '#3b2470');
      d.r(4, 8, 30, 4, RC.k3); d.r(4, 8, 30, 1, RC.k4); d.r(19, 8, 1, 4, RC.k2);
      d.r(0, 4, 4, 10, RC.k2); d.r(34, 4, 4, 10, RC.k2);
      d.r(0, 4, 4, 1, RC.k4); d.r(34, 4, 4, 1, RC.k4);
      d.r(1, 12, 36, 2, RC.k1);
      d.r(5, 4, 6, 4, RC.pink); d.r(5, 4, 6, 1, RC.pinkL);
      d.r(27, 4, 6, 4, RC.cyanD); d.r(27, 4, 6, 1, RC.cyan);
      d.r(2, 14, 34, 1, RC.purp); d.r(4, 15, 30, 1, RC.purpD);  // 소파 밑 네온 조명
    },
  },
  bed: {
    name: '침대', layer: 'floor', w: 44, h: 19, flip: true,
    draw(d) {
      d.r(0, 1, 6, 16, RC.k2); d.r(0, 1, 6, 1, RC.k4); d.r(5, 3, 1, 10, RC.cyan);
      d.r(6, 9, 38, 6, '#4b4766'); d.r(6, 9, 38, 1, RC.k5);
      d.r(7, 6, 9, 4, RC.grayL); d.r(7, 6, 9, 1, RC.white);
      d.r(16, 8, 28, 7, RC.purpD); d.r(16, 8, 28, 1, RC.purp);
      d.r(24, 10, 1, 4, '#3b1578'); d.r(34, 9, 1, 5, '#3b1578');
      d.r(0, 15, 44, 2, RC.k1);
      d.r(1, 17, 2, 2, RC.k1); d.r(41, 17, 2, 2, RC.k1);
      d.r(4, 17, 36, 1, RC.cyan); d.r(6, 18, 32, 1, RC.cyanD);  // 침대 밑 조명
    },
  },
  desk: {
    name: '책상 · 홀로 모니터', layer: 'floor', w: 32, h: 25, flip: true,
    draw(d, t) {
      d.r(8, 0, 18, 11, RC.k2);
      d.r(9, 1, 16, 8, '#031c26');
      for (let i = 0; i < 4; i += 1) {
        const len = 3 + Math.floor(roomHash(i, Math.floor(t * 3) + i) * 11);
        d.r(10, 2 + i * 2, len, 1, i % 2 ? RC.cyan : RC.grn);
      }
      if ((t * 2) % 1 < 0.5) d.p(10, 8, RC.white);  // 깜빡이는 글자 커서
      d.r(16, 11, 2, 2, RC.k3); d.r(13, 13, 8, 1, RC.k3);
      d.r(0, 14, 32, 2, RC.k4); d.r(0, 14, 32, 1, RC.k5); d.r(0, 16, 32, 1, RC.k3);
      d.r(1, 17, 30, 1, RC.pinkD);
      d.r(1, 17, 2, 8, RC.k2); d.r(29, 17, 2, 8, RC.k2);
      // 무지개로 빛나는 키보드
      const rgb = [RC.pink, RC.org, RC.yel, RC.grn, RC.cyan, RC.purp];
      d.r(2, 13, 10, 1, RC.k1);
      for (let i = 0; i < 10; i += 1) if (i % 2 === 0) d.p(2 + i, 13, rgb[(i + Math.floor(t * 6)) % rgb.length]);
      d.r(24, 11, 3, 3, RC.k5); d.p(27, 12, RC.k5); d.r(24, 11, 3, 1, RC.grayL);
    },
  },
  chair: {
    name: '게이밍 의자', layer: 'floor', w: 13, h: 19, flip: true,
    draw(d) {
      d.r(2, 0, 9, 10, RC.k2); d.r(2, 0, 9, 1, RC.k4);
      d.r(4, 1, 1, 8, RC.pink); d.r(8, 1, 1, 8, RC.pink);
      d.r(0, 8, 2, 1, RC.k4); d.r(11, 8, 2, 1, RC.k4);
      d.r(1, 10, 11, 3, RC.k3); d.r(1, 10, 11, 1, RC.k4);
      d.r(6, 13, 1, 4, RC.k4);
      d.r(2, 17, 9, 1, RC.k3);
      d.r(2, 18, 2, 1, RC.k0); d.r(5, 18, 3, 1, RC.k0); d.r(9, 18, 2, 1, RC.k0);
    },
  },
  arcade: {
    name: '아케이드 게임기', layer: 'floor', w: 16, h: 30, flip: true,
    draw(d, t) {
      d.r(1, 0, 14, 30, RC.k2);
      d.r(1, 0, 1, 30, RC.purpD); d.r(14, 0, 1, 30, RC.purpD);
      const on = neonOn(t, 4);
      d.r(2, 1, 12, 4, '#2a0f3a'); d.r(4, 2, 8, 1, on ? RC.pink : RC.pinkD); d.r(5, 3, 6, 1, on ? RC.pinkL : RC.pinkD);
      d.r(2, 6, 12, 10, RC.k0); d.r(3, 7, 10, 8, '#051018');
      // 화면 속 슈팅 게임
      const ex = 4 + Math.floor(((Math.sin(t * 1.3) + 1) / 2) * 5);
      d.p(ex, 8, RC.pink); d.p(ex + 2, 8, RC.pink); d.p(ex + 4, 8, RC.pink);
      const sx = 4 + Math.floor(((Math.sin(t * 2) + 1) / 2) * 6);
      d.r(sx, 13, 3, 1, RC.cyan); d.p(sx + 1, 12, RC.cyan);
      const by = 11 - Math.floor((t * 6) % 4);
      d.p(sx + 1, by, RC.yel);
      d.r(1, 16, 14, 4, RC.k3); d.r(1, 16, 14, 1, RC.k4);
      d.r(4, 15, 1, 2, RC.k5); d.p(4, 14, RC.pink);
      d.p(9, 17, RC.cyan); d.p(11, 17, RC.pink); d.p(10, 18, RC.yel);
      d.r(2, 20, 12, 9, RC.k1);
      d.r(6, 23, 4, 2, RC.k3); d.p(7, 23, RC.pink);
      d.r(0, 29, 16, 1, RC.k1);
    },
  },
  vending: {
    name: '네온 자판기', layer: 'floor', w: 18, h: 32, flip: true,
    draw(d, t) {
      d.r(0, 0, 18, 32, RC.k2); d.r(0, 0, 18, 1, RC.k4);
      const on = neonOn(t, 5);
      d.r(1, 1, 16, 4, '#1a0b2a'); d.r(3, 2, 12, 1, on ? RC.pink : RC.pinkD); d.r(4, 3, 10, 1, on ? RC.pinkL : RC.pinkD);
      d.r(1, 6, 12, 18, '#0d3640');
      const drinks = [RC.pink, RC.cyan, RC.yel, RC.grn, RC.purp, RC.org];
      for (let row = 0; row < 4; row += 1) {
        const y = 7 + row * 4;
        for (let col = 0; col < 4; col += 1) {
          const c = drinks[(row * 4 + col) % drinks.length];
          d.r(2 + col * 3, y, 2, 3, c); d.p(2 + col * 3, y, '#ffffff');
        }
        d.r(1, y + 3, 12, 1, '#155e6e');
      }
      d.r(14, 6, 3, 18, RC.k3);
      d.p(15, 8, RC.cyan); d.p(15, 10, RC.pink); d.p(15, 12, RC.yel);
      d.r(15, 16, 1, 2, RC.k0);
      d.r(2, 26, 10, 3, RC.k0); d.r(2, 26, 10, 1, RC.k3);
      d.r(0, 6, 1, 18, RC.cyanD);
    },
  },
  plant: {
    name: '사이버 화분', layer: 'floor', w: 12, h: 18, flip: true,
    draw(d, t) {
      d.r(1, 11, 10, 1, RC.k4); d.r(2, 12, 8, 6, RC.k3); d.r(2, 13, 8, 1, RC.cyan);
      d.r(5, 3, 2, 8, RC.grnD);
      d.r(1, 4, 4, 2, RC.grn); d.r(0, 5, 2, 1, RC.grn);
      d.r(7, 3, 4, 2, RC.grn); d.r(10, 2, 2, 1, RC.grn);
      d.r(2, 8, 3, 2, RC.grn); d.r(7, 7, 4, 2, RC.grn);
      d.r(4, 0, 3, 3, RC.grn);
      const glow = Math.sin(t * 2) > 0 ? RC.cyanL : RC.cyan;  // 잎 끝이 숨 쉬듯 반짝
      d.p(0, 5, glow); d.p(11, 2, glow); d.p(5, 0, glow); d.p(2, 8, glow); d.p(10, 7, glow);
    },
  },
  lavaLamp: {
    name: '라바 램프', layer: 'floor', w: 7, h: 16, flip: false,
    draw(d, t) {
      d.r(2, 0, 3, 2, RC.k4);
      d.r(1, 2, 5, 10, '#2a0f3f'); d.r(2, 2, 3, 1, '#3a1652');
      const b1 = 3 + Math.floor(((Math.sin(t * 0.8) + 1) / 2) * 7);
      const b2 = 3 + Math.floor(((Math.sin(t * 0.8 + 2.2) + 1) / 2) * 7);
      d.r(2, b1, 3, 2, RC.pink); d.r(3, b2, 2, 2, RC.pinkL);
      d.r(1, 11, 5, 1, RC.pinkD);
      d.r(1, 12, 5, 3, RC.k4); d.r(0, 15, 7, 1, RC.k3);
    },
  },
  speaker: {
    name: '우퍼 스피커', layer: 'floor', w: 9, h: 16, flip: false,
    draw(d, t) {
      const beat = Math.sin(t * 7) > 0.2;
      d.r(0, 0, 9, 16, RC.k1); d.r(0, 0, 9, 1, RC.k3);
      d.r(3, 2, 3, 3, RC.k3); d.p(4, 3, RC.k0);
      d.r(1, 7, 7, 7, RC.k3); d.r(2, 8, 5, 5, beat ? RC.cyan : RC.cyanD); d.r(3, 9, 3, 3, RC.k0); d.p(4, 10, RC.k3);
      d.p(4, 14, beat ? RC.pink : RC.pinkD);
    },
  },
  rug: {
    name: '네온 러그', layer: 'rug', w: 46, h: 8, flip: false,
    draw(d, t) {
      const widths = [24, 36, 42, 46, 46, 42, 36, 24];
      const ring = Math.floor(t) % 2 ? RC.pink : RC.pinkL;
      widths.forEach((w, y) => {
        const x0 = (46 - w) / 2;
        d.r(x0, y, w, 1, y === 0 || y === 7 ? RC.pinkD : '#24123d');
        d.p(x0, y, ring); d.p(x0 + w - 1, y, ring);
        if (y === 0 || y === 7) d.r(x0 + 2, y, w - 4, 1, RC.pink);
      });
      [[2, 22], [3, 30], [4, 30], [5, 22]].forEach(([y, w]) => {
        const x0 = (46 - w) / 2;
        if (y === 2 || y === 5) d.r(x0, y, w, 1, RC.cyanD);
        d.p(x0, y, RC.cyan); d.p(x0 + w - 1, y, RC.cyan);
      });
      d.r(21, 3, 4, 2, RC.purp);
    },
  },
  floorLamp: {
    name: '네온 스탠드', layer: 'floor', w: 7, h: 26, flip: false,
    draw(d, t) {
      const on = neonOn(t, 6);
      d.r(2, 0, 3, 9, RC.k1);
      d.r(3, 1, 1, 7, on ? RC.cyanL : RC.cyanD);
      if (on) { d.r(2, 1, 1, 7, RC.cyan); d.r(4, 1, 1, 7, RC.cyan); d.r(1, 2, 1, 5, RC.cyanD); d.r(5, 2, 1, 5, RC.cyanD); }
      d.r(3, 9, 1, 15, RC.k4);
      d.r(1, 24, 5, 2, RC.k3); d.r(1, 24, 5, 1, RC.k4);
    },
  },
  hologram: {
    name: '홀로그램 지구본', layer: 'floor', w: 14, h: 20, flip: false,
    draw(d, t) {
      const cx = 7;
      const cy = 6;
      for (let y = -5; y <= 5; y += 1) {
        for (let x = -5; x <= 5; x += 1) {
          const r = Math.hypot(x, y);
          if (r <= 5.3) d.p(cx + x, cy + y, r > 4.4 ? RC.cyan : 'rgba(34,211,238,0.22)');
        }
      }
      d.r(cx - 4, cy, 9, 1, 'rgba(181,245,255,0.7)');
      for (let k = 0; k < 3; k += 1) {
        const lx = Math.round(cx + 4 * Math.sin(t * 1.2 + (k * Math.PI) / 3));
        for (let y = -4; y <= 4; y += 1) if (Math.hypot(lx - cx, y) < 5) d.p(lx, cy + y, 'rgba(181,245,255,0.75)');
      }
      for (let y = 12; y < 15; y += 1) d.r(cx - (y - 11), y, (y - 11) * 2 + 1, 1, 'rgba(34,211,238,0.18)');
      d.r(4, 15, 6, 1, RC.k4); d.r(6, 15, 2, 1, RC.cyan);
      d.r(3, 16, 8, 3, RC.k3); d.r(3, 19, 8, 1, RC.k1);
    },
  },
};

/* ---------- 벽지 · 바닥 ---------- */
const ROOM_WALLS = [['panel', '솔루션 나인 패널'], ['grid', '네온 격자'], ['glass', '통유리 야경'], ['arena', '타이런트 링 (콜로세움)']];
const ROOM_FLOORS = [['gloss', '보랏빛 광택 바닥'], ['grid', '네온 그리드'], ['carpet', '보라 카펫'], ['sand', '타이런트 링 돌바닥'], ['metal', '철판']];

// 처음 방 (아무것도 안 고쳤을 때): 왼쪽은 솔루션 나인 야경 창문, 오른쪽은 네온 아래 라운지
const DEFAULT_ROOM = {
  v: ROOM_VERSION,
  wall: 'panel',
  floor: 'gloss',
  items: [
    { id: 'r-window', type: 'window', x: 37, y: 16, flip: false },
    { id: 'r-champ', type: 'neonChamp', x: 103, y: 14, flip: false },
    { id: 'r-axe', type: 'axeMount', x: 100, y: 28, flip: false },
    { id: 'r-crown', type: 'neonCrown', x: 113, y: 48, flip: false },
    { id: 'r-rug', type: 'rug', x: 100, y: 92, flip: false },
    { id: 'r-sofa', type: 'sofa', x: 104, y: 71, flip: false },
    { id: 'r-lamp-l', type: 'floorLamp', x: 96, y: 61, flip: false },
    { id: 'r-lamp-r', type: 'floorLamp', x: 143, y: 61, flip: false },
    { id: 'r-cape', type: 'capeStand', x: 152, y: 56, flip: true },
    { id: 'r-vending', type: 'vending', x: 40, y: 56, flip: false },
    { id: 'r-plant-l', type: 'plant', x: 60, y: 70, flip: false },
    { id: 'r-holo', type: 'hologram', x: 116, y: 78, flip: false },
    { id: 'r-car', type: 'hoverCar', x: 60, y: 89, flip: false },
    { id: 'r-arcade', type: 'arcade', x: 14, y: 73, flip: false },
    { id: 'r-plant-r', type: 'plant', x: 166, y: 83, flip: true },
  ],
};

// 바닥 한 줄(y)이 왼쪽 몇 칸부터 오른쪽 몇 칸까지인지 (원근 때문에 앞으로 올수록 넓어요)
function floorSpan(y) {
  const k = Math.round((BACK.x0 * (ROOM_H - 1 - y)) / (ROOM_H - 1 - BACK.y1));
  return [k, ROOM_W - 1 - k];
}

// 바닥 가로줄 (멀리는 촘촘, 가까이는 넓게)
const FLOOR_ROWS = [74, 76, 79, 83, 88, 94, 101, 109];

const hexCache = new Map();
function hexRGB(hex) {
  if (!hexCache.has(hex)) hexCache.set(hex, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  return hexCache.get(hex);
}
const shade = ([r, g, b], k) => [Math.round(r * k), Math.round(g * k), Math.round(b * k)];

// 콜로세움 관중 옷 색
const CROWD = ['#e8c9a0', '#c25050', '#5a74c8', '#e0e0e0', '#8a5a44', '#f2b24a'];

// "타이런트 링" 콜로세움 벽
//   위층: 모래돌 아치 (안쪽은 환한 빛 + 관중)
//   가운데: 관중석과 난간 · 아래: 모래돌 벽
function arenaWallColor(u, v) {
  if (v === 0) return hexRGB('#f0d7a4');                        // 맨 위 돌 테두리
  if (v <= 22) {
    // 아치 (안쪽 위는 환한 빛, 아래는 관중)
    const cell = u % 16;
    const tops = [3, 2, 1, 0, 0, 0, 0, 0, 1, 2, 3];
    if (cell >= 3 && cell <= 13 && v >= 7 + tops[cell - 3]) {
      if (v >= 15) return v % 2 && roomHash(u, v) < 0.65 ? hexRGB(CROWD[Math.floor(roomHash(v, u) * CROWD.length)]) : hexRGB('#6e5230');
      return hexRGB(v < 12 ? '#f3e0b8' : '#e6c992');
    }
    if (v % 5 === 4) return hexRGB('#a8875a');
    return hexRGB(cell < 2 || cell > 14 ? '#c9a46c' : '#dbb985');
  }
  if (v === 23) return hexRGB('#f0d7a4');
  if (v === 24) return hexRGB('#8a6a3f');
  if (v <= 31) {
    return v % 2 === 0 && roomHash(u + 7, v) < 0.65 ? hexRGB(CROWD[Math.floor(roomHash(u, v + 3) * CROWD.length)]) : hexRGB('#5a4330');
  }
  if (v <= 33) return hexRGB(v === 32 ? '#5a4330' : '#3a2a1e');
  const row = Math.floor((v - 34) / 6);
  const off = (row % 2) * 6;
  if ((v - 34) % 6 === 5 || (u + off) % 12 === 11) return hexRGB('#8a6a3f');
  return hexRGB(roomHash(Math.floor((u + off) / 12), row) > 0.6 ? '#c49d63' : '#cfa96f');
}

// 뒷벽 한 칸 색 (u, v: 뒷벽 안에서의 자리)
function wallColor(style, u, v) {
  if (style === 'grid') {
    if (u % 30 === 0 || v % 30 === 0) return hexRGB('#6d28d9');
    if (u % 10 === 0 || v % 10 === 0) return hexRGB('#2a1d66');
    return hexRGB('#0f0c2e');
  }
  if (style === 'arena') return arenaWallColor(u, v);
  if (style === 'glass') return hexRGB('#0a0c30');  // 야경은 움직이니까 그릴 때마다 위에 그려요
  // panel: 솔루션 나인 벽 — 남보라 패널, 위쪽 하얀 빛줄, 비스듬히 꺾인 면, 아래쪽 분홍 네온 띠
  if (v === 5) return hexRGB('#dfe6ff');
  if (v === 4 || v === 6) return hexRGB('#4a4fb0');
  if (v === 50) return hexRGB('#ff45c8');
  if (v === 49 || v === 51) return hexRGB('#5c1a63');
  if (u % 24 === 0) return hexRGB('#0b0a26');
  const facet = Math.floor(u / 24) % 2 ? (u + v) % 24 === 12 : (u - v + 480) % 24 === 12;
  if (v > 8 && v < 47 && facet) return hexRGB('#2c2675');
  return hexRGB(v < 27 ? '#1b1749' : '#16133e');
}

// 옆벽 한 칸 색 (sx: 바깥에서 몇 칸 안쪽인지 0~33)
function sideColor(style, sx, y) {
  const lines = [5, 12, 18, 24, 29, 33];
  const base = { grid: '#100c2e', glass: '#0e1136' }[style] || '#17143c';
  if (lines.includes(sx)) return hexRGB({ grid: '#2a1d66' }[style] || '#0a0920');
  return shade(hexRGB(base), 0.75 + sx / 140);
}

// 옆벽 한 칸(x, y)을 뒷벽 무늬의 자리(u, v)로 바꿔요.
// 옆벽은 비스듬히 멀어지는 벽이라, 앞(바깥)으로 올수록 무늬가 크고 넓게 보여요.
// 뒷벽 모서리에서 무늬가 끊기지 않고 이어지게 해요 (왼쪽은 u가 0에서 거꾸로, 오른쪽은 119에서 이어서).
function sideToWall(x, y) {
  const left = x < BACK.x0;
  const sx = left ? x : ROOM_W - 1 - x;                                    // 바깥에서 몇 칸 안쪽 (0~33)
  const top = (sx * BACK.y0) / BACK.x0;                                    // 그 세로줄의 천장 쪽 끝
  const bottom = ROOM_H - 1 - ((ROOM_H - 1 - BACK.y1) * sx) / BACK.x0;      // 그 세로줄의 바닥 쪽 끝
  const span = bottom - top;
  const wallH = BACK.y1 - BACK.y0 + 1;
  const depth = Math.round((1 - wallH / span) * 140);                      // 뒷벽 모서리에서 앞쪽으로 몇 칸
  const v = Math.min(wallH - 1, Math.max(0, Math.floor(((y - top) / span) * wallH)));
  const u = left ? 960 - depth : BACK.x1 - BACK.x0 + depth;
  return { u, v, sx };
}

// 옆벽 한 칸 색 (콜로세움은 뒷벽과 같은 무늬를 조금 어둡게, 나머지는 패널 줄무늬)
function sideWallColor(style, x, y) {
  if (style === 'arena') {
    const { u, v, sx } = sideToWall(x, y);
    return shade(arenaWallColor(u, v), 0.7 + (0.22 * sx) / (BACK.x0 - 1));
  }
  return sideColor(style, x < BACK.x0 ? x : ROOM_W - 1 - x, y);
}

// 바닥 한 칸 색
function floorColor(style, x, y) {
  const [L, R] = floorSpan(y);
  const s = (x - L) / Math.max(1, R - L);
  const band = FLOOR_ROWS.findIndex((r, i) => y >= r && y < (FLOOR_ROWS[i + 1] ?? 999));
  const onRow = FLOOR_ROWS.includes(y);
  // 앞으로 퍼지는 세로줄 (n칸으로 나눠요)
  const radial = (n) => x > L && Math.floor(s * n) !== Math.floor(((x - 1 - L) / Math.max(1, R - L)) * n);
  if (style === 'metal') {
    if (y >= 108) return hexRGB((x + y) % 8 < 4 ? '#facc15' : '#14141a');
    if ((x + y * 2) % 6 === 0 && y % 3 === 0) return hexRGB('#3a4150');
    return hexRGB(y % 2 ? '#262b36' : '#2a303c');
  }
  if (style === 'grid') {
    if (onRow && radial(14)) return hexRGB('#22d3ee');
    if (onRow) return hexRGB('#0e6f84');
    if (radial(14)) return hexRGB('#0b4f5e');
    return shade(hexRGB('#0a0920'), 1 + (y - FLOOR_TOP) / 60);
  }
  if (style === 'sand') {
    if (onRow || radial(8)) return hexRGB('#7d6038');
    if (roomHash(x, y * 5) < 0.05) return hexRGB('#9c7a48');  // 잔금
    const n = roomHash(Math.floor(s * 8) + band * 31, band);
    return hexRGB(n > 0.66 ? '#b48f58' : n > 0.33 ? '#bf9960' : '#c8a46c');
  }
  if (style === 'carpet') {
    const cl = L + Math.round((R - L) * 0.36);
    const cr = L + Math.round((R - L) * 0.64);
    if (x === cl || x === cr) return hexRGB('#e0b040');
    if (x > cl && x < cr) return hexRGB(roomHash(x, y * 3) < 0.08 ? '#3e2272' : '#4c2a8a');
  }
  // gloss (보라 카펫 바깥도): 보랏빛으로 반짝이는 매끈한 바닥
  if (onRow || radial(6)) return hexRGB('#120e38');
  if (y <= FLOOR_TOP + 1) return hexRGB('#4a1f6e');
  if (x % 29 < 3 && y < FLOOR_TOP + 12) return hexRGB('#33206e');   // 벽 네온이 바닥에 비친 빛
  if ((x + y * 3) % 41 === 0) return hexRGB('#30288a');
  return shade(hexRGB('#1e1856'), 0.8 + (y - FLOOR_TOP) / 110);
}

// 벽 · 바닥 · 천장을 한 번 그려 둬요 (벽지나 바닥을 바꿀 때만 다시 그려요)
function paintRoomBase(wall, floor) {
  const canvas = document.createElement('canvas');
  canvas.width = ROOM_W;
  canvas.height = ROOM_H;
  const g = canvas.getContext('2d');
  const img = g.createImageData(ROOM_W, ROOM_H);
  const put = (x, y, [r, gg, b]) => {
    const i = (y * ROOM_W + x) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
  };
  for (let y = 0; y < ROOM_H; y += 1) {
    for (let x = 0; x < ROOM_W; x += 1) {
      let c;
      const ceilEdge = Math.round((BACK.x0 * y) / BACK.y0);
      if (x >= BACK.x0 && x <= BACK.x1 && y >= BACK.y0 && y <= BACK.y1) {
        c = wallColor(wall, x - BACK.x0, y - BACK.y0);
      } else if (y < BACK.y0 && x >= ceilEdge && x <= ROOM_W - 1 - ceilEdge) {
        // 천장 (콜로세움은 지붕이 없어서 저녁 하늘)
        if (wall === 'arena') c = hexRGB(['#2a1f4a', '#3a2758', '#4e3064', '#66396c'][Math.min(3, Math.floor(y / 3))]);
        else c = y < 3 ? hexRGB('#07061a') : hexRGB('#0d0b2a');
      } else if (y > BACK.y1 && x >= floorSpan(y)[0] && x <= floorSpan(y)[1]) {
        c = floorColor(floor, x, y);
      } else {
        c = sideWallColor(wall, x, y);
      }
      put(x, y, c);
    }
  }
  g.putImageData(img, 0, 0);
  const d = roomPen(g);
  // 모서리 선: 천장 쪽은 남보라, 바닥 쪽은 네온 (걸레받이 조명 · 경기장 벽이면 금색)
  const base = wall === 'arena' ? RC.gold : RC.pink;
  const baseD = wall === 'arena' ? RC.goldD : RC.pinkD;
  const edgeTop = wall === 'arena' ? '#d9bd88' : '#3b3f9a';     // 천장과 벽이 만나는 선
  const edgeSide = wall === 'arena' ? '#a8875a' : '#26215e';    // 뒷벽 양쪽 모서리
  for (let y = 0; y < BACK.y0; y += 1) {
    const e = Math.round((BACK.x0 * y) / BACK.y0);
    d.p(e, y, edgeTop); d.p(ROOM_W - 1 - e, y, edgeTop);
  }
  for (let y = BACK.y1 + 1; y < ROOM_H; y += 1) {
    const [L, R] = floorSpan(y);
    d.p(L, y, base); d.p(R, y, base);
  }
  d.r(BACK.x0, BACK.y1, BACK.x1 - BACK.x0 + 1, 1, base);
  d.r(BACK.x0, BACK.y1 - 1, BACK.x1 - BACK.x0 + 1, 1, baseD);
  d.r(BACK.x0, BACK.y0, 1, BACK.y1 - BACK.y0, edgeSide);
  d.r(BACK.x1, BACK.y0, 1, BACK.y1 - BACK.y0, edgeSide);
  d.r(BACK.x0, BACK.y0, BACK.x1 - BACK.x0 + 1, 1, edgeTop);
  // 천장 빛줄 (하얀 빛 + 남보라 번짐, 양 끝은 분홍). 콜로세움은 하늘이라 없어요
  if (wall === 'arena') return canvas;
  const tube = ROOM_W / 2 - 28;
  d.r(tube - 2, 4, 60, 3, '#1e2266');
  d.r(tube, 5, 56, 1, '#f1f5ff');
  d.r(tube, 4, 56, 1, '#7c86e0'); d.r(tube, 6, 56, 1, '#7c86e0');
  d.r(tube - 2, 5, 2, 1, RC.pink); d.r(tube + 56, 5, 2, 1, RC.pink);
  return canvas;
}

/* ---------- 방 그리기 ---------- */
const room = {
  base: null, baseKey: '',
  small: null, sctx: null,   // 196×112 작은 캔버스 (여기에 1칸 = 1픽셀로 그려요)
  canvas: null, ctx: null,   // 화면에 보이는 캔버스 (작은 그림을 정수 배로 키워서)
  scale: 1,
  raf: 0, last: 0, visible: false,
  selected: null, drag: null,
  observers: false,
  photos: new Map(),         // 내 이미지: 사진 id → 불러온 그림
};

function roomState() {
  return state.miniroom;
}

/* ---------- 내 이미지 (주인장이 올린 그림을 소품처럼 놓아요) ----------
   저장 모양: { id, type: 'image', photo(사진 id), layer: 'wall'(벽에 걸기) | 'floor'(바닥에 두기),
               w · h(가로 · 세로 칸 수), r(그림의 가로÷세로), x, y, flip }
   도트 소품과 달리 화면 크기 그대로 또렷하게 그려요. 겹치는 순서는 도트 소품과 똑같이 지켜요. */
const ROOM_IMAGE_MIN = 6;          // 가장 작은 가로 칸 수
const ROOM_IMAGE_START = 40;       // 처음 놓을 때 가로 칸 수
const ROOM_IMAGE_MAX_COUNT = 20;   // 방 하나에 넣을 수 있는 이미지 수

// 소품 정보: 도트 소품은 ROOM_ITEMS 에서, 내 이미지는 저장된 크기로 만들어요
function itemDef(it) {
  if (it.type === 'image') return { name: '내 이미지', layer: it.layer, w: it.w, h: it.h, image: true };
  return ROOM_ITEMS[it.type];
}

// 내 이미지가 커질 수 있는 가장 큰 가로 칸 수 (벽에 걸면 뒷벽 안, 바닥에 두면 방 안)
function roomImageMaxW(it) {
  const maxW = it.layer === 'wall' ? BACK.x1 - BACK.x0 - 1 : 160;
  const maxH = it.layer === 'wall' ? BACK.y1 - BACK.y0 - 2 : 100;
  return Math.max(ROOM_IMAGE_MIN, Math.min(maxW, Math.floor(maxH * it.r)));
}

// 가로 칸 수를 바꾸면 세로는 그림 비율대로 따라와요
function setRoomImageSize(it, w) {
  it.w = Math.min(Math.max(Math.round(w), ROOM_IMAGE_MIN), roomImageMaxW(it));
  it.h = Math.max(2, Math.round(it.w / it.r));
  clampRoomItem(it);
}

// 사진 id → 불러온 그림 (한 번 불러오면 기억해 두고, 다 불러오면 방을 다시 그려요)
function roomPhoto(id) {
  let entry = room.photos.get(id);
  if (!entry) {
    entry = { img: new Image(), ready: false };
    room.photos.set(id, entry);
    entry.img.decoding = 'async';
    entry.img.addEventListener('load', () => {
      entry.ready = true;
      if (room.canvas) drawRoom(performance.now() / 1000);
    });
    Store.photoURL(id).then((url) => { entry.img.src = url; });
  }
  return entry.ready ? entry.img : null;
}

// 내 이미지를 화면 캔버스에 그려요 (작은 그림을 크게 키울 때는 도트가 뭉개지지 않게, 큰 그림을 줄일 때는 부드럽게)
function drawRoomImage(out, img, it) {
  const s = room.scale;
  const w = it.w * s;
  const h = it.h * s;
  out.save();
  out.imageSmoothingEnabled = w < img.naturalWidth;
  out.imageSmoothingQuality = 'high';
  if (it.flip) {
    out.translate((it.x + it.w) * s, it.y * s);
    out.scale(-1, 1);
  } else {
    out.translate(it.x * s, it.y * s);
  }
  out.drawImage(img, 0, 0, w, h);
  out.restore();
}

function roomItemsInOrder() {
  const items = roomState().items.filter((it) => itemDef(it));
  const layerOf = (it) => itemDef(it).layer;
  const rugs = items.filter((it) => layerOf(it) === 'rug');
  const walls = items.filter((it) => layerOf(it) === 'wall');
  // 바닥 소품은 아래쪽(앞)에 있을수록 나중에 그려서 앞에 보여요
  const floors = items.filter((it) => layerOf(it) === 'floor')
    .map((it, i) => ({ it, i }))
    .sort((a, b) => (a.it.y + itemDef(a.it).h) - (b.it.y + itemDef(b.it).h) || a.i - b.i)
    .map(({ it }) => it);
  return [...walls, ...rugs, ...floors];
}

function drawRoom(t) {
  const st = roomState();
  const key = `${st.wall}/${st.floor}`;
  if (room.baseKey !== key) {
    room.base = paintRoomBase(st.wall, st.floor);
    room.baseKey = key;
  }
  const g = room.sctx;
  g.clearRect(0, 0, ROOM_W, ROOM_H);
  g.drawImage(room.base, 0, 0);
  const d = roomPen(g);
  if (st.wall === 'glass') {
    drawSkyline(d, GLASS_SKY, BACK.x0 + 1, BACK.y0 + 1, t);
    // 통유리 창살
    for (let x = BACK.x0 + 31; x < BACK.x1; x += 31) d.r(x, BACK.y0 + 1, 1, BACK.y1 - BACK.y0 - 1, RC.k3);
    d.r(BACK.x0 + 1, BACK.y1 - 2, BACK.x1 - BACK.x0 - 1, 1, RC.k3);
    d.r(BACK.x0, BACK.y1, BACK.x1 - BACK.x0 + 1, 1, RC.pink);
  }

  // 작은 캔버스에 지금까지 그린 것을 화면 캔버스로 정수 배 키워서 옮기고, 작은 캔버스는 비워요.
  // (내 이미지를 만나면 먼저 옮겨 두고 그 위에 이미지를 또렷하게 그려요 → 겹치는 순서가 그대로예요)
  const out = room.ctx;
  out.clearRect(0, 0, room.canvas.width, room.canvas.height);
  const flush = () => {
    out.imageSmoothingEnabled = false;
    out.drawImage(room.small, 0, 0, room.canvas.width, room.canvas.height);
    g.clearRect(0, 0, ROOM_W, ROOM_H);
  };

  roomItemsInOrder().forEach((it) => {
    const def = itemDef(it);
    if (def.image) {
      const img = roomPhoto(it.photo);
      if (!img) return;  // 아직 불러오는 중이면 다 불러온 뒤에 그려요
      flush();
      drawRoomImage(out, img, it);
      return;
    }
    g.save();
    if (it.flip && def.flip !== false) {
      g.translate(it.x + def.w, it.y);
      g.scale(-1, 1);
    } else {
      g.translate(it.x, it.y);
    }
    def.draw(d, t, it);
    g.restore();
  });

  // 꾸미기 모드에서 고른 소품: 반짝이는 점선 네모
  const sel = room.selected && st.items.find((it) => it.id === room.selected);
  if (sel && editing) {
    const def = itemDef(sel);
    const x0 = sel.x - 1;
    const y0 = sel.y - 1;
    const w = def.w + 2;
    const h = def.h + 2;
    const phase = Math.floor(t * 6) % 2;
    for (let i = 0; i < w; i += 1) {
      const c = (i + phase) % 2 ? RC.yel : RC.k0;
      d.p(x0 + i, y0, c); d.p(x0 + i, y0 + h - 1, c);
    }
    for (let i = 0; i < h; i += 1) {
      const c = (i + phase) % 2 ? RC.yel : RC.k0;
      d.p(x0, y0 + i, c); d.p(x0 + w - 1, y0 + i, c);
    }
  }

  // 남은 것(마지막 이미지 뒤의 소품 · 고른 소품 네모)을 화면 캔버스로
  flush();
}

// 화면 크기에 맞춰 한 칸을 몇 픽셀로 키울지 정해요 (늘 정수 배 → 도트가 또렷해요)
function sizeRoom() {
  const box = $('miniroom');
  if (!box || !room.canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const avail = Math.max(ROOM_W, Math.floor(box.clientWidth * dpr));
  room.scale = Math.max(1, Math.floor(avail / ROOM_W));
  room.canvas.width = ROOM_W * room.scale;
  room.canvas.height = ROOM_H * room.scale;
  room.canvas.style.width = `${room.canvas.width / dpr}px`;
  room.canvas.style.height = `${room.canvas.height / dpr}px`;
}

const roomReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function roomFrame(now) {
  room.raf = 0;
  if (!room.visible || document.hidden) return;
  room.raf = requestAnimationFrame(roomFrame);
  if (now - room.last < 110) return;  // 1초에 9번쯤: 옛날 게임처럼 뚝뚝 움직여요
  room.last = now;
  drawRoom(now / 1000);
}

function wakeRoom() {
  if (!room.canvas) return;
  if (roomReducedMotion()) {
    drawRoom(performance.now() / 1000);
    return;
  }
  if (room.visible && !room.raf && !document.hidden) room.raf = requestAnimationFrame(roomFrame);
}

// 화면 위치 → 방 안의 칸
function roomPoint(event) {
  const rect = room.canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * ROOM_W,
    y: ((event.clientY - rect.top) / rect.height) * ROOM_H,
  };
}

// 그 자리에서 맨 앞에 보이는 소품
function roomItemAt(p) {
  const order = roomItemsInOrder();
  for (let i = order.length - 1; i >= 0; i -= 1) {
    const it = order[i];
    const def = itemDef(it);
    if (p.x >= it.x && p.x < it.x + def.w && p.y >= it.y && p.y < it.y + def.h) return it;
  }
  return null;
}

// 소품이 방 밖으로 나가지 않게 (벽 소품은 뒷벽 안, 바닥 소품은 바닥 위)
function clampRoomItem(it) {
  const def = itemDef(it);
  if (def.layer === 'wall') {
    it.x = Math.min(Math.max(it.x, BACK.x0 + 1), Math.max(BACK.x0 + 1, BACK.x1 - def.w));
    it.y = Math.min(Math.max(it.y, BACK.y0 + 1), Math.max(BACK.y0 + 1, BACK.y1 - 1 - def.h));
    return;
  }
  const minBottom = def.layer === 'rug' ? FLOOR_TOP + 4 : FLOOR_TOP + 2;
  let bottom = Math.min(Math.max(it.y + def.h - 1, minBottom), ROOM_H - 1);
  it.y = bottom - def.h + 1;
  const [L, R] = floorSpan(bottom);
  const half = Math.floor(def.w / 2);
  const cx = Math.min(Math.max(it.x + half, L + 2), R - 2);
  it.x = Math.min(Math.max(cx - half, 0), ROOM_W - def.w);
  bottom = it.y + def.h - 1;
}

function normalizeMiniroom() {
  // 예전 판의 방(미니미 · 로봇 강아지가 있던 블랙톤 방)은 새 "솔루션 나인 · 더 타이런트" 방으로 바꿔요
  if (!state.miniroom || state.miniroom.v !== ROOM_VERSION) state.miniroom = structuredClone(DEFAULT_ROOM);
  const st = state.miniroom;
  st.v = ROOM_VERSION;
  if (!ROOM_WALLS.some(([v]) => v === st.wall)) st.wall = DEFAULT_ROOM.wall;
  if (!ROOM_FLOORS.some(([v]) => v === st.floor)) st.floor = DEFAULT_ROOM.floor;
  st.items = (Array.isArray(st.items) ? st.items : structuredClone(DEFAULT_ROOM.items))
    .filter((it) => it && typeof it === 'object'
      && (ROOM_ITEMS[it.type] || (it.type === 'image' && typeof it.photo === 'string' && it.photo)))
    .map((it) => {
      const item = {
        id: typeof it.id === 'string' && it.id ? it.id : uid(),
        type: it.type,
        x: Number.isFinite(it.x) ? Math.round(it.x) : 80,
        y: Number.isFinite(it.y) ? Math.round(it.y) : 80,
        flip: it.flip === true,
      };
      if (it.type === 'image') {
        item.photo = it.photo;
        item.layer = it.layer === 'wall' ? 'wall' : 'floor';
        item.r = Number.isFinite(it.r) && it.r > 0 ? Math.min(Math.max(it.r, 0.1), 10) : 1;
        setRoomImageSize(item, Number.isFinite(it.w) ? it.w : ROOM_IMAGE_START);  // 세로 칸 수 · 자리도 여기서 맞춰요
        return item;
      }
      clampRoomItem(item);
      return item;
    })
    .slice(0, 60);
}

function roomLabel() {
  const names = roomState().items.map((it) => itemDef(it)?.name).filter(Boolean);
  return names.length ? `미니룸: ${names.join(', ')}` : '미니룸 (아직 비어 있어요)';
}

function setupRoom() {
  if (room.observers) return;
  room.observers = true;
  room.canvas = $('miniroom-canvas');
  room.ctx = room.canvas.getContext('2d');
  room.small = document.createElement('canvas');
  room.small.width = ROOM_W;
  room.small.height = ROOM_H;
  room.sctx = room.small.getContext('2d');

  // 화면에 보일 때만 움직여요 (다른 페이지에 있거나 스크롤로 안 보이면 쉬어요)
  new IntersectionObserver(([entry]) => {
    room.visible = entry.isIntersecting;
    wakeRoom();
  }).observe(room.canvas);
  new ResizeObserver(() => {
    sizeRoom();
    drawRoom(performance.now() / 1000);
  }).observe($('miniroom'));
  document.addEventListener('visibilitychange', wakeRoom);

  // 손님: 소품에 마우스를 올리면 이름이 떠요
  room.canvas.addEventListener('pointermove', (event) => {
    if (room.drag) return;
    const it = roomItemAt(roomPoint(event));
    room.canvas.title = it ? itemDef(it).name : '';
    room.canvas.classList.toggle('is-over-item', Boolean(it) && editing);
  });

  // 꾸미기 모드: 눌러서 고르고, 끌어서 옮겨요
  room.canvas.addEventListener('pointerdown', (event) => {
    if (!editing) return;
    const p = roomPoint(event);
    const it = roomItemAt(p);
    room.selected = it ? it.id : null;
    if (it) {
      room.drag = { id: it.id, dx: p.x - it.x, dy: p.y - it.y, moved: false };
      room.canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
    }
    renderRoomTools();
    drawRoom(performance.now() / 1000);
  });
  room.canvas.addEventListener('pointermove', (event) => {
    if (!room.drag) return;
    const it = roomState().items.find((x) => x.id === room.drag.id);
    if (!it) return;
    const p = roomPoint(event);
    const nx = Math.round(p.x - room.drag.dx);
    const ny = Math.round(p.y - room.drag.dy);
    if (nx === it.x && ny === it.y) return;
    it.x = nx;
    it.y = ny;
    clampRoomItem(it);
    room.drag.moved = true;
    drawRoom(performance.now() / 1000);
  });
  const endDrag = () => {
    if (room.drag?.moved) saveLater('miniroom');
    room.drag = null;
  };
  room.canvas.addEventListener('pointerup', endDrag);
  room.canvas.addEventListener('pointercancel', endDrag);

  // 고른 소품을 키보드로: 화살표 = 한 칸 (Shift 누르면 네 칸), Delete = 빼기,
  // 내 이미지는 + / - 로 크기도 바꿔요
  room.canvas.addEventListener('keydown', (event) => {
    if (!editing || !room.selected) return;
    const it = roomState().items.find((x) => x.id === room.selected);
    if (!it) return;
    const step = event.shiftKey ? 4 : 1;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    const grow = { '+': 2, '=': 2, '-': -2, _: -2 }[event.key];
    if (it.type === 'image' && grow) {
      event.preventDefault();
      setRoomImageSize(it, it.w + grow);
      saveLater('miniroom');
      renderRoomTools();
      drawRoom(performance.now() / 1000);
    } else if (move) {
      event.preventDefault();
      it.x += move[0];
      it.y += move[1];
      clampRoomItem(it);
      saveLater('miniroom');
      drawRoom(performance.now() / 1000);
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      removeRoomItem(it.id);
    }
  });
}

function removeRoomItem(id) {
  const st = roomState();
  const gone = st.items.find((x) => x.id === id);
  st.items = st.items.filter((x) => x.id !== id);
  if (room.selected === id) room.selected = null;
  // 내 이미지는 방에서 빼면 사진 창고에서도 지워요 (저장이 된 뒤에만)
  saveNow('miniroom').then((ok) => {
    if (ok && gone?.type === 'image') forgetRoomPhotos([gone.photo]);
  });
  renderRoomTools();
  drawRoom(performance.now() / 1000);
  room.canvas.setAttribute('aria-label', roomLabel());
}

// 방에서 빠진 내 이미지들을 사진 창고에서 지워요 (다른 자리에 같은 사진이 남아 있으면 그대로)
function forgetRoomPhotos(ids) {
  const still = new Set(roomState().items.filter((x) => x.type === 'image').map((x) => x.photo));
  ids.filter((pid) => pid && !still.has(pid)).forEach((pid) => {
    room.photos.delete(pid);
    Store.removePhoto(pid);
  });
}

// 이미지 올리기: 사진을 줄여서 올리고, 방 가운데(바닥)에 놓아요
async function addRoomImage(file, status) {
  const st = roomState();
  if (st.items.filter((x) => x.type === 'image').length >= ROOM_IMAGE_MAX_COUNT) {
    status.textContent = `이미지는 ${ROOM_IMAGE_MAX_COUNT}개까지 넣을 수 있어요.`;
    return;
  }
  status.textContent = '이미지 올리는 중…';
  let photo;
  try {
    photo = await uploadSmall(file, 800, true);  // 투명한 부분(PNG)은 그대로, 큰 사진은 800px로 줄여요
  } catch (error) {
    status.textContent = error.message;
    return;
  }
  // 그림을 불러와서 가로÷세로 비율을 알아내요
  const img = new Image();
  img.src = await Store.photoURL(photo);
  try {
    await img.decode();
  } catch {
    Store.removePhoto(photo);
    status.textContent = '그림을 읽지 못했어요. 다른 그림으로 해 주세요.';
    return;
  }
  room.photos.set(photo, { img, ready: true });
  const item = {
    id: uid(), type: 'image', photo, layer: 'floor',
    r: Math.min(Math.max(img.naturalWidth / img.naturalHeight, 0.1), 10),
    x: 0, y: 0, w: ROOM_IMAGE_START, h: 0, flip: false,
  };
  setRoomImageSize(item, ROOM_IMAGE_START);
  item.x = Math.round((ROOM_W - item.w) / 2);
  item.y = 100 - item.h;
  clampRoomItem(item);
  st.items.push(item);
  room.selected = item.id;
  if (!(await saveNow('miniroom'))) {
    st.items = st.items.filter((x) => x.id !== item.id);
    room.selected = null;
    Store.removePhoto(photo);
    renderRoomTools();
    drawRoom(performance.now() / 1000);
    $('miniroom-edit').querySelector('.room-image-status')?.replaceChildren('저장하지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.');
    return;
  }
  renderRoomTools();
  drawRoom(performance.now() / 1000);
  room.canvas.setAttribute('aria-label', roomLabel());
}

// 고른 내 이미지 고치기: 놓는 곳(바닥 · 벽) + 크기 막대
function roomImageTools(sel) {
  const wrap = el('div', 'room-image-tools');

  const layers = el('div', 'bg-fits');
  layers.setAttribute('role', 'group');
  layers.setAttribute('aria-label', '놓는 곳');
  [['floor', '바닥에 두기'], ['wall', '벽에 걸기']].forEach(([value, name]) => {
    const b = button(name, 'mini-btn clicker-chip', () => {
      if (sel.layer === value) return;
      sel.layer = value;
      sel.x = Math.round((ROOM_W - sel.w) / 2);
      sel.y = value === 'wall' ? Math.round((BACK.y0 + BACK.y1 - sel.h) / 2) : 100 - sel.h;
      setRoomImageSize(sel, sel.w);  // 벽은 바닥보다 작아서, 크기도 벽 안에 맞춰요
      saveNow('miniroom');
      renderRoomTools();
      drawRoom(performance.now() / 1000);
    });
    b.setAttribute('aria-pressed', String(sel.layer === value));
    layers.append(b);
  });

  // 크기: 막대를 끌거나 [−] [+] (가로 크기를 바꾸면 세로는 그림 비율대로 따라와요)
  const size = el('div', 'room-size');
  const range = el('input', 'room-size-range');
  range.type = 'range';
  range.min = String(ROOM_IMAGE_MIN);
  range.max = String(roomImageMaxW(sel));
  range.step = '1';
  range.value = String(sel.w);
  range.setAttribute('aria-label', '이미지 크기');
  const value = el('span', 'room-size-value');
  const show = () => { value.textContent = `${Math.round((sel.w / ROOM_W) * 100)}%`; };
  const apply = (w) => {
    setRoomImageSize(sel, w);
    range.value = String(sel.w);
    show();
    saveLater('miniroom');
    drawRoom(performance.now() / 1000);
  };
  range.addEventListener('input', () => apply(Number(range.value)));
  const smaller = button('−', 'mini-btn', () => apply(sel.w - 2));
  const bigger = button('+', 'mini-btn', () => apply(sel.w + 2));
  smaller.setAttribute('aria-label', '작게');
  bigger.setAttribute('aria-label', '크게');
  size.append(smaller, range, bigger, value);
  show();

  wrap.append(el('p', 'intro-row-title', '놓는 곳'), layers, el('p', 'intro-row-title', '크기'), size);
  return wrap;
}

// 소품 견본 그림 (꾸미기 칸의 단추에 넣어요)
function roomItemPreview(type) {
  const def = ROOM_ITEMS[type];
  const c = document.createElement('canvas');
  c.width = def.w;
  c.height = def.h;
  c.className = 'room-pick-img';
  const g = c.getContext('2d');
  g.fillStyle = RC.k1;
  g.fillRect(0, 0, def.w, def.h);
  def.draw(roomPen(g), 1.3, { id: type });
  // 너무 큰 건 작게 보여요 (높이 최대 36px)
  const zoom = Math.max(1, Math.min(2, Math.floor(36 / def.h)));
  c.style.width = `${def.w * zoom}px`;
  c.style.height = `${def.h * zoom}px`;
  return c;
}

// 꾸미기 모드: 방 아래 꾸미는 칸 (벽지 · 바닥 · 소품 넣기 · 고른 소품 고치기)
function renderRoomTools() {
  const box = $('miniroom-edit');
  if (!editing) {
    box.replaceChildren();
    room.selected = null;
    return;
  }
  const st = roomState();
  const chips = (title, options, key) => {
    const info = el('div', 'my-banner-info');
    const group = el('div', 'bg-fits');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title);
    options.forEach(([value, name]) => {
      const b = button(name, 'mini-btn clicker-chip', () => {
        if (st[key] === value) return;
        st[key] = value;
        saveNow('miniroom');
        renderRoomTools();
        drawRoom(performance.now() / 1000);
      });
      b.setAttribute('aria-pressed', String(st[key] === value));
      group.append(b);
    });
    info.append(el('p', 'intro-row-title', title), group);
    return info;
  };

  // 고른 소품 고치기
  const selBox = el('div', 'my-banner-info room-selected');
  const sel = room.selected && st.items.find((it) => it.id === room.selected);
  if (sel) {
    const def = itemDef(sel);
    const tools = el('div', 'item-tools');
    const flip = button('좌우 뒤집기', 'mini-btn', () => {
      sel.flip = !sel.flip;
      saveNow('miniroom');
      drawRoom(performance.now() / 1000);
    });
    flip.disabled = def.flip === false;
    if (def.flip === false) flip.title = '글자가 있어서 뒤집지 않아요';
    const order = (dir) => button(dir > 0 ? '앞으로' : '뒤로', 'mini-btn', () => {
      const i = st.items.indexOf(sel);
      if (moveItem(st.items, i, dir)) { saveNow('miniroom'); drawRoom(performance.now() / 1000); }
    });
    tools.append(flip, order(1), order(-1), button('방에서 빼기', 'mini-btn danger', () => removeRoomItem(sel.id)));
    selBox.append(el('p', 'intro-row-title', `고른 소품: ${def.name}`), tools);
    if (sel.type === 'image') selBox.append(roomImageTools(sel));
  } else {
    selBox.append(el('p', 'intro-row-title', '고른 소품: 없음'),
      el('p', 'banner-tip', '방 안의 소품을 누르면 골라져요. 누른 채로 끌면 옮겨지고, 고른 뒤 키보드 화살표로 한 칸씩 움직일 수도 있어요.'));
  }

  // 소품 넣기
  const pickBox = el('div', 'my-banner-info');
  const picks = el('div', 'room-picks');
  Object.entries(ROOM_ITEMS).forEach(([type, def]) => {
    const b = button('', 'room-pick', () => {
      const item = { id: uid(), type, x: 0, y: 0, flip: false };
      if (def.layer === 'wall') {
        item.x = Math.round((BACK.x0 + BACK.x1 - def.w) / 2);
        item.y = Math.round((BACK.y0 + BACK.y1 - def.h) / 2);
      } else {
        item.x = Math.round((ROOM_W - def.w) / 2);
        item.y = 96 - def.h;
      }
      clampRoomItem(item);
      st.items.push(item);
      room.selected = item.id;
      saveNow('miniroom');
      renderRoomTools();
      drawRoom(performance.now() / 1000);
      room.canvas.setAttribute('aria-label', roomLabel());
    });
    b.title = `${def.name} 넣기`;
    b.append(roomItemPreview(type), el('span', 'room-pick-name', def.name));
    picks.append(b);
  });
  pickBox.append(el('p', 'intro-row-title', '소품 넣기 (누르면 방 가운데에 놓여요)'), picks);

  // 내 이미지 넣기
  const imageBox = el('div', 'my-banner-info');
  const fileInput = el('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.hidden = true;
  const status = el('p', 'banner-status room-image-status');
  status.setAttribute('aria-live', 'polite');
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (file) addRoomImage(file, status);
  });
  const imageTools = el('div', 'item-tools my-banner-edit');
  imageTools.append(button('이미지 올리기', 'mini-btn', () => fileInput.click()));
  imageBox.append(
    el('p', 'intro-row-title', '이미지 넣기'),
    imageTools,
    status,
    fileInput,
    el('p', 'banner-tip', '올린 이미지는 방 가운데 바닥에 놓여요. 누르면 골라지고, 끌어서 옮기고, 아래 [크기] 막대로 크기를 바꿔요. 배경이 투명한 PNG는 투명한 그대로 놓여요.'),
  );

  const resetBox = el('div', 'item-tools');
  resetBox.append(confirmButton('처음 방으로 되돌리기', 'mini-btn danger', '정말 되돌릴까요?', () => {
    const photos = st.items.filter((x) => x.type === 'image').map((x) => x.photo);
    state.miniroom = structuredClone(DEFAULT_ROOM);
    room.selected = null;
    saveNow('miniroom').then((ok) => { if (ok) forgetRoomPhotos(photos); });
    renderRoomTools();
    drawRoom(performance.now() / 1000);
    room.canvas.setAttribute('aria-label', roomLabel());
  }));

  box.replaceChildren(
    chips('벽지', ROOM_WALLS, 'wall'),
    chips('바닥', ROOM_FLOORS, 'floor'),
    selBox,
    imageBox,
    pickBox,
    el('p', 'banner-tip', '바닥 소품은 아래쪽(앞)에 둘수록 앞에 보여요. 벽 소품은 [앞으로]·[뒤로]로 겹치는 순서를 바꿔요.'),
    resetBox,
  );
}

// script.js의 renderAll에서 불러요
function renderMiniroom() {
  setupRoom();
  room.canvas.tabIndex = editing ? 0 : -1;
  room.canvas.classList.toggle('is-editing', editing);
  room.canvas.setAttribute('aria-label', roomLabel());
  sizeRoom();
  drawRoom(performance.now() / 1000);
  renderRoomTools();
  wakeRoom();
}
