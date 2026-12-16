/* =========================================================
   miniroom.js — 홈 화면의 "미니룸"
   SF 네온사인 · 마천루 야경 · 블랙톤 방을 전부 도트(픽셀)로 그려요.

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

// 방에서 쓰는 색 (블랙톤 + 네온)
const RC = {
  k0: '#07060d', k1: '#110f1b', k2: '#1b1828', k3: '#29253b', k4: '#3a3552', k5: '#545073',
  pink: '#ff3ea5', pinkL: '#ff9ad5', pinkD: '#7a1d52',
  cyan: '#22d3ee', cyanL: '#b5f5ff', cyanD: '#0b5566',
  purp: '#a855f7', purpL: '#dcc2ff', purpD: '#4c1d95',
  yel: '#fde047', grn: '#4ade80', grnD: '#166534', red: '#f43f5e', org: '#fb923c',
  white: '#f1f5f9', gray: '#94a3b8', grayL: '#cbd5e1',
  skin: '#ffe1cc', cheek: '#ff9ec4',
};

// 늘 같은 "무작위" 수 (0 이상 1 미만). 같은 값을 넣으면 늘 같은 수가 나와서 그림이 매번 똑같아요
function roomHash(a, b = 0) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ---------- 3×5 도트 글자 (네온사인 · 시계) ---------- */
const ROOM_FONT = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
  ':': ['.', '#', '.', '#', '.'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'], C: ['###', '#..', '#..', '#..', '###'],
  E: ['###', '#..', '##.', '#..', '###'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['###', '#.#', '#.#', '#.#', '###'], P: ['##.', '#.#', '##.', '#..', '#..'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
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

/* ---------- 마천루 야경 (창문 · 통유리 벽지가 같이 써요) ---------- */
function makeSkyline(w, h, seed) {
  const buildings = [];
  const lights = [];
  // 뒤쪽 빌딩 (조금 밝은 남색) → 앞쪽 빌딩 (더 어두운 색)
  [[0.35, 0.8, '#161b3a', 4, 9], [0.2, 0.55, '#0b0e22', 5, 11]].forEach(([minH, maxH, color, minW, maxW], layer) => {
    let x = -2 - Math.floor(roomHash(seed, layer) * 4);
    let n = 0;
    while (x < w) {
      const bw = minW + Math.floor(roomHash(seed + layer * 97, n) * (maxW - minW));
      const bh = Math.round(h * (minH + roomHash(seed + layer * 31, n + 50) * (maxH - minH)));
      buildings.push({ x, w: bw, h: bh, color, layer });
      // 창문 불빛: 2칸마다 한 줄, 3칸마다 한 칸
      for (let ly = h - bh + 2; ly < h - 1; ly += 3) {
        for (let lx = x + 1; lx < x + bw - 1; lx += 2) {
          const r = roomHash(lx * 13 + seed, ly * 7 + layer);
          if (r < 0.32) {
            const pick = roomHash(lx, ly + seed);
            lights.push({
              x: lx, y: ly, phase: r * 40,
              color: pick < 0.55 ? '#fde68a' : pick < 0.75 ? RC.cyanL : pick < 0.9 ? RC.pinkL : '#ffffff',
            });
          }
        }
      }
      x += bw + (layer ? 1 : 0);
      n += 1;
    }
  });
  const tallest = buildings.filter((b) => b.layer === 0).sort((a, b) => b.h - a.h)[0];
  const signs = buildings.filter((b) => b.layer === 1 && b.w >= 6).slice(0, 2);
  return { w, h, buildings, lights, tallest, signs, seed };
}

const SKY_BANDS = ['#05061a', '#0a0b26', '#120f33', '#1d1240', '#2d1550', '#45195e', '#6b2a7a'];

function drawSkyline(d, sky, ox, oy, t) {
  const { w, h } = sky;
  // 하늘: 위는 깜깜, 아래로 갈수록 보랏빛 (도시 불빛)
  for (let y = 0; y < h; y += 1) {
    const band = Math.min(SKY_BANDS.length - 1, Math.floor((y / h) ** 1.4 * SKY_BANDS.length));
    d.r(ox, oy + y, w, 1, SKY_BANDS[band]);
  }
  // 별 반짝
  for (let i = 0; i < Math.floor(w / 6); i += 1) {
    const sx = Math.floor(roomHash(sky.seed, i) * w);
    const sy = Math.floor(roomHash(i, sky.seed) * h * 0.4);
    if (roomHash(i, Math.floor(t * 1.5 + i)) > 0.25) d.p(ox + sx, oy + sy, roomHash(i, 3) > 0.5 ? '#ffffff' : RC.purpL);
  }
  // 달
  const mx = ox + w - 9;
  const my = oy + 3;
  d.r(mx + 1, my, 3, 1, '#fef3c7'); d.r(mx, my + 1, 2, 3, '#fef3c7'); d.r(mx + 1, my + 4, 3, 1, '#fef3c7');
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
  car(7, 0, 0.22, 1, RC.k5, RC.cyanL, RC.red);
  car(11, 4, 0.38, -1, RC.k4, '#fde68a', RC.pink);
  // 빌딩
  sky.buildings.forEach((b) => {
    const x0 = Math.max(0, b.x);
    const x1 = Math.min(w, b.x + b.w);
    if (x1 > x0) d.r(ox + x0, oy + h - b.h, x1 - x0, b.h, b.color);
  });
  // 창문 불빛 (가끔 켜졌다 꺼졌다)
  sky.lights.forEach((l, i) => {
    if (l.x < 0 || l.x >= w) return;
    if (roomHash(i, Math.floor(t / 2.5 + l.phase)) < 0.12) return;
    d.p(ox + l.x, oy + l.y, l.color);
  });
  // 제일 높은 빌딩 꼭대기 빨간 불 (깜빡깜빡)
  const tb = sky.tallest;
  if (tb) {
    const ax = ox + Math.min(w - 1, Math.max(0, tb.x + Math.floor(tb.w / 2)));
    d.r(ax, oy + h - tb.h - 3, 1, 3, RC.k4);
    if ((t * 1.2) % 1 < 0.5) d.p(ax, oy + h - tb.h - 4, RC.red);
  }
  // 빌딩에 붙은 네온 간판
  sky.signs.forEach((b, i) => {
    const sx = ox + Math.min(w - 2, Math.max(0, b.x + 1));
    const sy = oy + h - b.h + 2;
    const on = neonOn(t, 50 + i);
    if (i === 0) d.r(sx, sy, 1, Math.min(5, b.h - 3), on ? RC.pink : RC.pinkD);
    else d.r(sx, sy, Math.min(3, b.w - 2), 2, on ? RC.cyan : RC.cyanD);
  });
}

const WINDOW_SKY = makeSkyline(52, 29, 7);
const GLASS_SKY = makeSkyline(BACK.x1 - BACK.x0 + 1, BACK.y1 - BACK.y0 + 1, 19);

/* ---------- 소품 ----------
   layer: wall(뒷벽에 걸기) · floor(바닥에 두기) · rug(바닥에 깔기, 늘 맨 아래)
   flip: false 이면 좌우로 안 뒤집혀요 (글자가 있는 것) */
const ROOM_ITEMS = {
  window: {
    name: '큰 창문 (마천루 야경)', layer: 'wall', w: 56, h: 34, flip: false,
    draw(d, t) {
      d.r(0, 0, 56, 34, RC.k3);
      d.r(1, 1, 54, 31, RC.k1);
      drawSkyline(d, WINDOW_SKY, 2, 2, t);
      d.r(27, 2, 2, 29, RC.k3);         // 가운데 창살
      d.r(1, 1, 54, 1, RC.k4);          // 위 창틀
      d.r(0, 32, 56, 2, RC.k4);         // 창턱
      d.r(0, 33, 56, 1, RC.k3);
      // 유리에 비친 빛 (사선)
      for (let i = 0; i < 5; i += 1) d.p(5 + i, 7 - i, 'rgba(255,255,255,0.14)');
      for (let i = 0; i < 3; i += 1) d.p(33 + i, 6 - i, 'rgba(255,255,255,0.12)');
    },
  },
  neonLove: {
    name: '네온사인 LOVE', layer: 'wall', w: 21, h: 11, flip: false,
    draw(d, t) {
      d.r(0, 0, 21, 11, RC.k1);
      d.r(0, 0, 21, 1, RC.k3); d.r(0, 10, 21, 1, RC.k3); d.r(0, 0, 1, 11, RC.k3); d.r(20, 0, 1, 11, RC.k3);
      neonText(d, 'LOVE', 3, 3, RC.pinkL, RC.pinkD, neonOn(t, 1));
    },
  },
  neonChamp: {
    name: '네온사인 CHAMPION', layer: 'wall', w: 40, h: 11, flip: false,
    draw(d, t) {
      d.r(0, 0, 40, 11, RC.k1);
      d.r(0, 0, 40, 1, RC.k3); d.r(0, 10, 40, 1, RC.k3); d.r(0, 0, 1, 11, RC.k3); d.r(39, 0, 1, 11, RC.k3);
      neonText(d, 'CHAMPION', 3, 3, RC.cyanL, RC.cyanD, neonOn(t, 2));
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
      d.text('88:88', 3, 2, '#0f2a1a');  // 꺼진 칸이 희미하게 보이는 전광판 느낌
      d.text(`${hh}${now.getSeconds() % 2 ? ':' : ' '}${mm}`, 3, 2, RC.grn);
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
    name: '벽 선반 · 피규어', layer: 'wall', w: 28, h: 11, flip: true,
    draw(d) {
      d.r(0, 8, 28, 2, RC.k4); d.r(0, 8, 28, 1, RC.k5);
      d.r(3, 10, 1, 1, RC.k3); d.r(24, 10, 1, 1, RC.k3);
      // 책
      d.r(2, 1, 3, 7, RC.purp); d.r(2, 1, 3, 1, RC.purpL);
      d.r(5, 2, 2, 6, RC.cyan); d.r(5, 2, 2, 1, RC.cyanL);
      d.r(7, 1, 3, 7, RC.pink); d.r(7, 1, 3, 1, RC.pinkL);
      d.r(10, 3, 2, 5, RC.k5);
      // 로봇 피규어
      d.r(14, 1, 4, 3, RC.grayL); d.p(15, 2, RC.cyan); d.p(16, 2, RC.cyan);
      d.r(14, 4, 4, 3, RC.gray); d.r(15, 7, 1, 1, RC.k5); d.r(16, 7, 1, 1, RC.k5);
      d.p(16, 0, RC.red);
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
      d.r(4, 15, 1, 2, RC.k5); d.p(4, 14, RC.red);
      d.p(9, 17, RC.cyan); d.p(11, 17, RC.pink); d.p(10, 18, RC.yel);
      d.r(2, 20, 12, 9, RC.k1);
      d.r(6, 23, 4, 2, RC.k3); d.p(7, 23, RC.red);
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
  robotDog: {
    name: '로봇 강아지', layer: 'floor', w: 15, h: 11, flip: true,
    draw(d, t) {
      const step = Math.floor(t * 3) % 2;
      d.r(3, 4, 9, 4, RC.grayL); d.r(3, 7, 9, 1, RC.gray);
      d.r(10, 1, 5, 4, RC.grayL); d.r(11, 2, 4, 1, RC.k0);
      d.p(11 + (Math.floor(t * 2) % 4), 2, RC.cyan);  // 눈이 좌우로 훑어요
      d.p(11, 0, RC.gray); d.p(14, 0, RC.gray);
      d.p(10, 5, RC.pink);
      d.r(4, 8, 1, step ? 3 : 2, RC.gray); d.r(6, 8, 1, step ? 2 : 3, RC.gray);
      d.r(9, 8, 1, step ? 3 : 2, RC.gray); d.r(11, 8, 1, step ? 2 : 3, RC.gray);
      const wag = Math.floor(t * 5) % 2;
      d.r(1, wag ? 3 : 4, 2, 1, RC.gray); d.p(0, wag ? 2 : 5, RC.cyan);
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
  minimiA: {
    name: '미니미 (보라)', layer: 'floor', w: 11, h: 19, flip: true,
    draw(d, t, item) { drawMinimi(d, t, item, '#8b6cf0', '#5a3dbf', '#c4b2ff'); },
  },
  minimiB: {
    name: '미니미 (하늘)', layer: 'floor', w: 11, h: 19, flip: true,
    draw(d, t, item) { drawMinimi(d, t, item, '#5bc0f0', '#2a7fbf', '#bfe8fb'); },
  },
};

// 미니미: 동글동글한 두 사람 (보라 · 하늘). 가끔 눈을 깜빡여요
function drawMinimi(d, t, item, hair, hairD, hairL) {
  const seed = (item?.id || '').length * 7 + (hair.length);
  const blink = ((t + seed * 0.37) % 4.2) < 0.16;
  d.r(3, 0, 5, 1, hair); d.r(2, 1, 7, 1, hair); d.r(1, 2, 9, 1, hair);
  d.r(3, 0, 3, 1, hairL);
  d.r(1, 3, 1, 6, hairD); d.r(9, 3, 1, 6, hairD);
  d.r(2, 3, 7, 6, RC.skin);
  d.r(2, 3, 7, 1, hair); d.p(2, 4, hair); d.p(8, 4, hair); d.p(5, 4, hair);
  if (blink) {
    d.p(3, 7, RC.k0); d.p(7, 7, RC.k0);
  } else {
    d.r(3, 6, 1, 2, RC.k0); d.r(7, 6, 1, 2, RC.k0);
    d.p(3, 6, '#3b3552');
  }
  d.p(2, 8, RC.cheek); d.p(8, 8, RC.cheek);
  d.p(5, 8, '#e0767f');
  d.r(2, 9, 7, 6, RC.k2); d.r(2, 9, 7, 1, hair); d.r(5, 10, 1, 5, RC.k4);
  d.r(1, 10, 1, 4, RC.k2); d.r(9, 10, 1, 4, RC.k2);
  d.p(1, 14, RC.skin); d.p(9, 14, RC.skin);
  d.r(3, 15, 2, 3, RC.k1); d.r(6, 15, 2, 3, RC.k1);
  d.r(2, 18, 3, 1, hairL); d.r(6, 18, 3, 1, hairL);
}

/* ---------- 벽지 · 바닥 ---------- */
const ROOM_WALLS = [['panel', '메탈 패널'], ['grid', '네온 격자'], ['brick', '검은 벽돌'], ['glass', '통유리 야경']];
const ROOM_FLOORS = [['grid', '네온 그리드'], ['tile', '체커 타일'], ['metal', '철판'], ['carpet', '보라 카펫']];

// 처음 방 (아무것도 안 고쳤을 때)
const DEFAULT_ROOM = {
  wall: 'panel',
  floor: 'grid',
  items: [
    { id: 'r-window', type: 'window', x: 50, y: 18, flip: false },
    { id: 'r-poster', type: 'poster', x: 36, y: 24, flip: false },
    { id: 'r-love', type: 'neonLove', x: 112, y: 18, flip: false },
    { id: 'r-heart', type: 'neonHeart', x: 138, y: 20, flip: false },
    { id: 'r-clock', type: 'clock', x: 111, y: 33, flip: false },
    { id: 'r-shelf', type: 'shelf', x: 114, y: 46, flip: false },
    { id: 'r-rug', type: 'rug', x: 71, y: 95, flip: false },
    { id: 'r-plant', type: 'plant', x: 37, y: 62, flip: false },
    { id: 'r-lava', type: 'lavaLamp', x: 55, y: 68, flip: false },
    { id: 'r-sofa', type: 'sofa', x: 63, y: 68, flip: false },
    { id: 'r-speaker', type: 'speaker', x: 103, y: 68, flip: false },
    { id: 'r-desk', type: 'desk', x: 120, y: 58, flip: false },
    { id: 'r-chair', type: 'chair', x: 135, y: 72, flip: true },
    { id: 'r-arcade', type: 'arcade', x: 12, y: 68, flip: false },
    { id: 'r-lamp', type: 'floorLamp', x: 162, y: 70, flip: false },
    { id: 'r-mini-a', type: 'minimiA', x: 81, y: 80, flip: false },
    { id: 'r-mini-b', type: 'minimiB', x: 94, y: 80, flip: true },
    { id: 'r-dog', type: 'robotDog', x: 112, y: 92, flip: false },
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

// 뒷벽 한 칸 색 (u, v: 뒷벽 안에서의 자리)
function wallColor(style, u, v) {
  if (style === 'grid') {
    if (u % 30 === 0 || v % 30 === 0) return hexRGB('#5b21b6');
    if (u % 10 === 0 || v % 10 === 0) return hexRGB('#2a1850');
    return hexRGB('#0f0b1e');
  }
  if (style === 'brick') {
    const row = Math.floor(v / 6);
    const off = row % 2 ? 6 : 0;
    if (v % 6 === 5 || (u + off) % 12 === 11) return hexRGB('#08070c');
    const n = roomHash(Math.floor((u + off) / 12), row);
    if (n > 0.93) return hexRGB('#2a1a3d');
    return hexRGB(n > 0.5 ? '#1c1b24' : '#22202c');
  }
  if (style === 'glass') return hexRGB('#05061a');  // 야경은 움직이니까 그릴 때마다 위에 그려요
  // panel: 메탈 패널 + 빛나는 띠
  if (v === 44 || v === 45) return hexRGB(v === 44 ? '#22d3ee' : '#0e7490');
  if (v === 43 || v === 46) return hexRGB('#0b3440');
  if (u % 20 === 0 || v % 16 === 0) return hexRGB('#0b0e16');
  if ((u % 20 === 2 || u % 20 === 18) && (v % 16 === 2 || v % 16 === 14)) return hexRGB('#3a4256');
  return hexRGB(v % 16 === 1 ? '#202636' : '#161a26');
}

// 옆벽 한 칸 색 (sx: 바깥에서 몇 칸 안쪽인지 0~33)
function sideColor(style, sx, y) {
  const lines = [5, 12, 18, 24, 29, 33];
  const base = style === 'brick' ? '#18171f' : style === 'grid' ? '#0c0918' : style === 'glass' ? '#0d0f1c' : '#12151e';
  if (lines.includes(sx)) return hexRGB(style === 'grid' ? '#2a1850' : '#07080d');
  return shade(hexRGB(base), 0.75 + sx / 140);
}

// 바닥 한 칸 색
function floorColor(style, x, y) {
  const [L, R] = floorSpan(y);
  const s = (x - L) / Math.max(1, R - L);
  const band = FLOOR_ROWS.findIndex((r, i) => y >= r && y < (FLOOR_ROWS[i + 1] ?? 999));
  const onRow = FLOOR_ROWS.includes(y);
  if (style === 'tile') {
    if (onRow) return hexRGB('#0c0a14');
    return hexRGB((Math.floor(s * 10) + band) % 2 ? '#191428' : '#231b38');
  }
  if (style === 'metal') {
    if (y >= 108) return hexRGB((x + y) % 8 < 4 ? '#facc15' : '#14141a');
    if ((x + y * 2) % 6 === 0 && y % 3 === 0) return hexRGB('#3a4150');
    return hexRGB(y % 2 ? '#262b36' : '#2a303c');
  }
  if (style === 'carpet') {
    if (x - L <= 1 || R - x <= 1 || y <= FLOOR_TOP + 1) return hexRGB('#5b2a86');
    if (roomHash(x, y * 3) < 0.08) return hexRGB('#3a2163');
    return hexRGB('#2a1745');
  }
  // grid: 검은 바닥 + 네온 선
  const prev = Math.floor(((x - 1 - L) / Math.max(1, R - L)) * 14);
  const radial = x > L && Math.floor(s * 14) !== prev;
  if (onRow && radial) return hexRGB('#22d3ee');
  if (onRow) return hexRGB('#0e6f84');
  if (radial) return hexRGB('#0b4f5e');
  return shade(hexRGB('#0a0912'), 1 + (y - FLOOR_TOP) / 60);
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
        c = y < 3 ? hexRGB('#06050b') : hexRGB('#0a0912');  // 천장
      } else if (y > BACK.y1 && x >= floorSpan(y)[0] && x <= floorSpan(y)[1]) {
        c = floorColor(floor, x, y);
      } else {
        c = sideColor(wall, x < BACK.x0 ? x : ROOM_W - 1 - x, y);
      }
      put(x, y, c);
    }
  }
  g.putImageData(img, 0, 0);
  const d = roomPen(g);
  // 모서리 선: 천장 쪽은 어두운 하늘색, 바닥 쪽은 네온 분홍 (걸레받이 조명)
  for (let y = 0; y < BACK.y0; y += 1) {
    const e = Math.round((BACK.x0 * y) / BACK.y0);
    d.p(e, y, '#155e75'); d.p(ROOM_W - 1 - e, y, '#155e75');
  }
  for (let y = BACK.y1 + 1; y < ROOM_H; y += 1) {
    const [L, R] = floorSpan(y);
    d.p(L, y, RC.pink); d.p(R, y, RC.pink);
  }
  d.r(BACK.x0, BACK.y1, BACK.x1 - BACK.x0 + 1, 1, RC.pink);
  d.r(BACK.x0, BACK.y1 - 1, BACK.x1 - BACK.x0 + 1, 1, RC.pinkD);
  d.r(BACK.x0, BACK.y0, 1, BACK.y1 - BACK.y0, '#1f2937');
  d.r(BACK.x1, BACK.y0, 1, BACK.y1 - BACK.y0, '#1f2937');
  d.r(BACK.x0, BACK.y0, BACK.x1 - BACK.x0 + 1, 1, '#155e75');
  // 천장 형광등
  const tube = ROOM_W / 2 - 28;
  d.r(tube - 2, 4, 60, 3, '#0c3440');
  d.r(tube, 5, 56, 1, RC.cyanL);
  d.r(tube, 4, 56, 1, RC.cyan); d.r(tube, 6, 56, 1, RC.cyan);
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
};

function roomState() {
  return state.miniroom;
}

function roomItemsInOrder() {
  const items = roomState().items.filter((it) => ROOM_ITEMS[it.type]);
  const layerOf = (it) => ROOM_ITEMS[it.type].layer;
  const rugs = items.filter((it) => layerOf(it) === 'rug');
  const walls = items.filter((it) => layerOf(it) === 'wall');
  // 바닥 소품은 아래쪽(앞)에 있을수록 나중에 그려서 앞에 보여요
  const floors = items.filter((it) => layerOf(it) === 'floor')
    .map((it, i) => ({ it, i }))
    .sort((a, b) => (a.it.y + ROOM_ITEMS[a.it.type].h) - (b.it.y + ROOM_ITEMS[b.it.type].h) || a.i - b.i)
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

  roomItemsInOrder().forEach((it) => {
    const def = ROOM_ITEMS[it.type];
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
    const def = ROOM_ITEMS[sel.type];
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

  // 작은 그림을 화면 캔버스에 정수 배로 키워서
  room.ctx.imageSmoothingEnabled = false;
  room.ctx.clearRect(0, 0, room.canvas.width, room.canvas.height);
  room.ctx.drawImage(room.small, 0, 0, room.canvas.width, room.canvas.height);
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
    const def = ROOM_ITEMS[it.type];
    if (p.x >= it.x && p.x < it.x + def.w && p.y >= it.y && p.y < it.y + def.h) return it;
  }
  return null;
}

// 소품이 방 밖으로 나가지 않게 (벽 소품은 뒷벽 안, 바닥 소품은 바닥 위)
function clampRoomItem(it) {
  const def = ROOM_ITEMS[it.type];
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
  const st = state.miniroom;
  if (!ROOM_WALLS.some(([v]) => v === st.wall)) st.wall = DEFAULT_ROOM.wall;
  if (!ROOM_FLOORS.some(([v]) => v === st.floor)) st.floor = DEFAULT_ROOM.floor;
  st.items = (Array.isArray(st.items) ? st.items : structuredClone(DEFAULT_ROOM.items))
    .filter((it) => it && typeof it === 'object' && ROOM_ITEMS[it.type])
    .map((it) => {
      const item = {
        id: typeof it.id === 'string' && it.id ? it.id : uid(),
        type: it.type,
        x: Number.isFinite(it.x) ? Math.round(it.x) : 80,
        y: Number.isFinite(it.y) ? Math.round(it.y) : 80,
        flip: it.flip === true,
      };
      clampRoomItem(item);
      return item;
    })
    .slice(0, 60);
}

function roomLabel() {
  const names = roomState().items.map((it) => ROOM_ITEMS[it.type]?.name).filter(Boolean);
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
    room.canvas.title = it ? ROOM_ITEMS[it.type].name : '';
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

  // 고른 소품을 키보드로: 화살표 = 한 칸 (Shift 누르면 네 칸), Delete = 빼기
  room.canvas.addEventListener('keydown', (event) => {
    if (!editing || !room.selected) return;
    const it = roomState().items.find((x) => x.id === room.selected);
    if (!it) return;
    const step = event.shiftKey ? 4 : 1;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (move) {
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
  st.items = st.items.filter((x) => x.id !== id);
  if (room.selected === id) room.selected = null;
  saveNow('miniroom');
  renderRoomTools();
  drawRoom(performance.now() / 1000);
  room.canvas.setAttribute('aria-label', roomLabel());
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
    const def = ROOM_ITEMS[sel.type];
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

  const resetBox = el('div', 'item-tools');
  resetBox.append(confirmButton('처음 방으로 되돌리기', 'mini-btn danger', '정말 되돌릴까요?', () => {
    state.miniroom = structuredClone(DEFAULT_ROOM);
    room.selected = null;
    saveNow('miniroom');
    renderRoomTools();
    drawRoom(performance.now() / 1000);
    room.canvas.setAttribute('aria-label', roomLabel());
  }));

  box.replaceChildren(
    chips('벽지', ROOM_WALLS, 'wall'),
    chips('바닥', ROOM_FLOORS, 'floor'),
    selBox,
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
