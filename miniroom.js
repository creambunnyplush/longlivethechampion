/* =========================================================
   miniroom.js — 홈 화면의 "미니룸"
   파이널판타지14 황금의 유산의 도시 "솔루션 나인" 느낌
   (별 없는 남보라 안개 하늘 · 가운데 탑 "레졸루션"과 계단 광장 · V자로 둘러싼 마천루 · 휘어진 청록 고가도로 ·
    분홍 격자 외벽 · 청록 홀로 간판 · 상가 "넥서스 아케이드"의 층층 발코니와 하얀 점 불빛 ·
    술집 광장 "네온 슈타인"의 빛나는 테이블과 네모 스툴 · 노란 빛기둥)에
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
    img(canvas, x, y) { ctx.drawImage(canvas, x, y); },  // 미리 그려 둔 그림을 통째로 찍어요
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

/* ---------- 솔루션 나인 야경 "레졸루션 광장" (큰 창문 · 통유리 벽지가 같이 써요) ----------
   · 별 없는 하늘: 위는 짙은 남보라 → 가운데는 분홍빛 → 지평선 쪽은 옅은 하늘색 안개
   · 가운데 우뚝 솟은 뾰족한 탑 "레졸루션": 가운데 하얀 빛줄, 청록 빛선, 아래로 갈수록 층층이 넓어지는 날개
   · 양옆 마천루는 가장자리로 갈수록 높아져서 탑을 V자로 감싸요 (작은 창문 불빛이 촘촘)
   · 탑 쪽으로 휘어 내려가는 고가도로 (아래가 청록으로 빛나요) · 하늘에 떠 있는 네모난 구조물
   · 맨 가장자리 가까운 빌딩은 분홍 격자 외벽 + 청록 글자 홀로 간판 (글자는 지어낸 말이 아니라 무늬예요)
   · 아래는 탑으로 오르는 넓은 계단 광장 (보라 빛띠)
   움직이지 않는 부분은 처음 한 번만 그려 두고, 그릴 때마다는 움직이는 것만 덧그려요
   (창문 깜빡 · 날아다니는 차 · 고가도로 차 불빛 · 탑을 타고 오르는 빛 · 꼭대기 불 · 광고판 색 · 간판 지지직) */
const PANO_SKY = ['#1a144c', '#20185a', '#281d6a', '#32227b', '#3e288c', '#4c2e9b', '#5d35a8',
  '#7140b3', '#8a4cbc', '#a259c3', '#b768c8', '#c47fce', '#b496dc', '#a2aee8', '#98c2f0'];

// 하늘 한 칸 색 (f: 0 = 맨 위, 1 = 지평선). 띠와 띠 사이는 체크무늬로 섞어서 부드럽게 넘어가요
function panoSky(f, x, y) {
  const n = PANO_SKY.length - 1;
  const k = Math.min(n, Math.max(0, f) ** 0.85 * n);
  const i = Math.floor(k);
  const frac = k - i;
  const up = frac > 0.66 || (frac > 0.33 && (x + y) % 2 === 0);
  return PANO_SKY[Math.min(n, i + (up ? 1 : 0))];
}

// 가까운 빌딩 창문 불빛 (연하늘이 가장 많고, 가끔 하양 · 청록 · 분홍)
const PANO_WINDOWS = ['#a9c4ff', '#a9c4ff', '#a9c4ff', '#e3ecff', '#e3ecff', '#7ee8ff', '#ffa6e6'];

function makeCityPano(w, h, seed) {
  const px = new Array(w * h).fill(PANO_SKY[0]);
  const set = (x, y, c) => {
    if (x >= 0 && x < w && y >= 0 && y < h) px[y * w + x] = c;
  };
  const rnd = (a, b) => roomHash(seed * 7919 + a, b);
  const S = w / 118;                       // 통유리(가로 118칸)를 1로 본 크기
  const cx = Math.floor((w - 1) / 2);      // 탑 가운데 (탑은 cx, cx+1 두 칸을 가운데로 좌우가 똑같아요)
  const horizon = Math.round(h * 0.8);     // 광장이 시작하는 줄
  const pano = { w, h, lights: [], arcs: [], ads: [], glyphs: [] };

  // 1) 하늘
  for (let y = 0; y < horizon; y += 1) for (let x = 0; x < w; x += 1) set(x, y, panoSky(y / horizon, x, y));

  // 빌딩 하나: 꼭대기가 비스듬하고, 창문 불빛이 2칸마다 가지런해요 (layer 0: 먼 안개 빌딩 · 1: 가까운 빌딩)
  const tower = (x0, bw, top, layer, id) => {
    const slant = Math.floor(rnd(id, 3) * 3);  // 0 평평 · 1 왼쪽이 낮게 · 2 오른쪽이 낮게
    const body = layer ? (rnd(id, 4) < 0.5 ? '#232a70' : '#283079') : (rnd(id, 4) < 0.5 ? '#7376d2' : '#7b7fd9');
    const edge = layer ? '#3d46a2' : '#8c90e2';
    const cut = Math.min(3, bw - 1);
    for (let i = 0; i < bw; i += 1) {
      const drop = slant === 1 ? Math.max(0, cut - i) : slant === 2 ? Math.max(0, i - (bw - 1 - cut)) : 0;
      for (let y = top + drop; y < horizon; y += 1) set(x0 + i, y, i === 0 ? edge : body);
    }
    for (let y = top + cut + 2; y < horizon - 1; y += 2) {
      for (let i = 1; i < bw - 1; i += 2) {
        const r = rnd((x0 + i) * 13 + layer, y * 7);
        if (r > (layer ? 0.55 : 0.42)) continue;
        const c = layer ? PANO_WINDOWS[Math.floor(rnd(x0 + i, y + 99) * PANO_WINDOWS.length)] : '#b9c3f8';
        set(x0 + i, y, c);
        if (layer) pano.lights.push({ x: x0 + i, y, off: body, phase: r * 40 });
      }
    }
    // 가끔 오른쪽 모서리에 청록 빛띠
    if (layer && bw > 3 && rnd(id, 6) < 0.3) for (let y = top + cut + 2; y < horizon; y += 1) set(x0 + bw - 1, y, '#3fe0ff');
  };

  // 2) 먼 빌딩 (안개에 묻혀 밝은 남보라)
  for (let x = -2, n = 0; x < w; n += 1) {
    const bw = Math.max(2, Math.round((3 + rnd(n, 1) * 5) * S));
    // 탑 가까이는 낮고 가장자리로 갈수록 높아요 (탑이 하늘을 배경으로 또렷하게 보이게)
    const far = Math.min(1, Math.abs(x + bw / 2 - cx) / (w * 0.4));
    tower(x, bw, Math.round(horizon * (0.62 - far * 0.42 + rnd(n, 2) * 0.16)), 0, n);
    x += bw + (rnd(n, 5) < 0.35 ? 1 : 0);
  }

  // 3) 하늘에 떠 있는 네모난 구조물 (가운데에 주황 회로선)
  const cube = (x0, y0, cw, ch) => {
    for (let j = 0; j < ch; j += 1) {
      for (let i = 0; i < cw; i += 1) {
        let c = j === 0 ? '#4a44a0' : j === ch - 1 ? '#1b1750' : '#2a2466';
        if (j === Math.floor(ch / 2) && j > 0 && i % 3 !== 2) c = '#f59e0b';
        set(x0 + i, y0 + j, c);
      }
    }
  };
  cube(Math.round(cx - 33 * S), Math.round(h * 0.09), Math.max(3, Math.round(7 * S)), Math.max(3, Math.round(4 * S)));
  cube(Math.round(cx + 27 * S), Math.round(h * 0.16), Math.max(3, Math.round(5 * S)), 3);

  // 4) 가운데 탑 "레졸루션"
  const top = Math.max(1, Math.round(h * 0.04));
  const H = horizon - top;
  const half = (y) => {                    // 그 줄에서 탑의 반 너비
    const f = (y - top) / H;
    if (f < 0.42) return 0.5 + f * 12 * S;  // 뾰족한 칼날
    if (f < 0.64) return 6 * S + 1.5;       // 어깨
    return 9 * S + 1.5 + (f - 0.64) * 16 * S;  // 아래로 넓어지는 밑동
  };
  const ledge1 = top + Math.round(H * 0.42);
  const ledge2 = top + Math.round(H * 0.64);
  for (let y = top + Math.round(H * 0.22); y < horizon; y += 1) {   // 바깥 날개 (조금 어둡게)
    const hw = Math.round(half(y) + 3 * S);
    for (let x = cx - hw; x <= cx + 1 + hw; x += 1) set(x, y, (x + y) % 4 === 0 ? '#2c3180' : '#252a70');
  }
  for (let y = top; y < horizon; y += 1) {
    const hw = Math.round(half(y));
    const line = Math.round(hw * 0.55);
    for (let x = cx - hw; x <= cx + 1 + hw; x += 1) {
      let c = x <= cx ? '#3a3fa6' : '#262a7e';              // 왼쪽이 밝은 면
      if (x === cx - hw || x === cx + 1 + hw) c = '#aab4ff';  // 가장자리
      else if ((x === cx - line || x === cx + 1 + line) && y % 3) c = '#5fd3f5';  // 청록 빛선
      else if (y > ledge1 && (x + y) % 3 === 0 && rnd(x, y + 7) < 0.35) c = '#c4d0ff';  // 작은 불빛
      if (y === ledge1 || y === ledge2) c = '#aab4ff';      // 층 턱
      set(x, y, c);
    }
    set(cx, y, '#e6f7ff');                                   // 가운데 하얀 빛줄
    set(cx + 1, y, '#bfefff');
  }
  // 탑 아래 입구: 청록으로 환한 문
  const gw = Math.max(1, Math.round(2.5 * S));
  const gh = Math.max(2, Math.round(5 * S));
  for (let y = horizon - gh; y < horizon; y += 1) {
    for (let x = cx - gw; x <= cx + 1 + gw; x += 1) set(x, y, x === cx || x === cx + 1 ? '#e6f7ff' : '#7ee8ff');
  }
  pano.seam = { x: cx, y0: top, y1: horizon - gh };
  pano.beacon = { x: cx, y: top - 1 };

  // 5) 양옆 마천루: 가장자리는 높고 탑 쪽은 낮아서 탑을 V자로 감싸요
  const limit = cx - Math.round(21 * S);
  [1, -1].forEach((dir) => {
    let pos = 0;
    for (let i = 0; pos < limit; i += 1) {
      const id = 1000 + i + (dir > 0 ? 0 : 50);
      const bw = Math.min(Math.max(3, Math.round((6 + rnd(id, 11) * 7) * S)), limit - pos);
      const f = pos / limit;
      const topY = Math.round(horizon * (0.02 + f * 0.4 + rnd(id, 12) * 0.12));
      const x0 = dir > 0 ? pos : w - pos - bw;
      tower(x0, bw, topY, 1, id);
      // 두 번째 빌딩엔 색이 바뀌는 광고판
      if (i === 1 && bw > 4) pano.ads.push({ x: x0 + 1, y: topY + Math.round(7 * S), w: bw - 2, h: Math.max(2, Math.round(4 * S)) });
      pos += bw + 1;
    }
  });

  // 6) 탑 쪽으로 휘어 내려가는 고가도로 (위는 밝은 테, 아래는 청록 빛) + 받침 기둥
  const roadEnd = Math.round(cx - 23 * S);
  const yA = Math.round(horizon * 0.3);
  const yB = Math.round(horizon * 0.6);
  [1, -1].forEach((dir) => {
    const pts = [];
    for (let i = 0; i <= roadEnd; i += 1) {
      const s = i / roadEnd;
      const y = Math.round(yA + (yB - yA) * (1 - (1 - s) ** 2));
      const x = dir > 0 ? i : w - 1 - i;
      set(x, y - 1, '#8a92e8'); set(x, y, '#2a2f78'); set(x, y + 1, '#3fe0ff'); set(x, y + 2, '#1d5a8a');
      pts.push([x, y]);
      if (i % Math.max(6, Math.round(13 * S)) === 6) for (let yy = y + 3; yy < horizon; yy += 1) set(x, yy, '#1c2060');
    }
    pano.arcs.push(pts);
  });

  // 7) 맨 가장자리 가까운 빌딩: 분홍 격자 외벽 + 안쪽 모서리 분홍 네온 + 청록 글자 홀로 간판
  const nw = Math.max(4, Math.round(9 * S));
  [1, -1].forEach((dir) => {
    for (let i = 0; i < nw; i += 1) {
      const x = dir > 0 ? i : w - 1 - i;
      for (let y = 0; y < horizon; y += 1) {
        let c = '#14113a';
        if (i === nw - 1) c = '#ff45c8';
        else if (i === nw - 2) c = '#6e1a5e';
        else if (i % 4 !== 3 && y % 3 !== 2) {
          const k = rnd(Math.floor(i / 4) + (dir > 0 ? 0 : 9), Math.floor(y / 3));
          c = k < 0.18 ? '#f472d0' : k < 0.62 ? '#b8329a' : '#5e1a55';
        }
        set(x, y, c);
      }
    }
    // 홀로 간판 (세로로 긴 청록 판에 좌우 대칭 무늬 글자)
    const sw = Math.max(5, Math.round(7 * S));
    const sh = Math.max(8, Math.round(22 * S));
    const sx = dir > 0 ? nw : w - nw - sw;
    const sy = Math.round(h * 0.26);
    for (let y = 0; y < sh; y += 1) {
      for (let x = 0; x < sw; x += 1) {
        const mx = Math.min(x, sw - 1 - x);
        let c = '#0f3a4a';
        if (x === 0 || x === sw - 1 || y === 0 || y === sh - 1) c = '#2fb8d8';
        else if (y % 6 !== 5 && mx > 0 && rnd(mx + (dir > 0 ? 0 : 40), Math.floor(y / 2) * 3 + y % 2) < 0.45) c = '#5ee9f7';
        set(sx + x, sy + y, c);
      }
    }
    pano.glyphs.push({ x: sx, y: sy, w: sw, h: sh });
  });

  // 8) 광장: 맨 끝 보라 빛띠, 가운데 탑으로 오르는 넓은 계단 (옆엔 청록 난간), 군데군데 분홍 등
  for (let y = horizon; y < h; y += 1) {
    const f = (y - horizon) / Math.max(1, h - 1 - horizon);
    const sw = (5 + f * 16) * S;
    for (let x = 0; x < w; x += 1) {
      const dx = Math.abs(x - cx - 0.5);
      let c = (y - horizon) % 2 ? '#2b2862' : '#26235a';
      if (y === horizon) c = x % 4 === 0 ? '#e9d5ff' : '#a855f7';
      else if (dx <= sw) c = dx > sw - 1 ? '#3fe0ff' : (y - horizon) % 2 ? '#4a468f' : '#5d58a8';
      else if (y === horizon + 2 && x % 9 === 4) c = '#ff45c8';
      set(x, y, c);
    }
  }

  // 한 장의 그림으로 만들어 둬요
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  const img = g.createImageData(w, h);
  px.forEach((hex, i) => img.data.set([...hexRGB(hex), 255], i * 4));
  g.putImageData(img, 0, 0);
  pano.canvas = canvas;
  return pano;
}

// 야경을 (ox, oy)에 그리고, 움직이는 것을 덧그려요
function drawCityPano(d, pano, ox, oy, t) {
  const { w, h } = pano;
  d.img(pano.canvas, ox, oy);
  // 창문 불빛이 가끔 꺼졌다 켜져요
  pano.lights.forEach((l, i) => {
    if (roomHash(i, Math.floor(t / 2.5 + l.phase)) < 0.06) d.p(ox + l.x, oy + l.y, l.off);
  });
  // 광고판: 분홍 → 보라 → 청록으로 천천히 바뀌고, 빛줄이 위에서 아래로 지나가요
  const ad = [RC.pink, '#c264f0', '#7c8cff', RC.cyan, '#7c8cff', '#c264f0'];
  pano.ads.forEach((s, k) => {
    d.r(ox + s.x, oy + s.y, s.w, s.h, ad[(Math.floor(t * 0.8) + k * 3) % ad.length]);
    d.r(ox + s.x, oy + s.y + (Math.floor(t * 3) % s.h), s.w, 1, 'rgba(255,255,255,0.4)');
  });
  // 홀로 간판이 가끔 지지직
  pano.glyphs.forEach((s, k) => {
    if (!neonOn(t, 60 + k)) d.r(ox + s.x, oy + s.y, s.w, s.h, 'rgba(8,24,36,0.6)');
  });
  // 고가도로 위를 달리는 차 불빛 (하양 · 분홍)
  pano.arcs.forEach((pts, k) => {
    for (let j = 0; j < 3; j += 1) {
      const [x, y] = pts[Math.floor((t * 9 + (j * pts.length) / 3 + k * 5) % pts.length)];
      d.p(ox + x, oy + y, j === 1 ? RC.pinkL : '#ffffff');
    }
  });
  // 탑 가운데 빛줄을 타고 빛이 올라가요
  const s = pano.seam;
  const y = s.y1 - 1 - Math.floor((t * 16) % (s.y1 - s.y0 + 12));
  for (let k = 0; k < 4; k += 1) {
    const yy = y + k;
    if (yy >= s.y0 && yy < s.y1) {
      d.p(ox + s.x, oy + yy, '#ffffff');
      d.p(ox + s.x + 1, oy + yy, k ? '#bff4ff' : '#ffffff');
    }
  }
  // 탑 꼭대기 분홍 불 (깜빡깜빡)
  if ((t * 1.2) % 1 < 0.5 && pano.beacon.y >= 0) {
    d.p(ox + pano.beacon.x, oy + pano.beacon.y, RC.pink);
    d.p(ox + pano.beacon.x + 1, oy + pano.beacon.y, RC.pink);
  }
  // 안개 속을 가로지르는 차 (몸통 · 앞 불빛 · 분홍 꼬리 불빛)
  const car = (period, offset, fy, dir, body, front) => {
    let cx = (((t + offset) % period) / period) * (w + 12) - 6;
    if (dir < 0) cx = w - cx;
    const x = Math.round(ox + cx);
    const yy = oy + Math.round(h * fy);
    const clip = (px, c) => { if (px >= ox && px < ox + w) d.p(px, yy, c); };
    clip(x, body); clip(x + 1, body); clip(x + 2, body);
    clip(dir > 0 ? x + 3 : x - 1, front);
    clip(dir > 0 ? x - 1 : x + 3, RC.pink);
  };
  car(7, 0, 0.14, 1, '#2a2f6e', RC.cyanL);
  car(11, 4, 0.24, -1, '#232766', '#fde68a');
  car(9, 2, 0.5, 1, '#1c2060', '#ffffff');
}

// 큰 창문 · 통유리 벽지용 야경 (처음 쓸 때 한 번만 만들어요)
const roomPanos = {};
function cityPano(kind) {
  if (!roomPanos[kind]) {
    roomPanos[kind] = kind === 'window'
      ? makeCityPano(52, 29, 7)
      : makeCityPano(BACK.x1 - BACK.x0 - 1, BACK.y1 - BACK.y0 - 1, 19);
  }
  return roomPanos[kind];
}

/* ---------- 소품 ----------
   layer: wall(뒷벽에 걸기) · floor(바닥에 두기) · rug(바닥에 깔기, 늘 맨 아래)
   flip: false 이면 좌우로 안 뒤집혀요 (글자가 있거나 좌우가 똑같은 것)
   순서: 타이런트 소품 → 솔루션 나인 소품 → 그 밖의 가구 (꾸미기 칸에도 이 순서로 나와요) */
const ROOM_ITEMS = {
  window: {
    name: '큰 창문 (레졸루션 야경)', layer: 'wall', w: 56, h: 34, flip: false,
    draw(d, t) {
      d.r(0, 0, 56, 34, RC.k3);
      d.r(1, 1, 54, 31, RC.k1);
      drawCityPano(d, cityPano('window'), 2, 2, t);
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
  steinTable: {
    // 네온 슈타인(솔루션 나인의 술집 광장) 테이블: 앞 테두리가 분홍으로 빛나고, 위엔 노란 네모 등 · 청록 잔
    name: '네온 슈타인 테이블', layer: 'floor', w: 30, h: 16, flip: true,
    draw(d, t) {
      const edge = Math.sin(t * 2.4) > -0.3 ? RC.pink : '#d93aae';
      d.r(4, 15, 22, 1, 'rgba(255,69,200,0.28)');                 // 바닥에 번진 분홍 빛
      d.r(7, 14, 16, 1, 'rgba(255,69,200,0.4)');
      d.r(11, 8, 8, 6, '#1d1748'); d.r(11, 8, 1, 6, '#3a3280'); d.r(18, 8, 1, 6, '#120e30');  // 받침 기둥
      d.r(8, 13, 14, 2, '#2a2266'); d.r(8, 13, 14, 1, '#463c94');  // 받침판
      d.r(3, 2, 24, 1, '#6f5fc0');                                // 상판 뒤 모서리
      d.r(2, 3, 26, 2, '#3c2f7c'); d.r(5, 3, 7, 1, '#5a4aa8');    // 상판 윗면 + 반들반들 빛
      d.r(1, 5, 28, 1, '#2e2468');
      d.r(1, 6, 28, 1, edge);                                     // 빛나는 앞 테두리
      d.r(2, 7, 26, 1, '#6e1a5e');
      // 노란 네모 등 (위가 더 환해요)
      d.r(5, 0, 3, 3, RC.yel); d.r(5, 0, 3, 1, '#fff7b0'); d.r(4, 2, 5, 1, 'rgba(253,224,71,0.35)');
      // 청록 잔
      d.r(21, 0, 2, 3, '#7ee8ff'); d.r(21, 0, 2, 1, '#e0faff'); d.p(23, 1, 'rgba(126,232,255,0.5)');
    },
  },
  cubeStool: {
    name: '네모 스툴 (네온 슈타인)', layer: 'floor', w: 10, h: 11, flip: false,
    draw(d) {
      d.r(1, 10, 8, 1, 'rgba(255,69,200,0.3)');
      d.r(1, 0, 8, 2, '#4a3f8e'); d.r(1, 0, 8, 1, '#7a6fcf');     // 윗면
      d.r(1, 2, 8, 1, RC.pink);                                  // 분홍 모서리 빛
      d.r(1, 3, 8, 6, '#221a52');
      d.r(1, 3, 1, 6, '#c0349e'); d.r(8, 3, 1, 6, '#6e1a5e');     // 옆 모서리 빛
      d.r(1, 9, 8, 1, '#120e30');
    },
  },
  planter: {
    // 광장 군데군데 놓인 유리 화단과 나무 (동글동글 겹친 잎 · 반투명 유리벽 · 청록 바닥 빛)
    name: '유리 화단 (나무)', layer: 'floor', w: 26, h: 34, flip: true,
    draw(d, t) {
      [[13, 8, 7], [7, 12, 5], [19, 12, 5], [10, 5, 4], [16, 4, 4], [13, 14, 5]].forEach(([bx, by, r], k) => {
        for (let y = -r; y <= r; y += 1) {
          for (let x = -r; x <= r; x += 1) {
            const dd = Math.hypot(x, y * 1.1);
            if (dd > r) continue;
            const lit = x + y < -r * 0.3;                       // 왼쪽 위가 밝아요
            let c = lit ? '#4ade80' : '#22a052';
            if (dd > r - 1) c = '#166534';
            else if (roomHash(bx + x * 3, by + y + k * 9) < 0.12) c = lit ? '#86efac' : '#15803d';
            d.p(bx + x, by + y, c);
          }
        }
      });
      d.r(12, 18, 2, 6, '#5b3a24'); d.p(11, 19, '#5b3a24'); d.p(14, 20, '#5b3a24');  // 줄기
      d.r(3, 24, 20, 2, '#3b2a1e');                              // 흙
      d.r(2, 23, 22, 8, 'rgba(150,220,255,0.2)');                // 유리벽
      d.r(2, 23, 22, 1, '#b5f5ff');
      [2, 9, 16, 23].forEach((x) => d.r(x, 24, 1, 7, 'rgba(181,245,255,0.55)'));
      d.r(1, 31, 24, 2, '#2a2266'); d.r(1, 31, 24, 1, '#463c94');  // 받침
      d.r(2, 33, 22, 1, Math.sin(t * 2) > 0 ? RC.cyan : RC.cyanD);
    },
  },
  bigScreen: {
    // 넥서스 아케이드처럼 벽에 건 큰 화면: 위아래 테에 하얀 점 불빛, 화면엔 노을빛 + 행성 + 소리 막대
    name: '대형 전광판', layer: 'wall', w: 36, h: 22, flip: false,
    draw(d, t) {
      d.r(0, 0, 36, 22, '#2a2f6e'); d.r(1, 1, 34, 20, '#05061a');
      for (let x = 1; x < 35; x += 2) { d.p(x, 0, '#e8ecff'); d.p(x, 21, '#e8ecff'); }
      const sky = ['#20145e', '#2c1872', '#3a1d84', '#4b2294', '#5e27a2', '#7430ad', '#8a38b3', '#a13fb6',
        '#b848b6', '#cc55b4', '#dc66b4', '#e67ab8', '#ee8fbe', '#f4a6c6', '#f7bcd0', '#f9cfd9', '#fbe0e3', '#fdeeee'];
      sky.forEach((c, y) => d.r(2, 2 + y, 32, 1, c));
      // 천천히 떠오르는 고리 행성
      const py = 9 + Math.round(Math.sin(t * 0.7) * 2);
      for (let y = -3; y <= 3; y += 1) for (let x = -3; x <= 3; x += 1) if (Math.hypot(x, y) <= 3.3) d.p(24 + x, py + y, x + y < -1 ? '#ffd8f0' : '#ff8fd8');
      d.r(19, py, 11, 1, '#7ee8ff');
      // 아래쪽 소리 막대
      for (let x = 2; x < 34; x += 1) {
        if (x % 3 === 1) continue;
        const bar = 1 + Math.floor(roomHash(Math.floor(x / 3), Math.floor(t * 5)) * 5);
        for (let k = 0; k < bar; k += 1) d.p(x, 19 - k, k === bar - 1 ? '#ffffff' : '#7c3aed');
      }
      const scan = Math.floor(t * 6) % 26;
      if (scan < 18) d.r(2, 2 + scan, 32, 1, 'rgba(255,255,255,0.16)');
    },
  },
  holoGlyph: {
    // 거리의 청록 홀로 간판 (글자는 지어낸 말이 아니라 좌우 대칭 무늬예요). 가끔 지지직
    name: '청록 홀로 간판', layer: 'wall', w: 13, h: 29, flip: false,
    draw(d, t) {
      const on = neonOn(t, 21);
      d.r(0, 0, 13, 29, on ? 'rgba(34,211,238,0.14)' : 'rgba(34,211,238,0.05)');
      const frame = on ? '#2fb8d8' : '#0f4c5c';
      d.r(0, 0, 3, 1, frame); d.r(0, 0, 1, 3, frame); d.r(10, 0, 3, 1, frame); d.r(12, 0, 1, 3, frame);
      d.r(0, 28, 3, 1, frame); d.r(0, 26, 1, 3, frame); d.r(10, 28, 3, 1, frame); d.r(12, 26, 1, 3, frame);
      const c = on ? '#5ee9f7' : '#0f4c5c';
      for (let k = 0; k < 3; k += 1) {
        const ox = 2;
        const oy = 2 + k * 9;
        const lit = (gx, gy) => roomHash(Math.min(gx, 4 - gx) + k * 11 + 3, gy + k * 5) < 0.55;
        for (let gy = 0; gy < 4; gy += 1) {
          for (let gx = 0; gx < 5; gx += 1) {
            if (!lit(gx, gy)) continue;
            d.p(ox + gx * 2, oy + gy * 2, c);
            if (gx < 4 && lit(gx + 1, gy)) d.p(ox + gx * 2 + 1, oy + gy * 2, c);
            if (gy < 3 && lit(gx, gy + 1)) d.p(ox + gx * 2, oy + gy * 2 + 1, c);
          }
        }
      }
    },
  },
  beamLight: {
    // 바닥 조명에서 위로 넓게 퍼지는 노란 빛기둥 (반투명이라 뒤가 비쳐요) + 떠오르는 빛 알갱이
    name: '노란 빛기둥 조명', layer: 'floor', w: 24, h: 46, flip: false,
    draw(d, t) {
      for (let y = 0; y < 39; y += 1) {
        const hw = 1.5 + (39 - y) * 0.27;
        const x0 = Math.round(12 - hw);
        const x1 = Math.round(12 + hw);
        d.r(x0, y, x1 - x0, 1, 'rgba(253,224,71,0.13)');
        d.r(11, y, 2, 1, 'rgba(255,250,210,0.16)');
        d.p(x0, y, 'rgba(255,247,176,0.32)'); d.p(x1 - 1, y, 'rgba(255,247,176,0.32)');
      }
      for (let k = 0; k < 5; k += 1) {
        const yy = 37 - Math.floor((t * 6 + k * 8) % 37);
        const xx = 12 + Math.round(Math.sin(k * 2.1 + t) * (1 + (37 - yy) * 0.2));
        d.p(xx, yy, 'rgba(255,255,230,0.75)');
      }
      d.r(10, 38, 4, 1, '#fff7b0'); d.r(9, 39, 6, 1, RC.yel);       // 빛이 나오는 곳
      d.r(7, 40, 10, 3, '#1d1748'); d.r(7, 40, 10, 1, '#3a3280');   // 조명 장치
      d.r(6, 43, 12, 2, '#120e30'); d.r(8, 45, 8, 1, 'rgba(253,224,71,0.3)');
    },
  },
  neonPillar: {
    name: '분홍 네온 기둥', layer: 'floor', w: 8, h: 52, flip: false,
    draw(d, t) {
      const pulse = Math.sin(t * 2) > 0;
      d.r(1, 0, 6, 2, '#2a2660');                                  // 위 마개
      d.r(1, 2, 6, 46, '#16143a'); d.r(1, 2, 1, 46, '#2a2660');
      d.r(2, 2, 1, 46, '#6e1a5e'); d.r(5, 2, 1, 46, '#6e1a5e');     // 분홍 번짐
      d.r(3, 2, 2, 46, pulse ? RC.pink : '#f03cbc');               // 네온 관
      d.r(3, 2, 1, 46, '#ffb8ec');                                 // 밝은 심
      d.r(0, 48, 8, 3, '#2a2266'); d.r(0, 48, 8, 1, '#463c94');     // 받침
      d.r(1, 51, 6, 1, 'rgba(255,69,200,0.35)');
    },
  },
  loungeCounter: {
    // 넥서스 아케이드의 둥근 카운터: 가운데가 앞으로 휘고, 윗면은 연보라, 앞면엔 하얀 점 불빛 줄
    name: '곡선 라운지 카운터', layer: 'floor', w: 50, h: 17, flip: true,
    draw(d, t) {
      const chase = Math.floor(t * 3);
      for (let x = 0; x < 50; x += 1) {
        const k = (x - 24.5) / 24.5;
        const top = Math.round(4 * k * k);                         // 양 끝이 뒤쪽(위)으로
        d.p(x, top, '#d9d4ff'); d.p(x, top + 1, '#a8a0e0'); d.p(x, top + 2, '#8e86c8');
        d.r(x, top + 3, 1, 9, '#16143a');
        if (x % 2 === 0) d.p(x, top + 4, (x / 2 + chase) % 7 ? '#f4f6ff' : '#8e96d8');
        d.p(x, top + 11, '#7c3aed');
        d.p(x, top + 12, 'rgba(124,58,237,0.35)');
      }
      d.r(22, 7, 6, 3, '#0b5566'); d.r(23, 8, 4, 1, RC.cyan);        // 앞면 작은 홀로 화면
    },
  },
  crystal: {
    // 도시 한가운데 떠 있는 푸른 크리스탈 (둥둥 떠오르고, 둘레를 빛 알갱이가 돌아요)
    name: '에테라이트 크리스탈', layer: 'floor', w: 18, h: 40, flip: false,
    draw(d, t) {
      const bob = Math.round(Math.sin(t * 1.6) * 1.5);
      d.r(7, 30, 4, 4, 'rgba(34,211,238,0.22)');                   // 위로 솟는 빛
      d.r(3, 34, 12, 2, '#2a2266'); d.r(3, 34, 12, 1, '#463c94');   // 받침대
      d.r(1, 36, 16, 3, '#1d1748'); d.r(1, 36, 16, 1, '#3a3280');
      d.r(2, 39, 14, 1, 'rgba(34,211,238,0.35)');
      const top = 2 + bob;
      for (let y = 0; y < 26; y += 1) {
        const hw = Math.round((y < 17 ? y / 17 : (26 - y) / 9) * 5);
        for (let x = -hw; x <= hw; x += 1) {
          let c = x < 0 ? '#7dd3fc' : x === 0 ? '#e0f7ff' : '#2b8fd6';  // 왼쪽 밝은 면 · 가운데 모서리 · 오른쪽 어두운 면
          if (x === -hw || x === hw) c = '#1e5aa8';
          d.p(9 + x, top + y, c);
        }
      }
      if ((t * 1.5) % 2 < 0.3) d.p(7, top + 9, '#ffffff');           // 반짝
      for (let k = 0; k < 3; k += 1) {                                // 둘레를 도는 빛 알갱이
        const a = t * 2 + k * 2.09;
        d.p(Math.round(9 + Math.cos(a) * 8), Math.round(top + 15 + Math.sin(a) * 2), 'rgba(181,245,255,0.9)');
      }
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
const ROOM_WALLS = [['glass', '레졸루션 광장 야경'], ['arcade', '넥서스 아케이드'], ['panel', '솔루션 나인 패널'], ['grid', '네온 격자'], ['arena', '타이런트 링 (콜로세움)']];
const ROOM_FLOORS = [['gloss', '보랏빛 광택 바닥'], ['plaza', '레졸루션 광장 돌바닥'], ['stein', '네온 슈타인 바닥'], ['grid', '네온 그리드'], ['carpet', '보라 카펫'], ['sand', '타이런트 링 돌바닥'], ['metal', '철판']];

// 처음 방 (아무것도 안 고쳤을 때): 발코니 너머로 레졸루션 탑이 보이는 솔루션 나인 광장.
// 양옆엔 분홍 네온 기둥, 왼쪽엔 전시용 호버카 · 유리 화단 · 라운지 카운터, 오른쪽엔 네온 슈타인 테이블과 스툴 · 노란 빛기둥,
// 그리고 더 타이런트의 네온 왕관 · 보라 망토
const DEFAULT_ROOM = {
  v: ROOM_VERSION,
  wall: 'glass',
  floor: 'gloss',
  items: [
    { id: 'r-crown', type: 'neonCrown', x: 130, y: 15, flip: false },
    { id: 'r-pillar-l', type: 'neonPillar', x: 42, y: 30, flip: false },
    { id: 'r-pillar-r', type: 'neonPillar', x: 138, y: 30, flip: false },
    { id: 'r-beam', type: 'beamLight', x: 120, y: 38, flip: false },
    { id: 'r-car', type: 'hoverCar', x: 46, y: 77, flip: false },
    { id: 'r-table', type: 'steinTable', x: 104, y: 80, flip: false },
    { id: 'r-stool-1', type: 'cubeStool', x: 96, y: 87, flip: false },
    { id: 'r-stool-2', type: 'cubeStool', x: 134, y: 87, flip: false },
    { id: 'r-stool-3', type: 'cubeStool', x: 114, y: 94, flip: false },
    { id: 'r-planter', type: 'planter', x: 8, y: 71, flip: false },
    { id: 'r-cape', type: 'capeStand', x: 158, y: 69, flip: true },
    { id: 'r-counter', type: 'loungeCounter', x: 40, y: 94, flip: false },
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

// 두 색을 k만큼 섞어요 (0이면 a, 1이면 b)
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

/* "넥서스 아케이드" (솔루션 나인의 상가 홀)
   층층이 둘러싼 발코니 — 난간 끝마다 하얀 점 불빛이 줄지어 있고, 층마다 환한 가게 유리창,
   기둥 하나 건너 분홍 네온 관, 뒷벽 위층 가운데엔 큰 전광판 (화면은 그릴 때마다 움직여요) */
const ARCADE_TIERS = [[2, 12], [17, 29], [34, 58]];   // 층: 위 · 가운데 · 아래 (v 줄 범위)
const ARCADE_RAILS = [13, 30];                        // 발코니 띠가 시작하는 줄
const ARCADE_SCREEN = { u0: 31, u1: 88, v0: 2, v1: 12 };  // 뒷벽 위층 큰 전광판 (테두리 포함)
const SHOP_GLOW = ['#6fc6ee', '#9b8cf0', '#e27fcf', '#5fd6c4', '#c9a2ff'];

function arcadeWallColor(u, v) {
  if (v <= 1) return hexRGB('#0a0920');
  if (v >= 59) return hexRGB(v === 59 ? '#a855f7' : '#0b0a26');
  for (const r of ARCADE_RAILS) {
    if (v === r) return hexRGB('#5a5f9e');                          // 난간 윗면
    if (v === r + 1) return hexRGB(u % 2 ? '#3a3e78' : '#f4f6ff');   // 하얀 점 불빛
    if (v === r + 2) return hexRGB('#2a2d5a');
    if (v === r + 3) return hexRGB('#121030');                      // 발코니 밑 그늘
  }
  const sc = ARCADE_SCREEN;
  if (u >= sc.u0 && u <= sc.u1 && v >= sc.v0 && v <= sc.v1) {       // 큰 전광판 (뒷벽에만)
    return hexRGB(u === sc.u0 || u === sc.u1 || v === sc.v0 || v === sc.v1 ? '#3a3f86' : '#05061a');
  }
  // 기둥 (30칸마다, 3칸 굵기). 하나 건너 분홍 네온 관
  const p = u % 30;
  const neon = Math.floor((u + 1) / 30) % 2 === 0;
  if (p === 0) return hexRGB(neon ? '#ff45c8' : '#1c1a46');
  if (p === 29 || p === 1) return hexRGB(neon ? '#6e1a5e' : '#15133a');
  const tier = ARCADE_TIERS.findIndex(([a, b]) => v >= a && v <= b);
  const [a, b] = ARCADE_TIERS[tier];
  const shop = Math.floor(u / 30) * 3 + tier;
  const lu = p - 2;                                                 // 가게 안 가로 자리 (0~26)
  const kind = roomHash(shop, 77);
  if (v === a) {                                                    // 간판 띠
    if (lu < 5 || lu > 21) return hexRGB('#1c1a46');
    return hexRGB(kind < 0.33 ? '#3fe0ff' : kind < 0.66 ? '#ff6fd6' : '#fde047');
  }
  if (v === a + 1 || v === b) return hexRGB('#1c1a46');            // 간판 아래 · 바닥 턱
  if (kind < 0.78) {                                                // 환한 가게
    const glow = hexRGB(SHOP_GLOW[Math.floor(roomHash(shop, 5) * SHOP_GLOW.length)]);
    if (lu % 9 === 8 || (tier === 2 && v === 46)) return hexRGB('#2a2d5a');  // 유리 창살 (1층은 가로 창틀도)
    const item = roomHash(Math.floor(lu / 3) + shop * 11, 3);       // 진열된 물건 (어두운 그림자)
    if (v >= b - 4 && item < 0.5 && lu % 3 !== 2) return shade(glow, 0.45);
    return shade(glow, 0.5 + 0.35 * ((v - a) / (b - a)));
  }
  return hexRGB((v - a) % 2 ? '#1a1844' : '#1e1c4c');               // 닫힌 가게 (셔터)
}

// 넥서스 아케이드의 움직이는 부분 (뒷벽): 큰 전광판 화면 + 난간 불빛이 흘러가요
function drawArcadeLive(d, t) {
  const sc = ARCADE_SCREEN;
  const x0 = BACK.x0 + sc.u0 + 1;
  const y0 = BACK.y0 + sc.v0 + 1;
  const w = sc.u1 - sc.u0 - 1;
  const h = sc.v1 - sc.v0 - 1;
  const sky = ['#2a1a6e', '#3d2084', '#552696', '#6e2ca4', '#8a34ae', '#a63cb4', '#c044b4', '#d95ab8', '#e870c0'];
  for (let y = 0; y < h; y += 1) d.r(x0, y0 + y, w, 1, sky[Math.min(sky.length - 1, y)]);
  for (let x = 0; x < w; x += 1) {
    d.p(x0 + x, y0 + Math.round(3 + 2 * Math.sin(x / 5 + t * 2.4)), '#7ee8ff');   // 청록 물결
    if (x % 3 === 2) continue;
    const bar = Math.floor(roomHash(Math.floor(x / 3), Math.floor(t * 5)) * 4);   // 소리에 맞춰 뛰는 막대
    for (let k = 0; k < bar; k += 1) d.p(x0 + x, y0 + h - 1 - k, k === bar - 1 ? '#ffffff' : '#ffb8ec');
  }
  const scan = Math.floor(t * 6) % (h + 6);
  if (scan < h) d.r(x0, y0 + scan, w, 1, 'rgba(255,255,255,0.18)');
  for (const r of ARCADE_RAILS) {
    for (let u = 0; u <= BACK.x1 - BACK.x0; u += 2) {
      if ((u / 2 + Math.floor(t * 4)) % 6 === 0) d.p(BACK.x0 + u, BACK.y0 + r + 1, '#9aa3e0');
    }
  }
}

// 레졸루션 광장 야경의 옆벽: 광장을 둘러싼 가까운 빌딩 외벽
// (depth: 뒷벽 모서리에서 앞쪽으로 몇 칸, v: 위에서 몇 칸) — 분홍 격자 외벽 · 촘촘한 창문 · 청록 글자 홀로 간판 빌딩
function facadeColor(depth, v, left) {
  const seg = Math.floor(depth / 21) + (left ? 0 : 40);
  const local = depth % 21;
  const kind = roomHash(seg, 9);
  const roof = 2 + Math.floor(roomHash(seg, 3) * 9);                 // 빌딩 꼭대기 줄
  if (v < roof) return hexRGB(panoSky(v / 50, depth, v));             // 꼭대기 위는 하늘
  if (local === 20) return hexRGB('#0b0a26');                          // 빌딩 사이 틈
  if (v === roof) return hexRGB('#4048a0');                            // 옥상 테두리
  if (local === 0) return hexRGB(kind < 0.5 ? '#3fe0ff' : '#ff45c8');   // 모서리 네온 띠
  if (v >= 53) {                                                       // 1층 가게
    if (v === 53) return hexRGB('#a855f7');
    if (v >= 60) return hexRGB('#0b0a26');
    if ((local + v) % 6 === 0) return hexRGB('#e0e7ff');
    return hexRGB(roomHash(local + seg * 3, 1) < 0.3 ? '#f9a8d4' : '#3b3a8a');
  }
  const fv = v - roof - 1;
  if (kind < 0.45) {                                                   // 분홍 격자 외벽
    if ((local - 1) % 4 === 3 || fv % 3 === 2) return hexRGB('#1a1442');
    const k = roomHash(Math.floor((local - 1) / 4) + seg * 13, Math.floor(fv / 3));
    return hexRGB(k < 0.2 ? '#f472d0' : k < 0.65 ? '#b8329a' : '#5e1a55');
  }
  if (kind < 0.8) {                                                    // 촘촘한 창문 불빛
    if (fv % 3 === 1 && local % 2 === 0) {
      const k = roomHash(local + seg * 7, v);
      return hexRGB(k < 0.45 ? '#a9c4ff' : k < 0.7 ? '#e3ecff' : k < 0.8 ? '#7ee8ff' : '#1f2462');
    }
    return hexRGB('#1f2462');
  }
  if (fv > 4 && fv < 34 && local > 4 && local < 16) {                  // 청록 글자 홀로 간판 (좌우 대칭 무늬)
    const gx = local - 5;
    const gy = fv - 5;
    if (gx === 0 || gx === 10) return hexRGB('#2fb8d8');
    if (gy % 7 === 6) return hexRGB('#0f3a4a');
    const mx = Math.min(gx - 1, 9 - gx);
    return hexRGB(roomHash(mx + Math.floor(gy / 7) * 17 + seg, Math.floor((gy % 7) / 2)) < 0.42 ? '#5ee9f7' : '#0f3a4a');
  }
  return hexRGB('#181a4e');
}

// 뒷벽 한 칸 색 (u, v: 뒷벽 안에서의 자리)
function wallColor(style, u, v) {
  if (style === 'grid') {
    if (u % 30 === 0 || v % 30 === 0) return hexRGB('#6d28d9');
    if (u % 10 === 0 || v % 10 === 0) return hexRGB('#2a1d66');
    return hexRGB('#0f0c2e');
  }
  if (style === 'arena') return arenaWallColor(u, v);
  if (style === 'arcade') return arcadeWallColor(u, v);
  if (style === 'glass') return hexRGB(PANO_SKY[0]);  // 야경은 움직이니까 그릴 때마다 위에 그려요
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
  const base = { grid: '#100c2e' }[style] || '#17143c';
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
  return { u, v, sx, depth, left };
}

// 옆벽 한 칸 색 (콜로세움 · 아케이드는 뒷벽과 같은 무늬를 조금 어둡게, 야경은 가까운 빌딩 외벽, 나머지는 패널 줄무늬)
function sideWallColor(style, x, y) {
  if (style === 'arena' || style === 'arcade' || style === 'glass') {
    const { u, v, sx, depth, left } = sideToWall(x, y);
    const k = sx / (BACK.x0 - 1);
    if (style === 'arena') return shade(arenaWallColor(u, v), 0.7 + 0.22 * k);
    if (style === 'arcade') return shade(arcadeWallColor(u, v), 0.62 + 0.32 * k);
    return shade(facadeColor(depth, v, left), 0.58 + 0.38 * k);
  }
  return sideColor(style, x < BACK.x0 ? x : ROOM_W - 1 - x, y);
}

// 천장 한 칸 색
function ceilingColor(wall, x, y) {
  // 콜로세움은 지붕이 없어서 저녁 하늘
  if (wall === 'arena') return hexRGB(['#2a1f4a', '#3a2758', '#4e3064', '#66396c'][Math.min(3, Math.floor(y / 3))]);
  // 레졸루션 광장: 탁 트인 하늘 + 머리 위를 지나는 공중 다리 (밑면에 점 불빛, 아래로 청록 빛)
  if (wall === 'glass') {
    if (y >= 3 && y <= 4) return hexRGB('#0d0b28');
    if (y === 5) return hexRGB(x % 3 === 0 ? '#e3ecff' : '#2a2f6e');
    if (y === 6) return hexRGB('#1d5a8a');
    return hexRGB(y < 3 ? '#110c36' : panoSky(0, x, y));
  }
  // 넥서스 아케이드: 어두운 천장에 점 불빛 줄
  if (wall === 'arcade') return hexRGB((y === 3 || y === 7 || y === 10) && x % 3 === 0 ? '#c9d2ff' : '#0a0920');
  return y < 3 ? hexRGB('#07061a') : hexRGB('#0d0b2a');
}

// 바닥 한 칸 색
function floorColor(style, x, y) {
  const [L, R] = floorSpan(y);
  const s = (x - L) / Math.max(1, R - L);
  const band = FLOOR_ROWS.findIndex((r, i) => y >= r && y < (FLOOR_ROWS[i + 1] ?? 999));
  const row = FLOOR_ROWS.indexOf(y);
  const onRow = row >= 0;
  const near = (y - FLOOR_TOP) / (ROOM_H - 1 - FLOOR_TOP);  // 0 뒤 → 1 앞
  // 앞으로 퍼지는 세로줄 (n칸으로 나눠요)
  const radial = (n) => x > L && Math.floor(s * n) !== Math.floor(((x - 1 - L) / Math.max(1, R - L)) * n);
  // 앞으로 퍼지는 세로줄 하나 (s 자리)
  const lineAt = (k) => x === L + Math.round((R - L) * k);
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
  if (style === 'plaza') {
    // 레졸루션 광장 돌바닥: 푸른 회색 돌판, 한 줄 건너 보라 빛띠 (빛띠 바로 앞은 보랏빛이 번져요)
    if (onRow) return hexRGB(row % 2 ? '#1f2136' : radial(8) ? '#f0d9ff' : '#a855f7');
    if (radial(8)) return hexRGB('#23253c');
    const n = roomHash(Math.floor(s * 8) + band * 31, band + 3);
    const stone = shade(hexRGB(n > 0.66 ? '#3d4060' : n > 0.33 ? '#373a57' : '#33354f'), 0.85 + near * 0.2);
    if (band % 2 === 0 && y === FLOOR_ROWS[band] + 1) return mix(stone, hexRGB('#a855f7'), 0.35);
    if (roomHash(x * 3, y) < 0.03) return mix(stone, hexRGB('#ffffff'), 0.15);  // 반짝이는 돌 알갱이
    return stone;
  }
  if (style === 'stein') {
    // 네온 슈타인 바닥: 분홍빛 안개가 내려앉은 보라 바닥, 빛나는 격자 줄
    if (onRow) return hexRGB(row % 2 ? '#c084fc' : '#f0abfc');
    if (radial(10)) return hexRGB('#a855f7');
    const base = mix(hexRGB('#8a3fae'), hexRGB('#4a2478'), near);
    if (roomHash(x, y * 3) < 0.04) return mix(base, hexRGB('#f5d0fe'), 0.45);
    return base;
  }
  if (style === 'carpet') {
    const cl = L + Math.round((R - L) * 0.36);
    const cr = L + Math.round((R - L) * 0.64);
    if (x === cl || x === cr) return hexRGB('#e0b040');
    if (x > cl && x < cr) return hexRGB(roomHash(x, y * 3) < 0.08 ? '#3e2272' : '#4c2a8a');
    if (onRow || radial(6)) return hexRGB('#120e38');
    return shade(hexRGB('#1e1856'), 0.8 + (y - FLOOR_TOP) / 110);
  }
  // gloss: 매끈한 남보라 광장 바닥 — 큰 타일, 한 줄 건너 보라 빛띠(줄이 만나는 곳은 반짝),
  // 가운데엔 탑으로 가는 청록 두 줄, 뒷벽 쪽엔 도시 불빛이 바닥에 비친 세로 빛
  if (onRow) {
    if (row % 2) return hexRGB('#2a2468');
    return hexRGB(radial(6) ? '#f0d9ff' : '#8b5cf6');
  }
  if (radial(6)) return hexRGB('#2a2468');
  if (lineAt(0.42) || lineAt(0.58)) return hexRGB(near < 0.5 ? '#1fb6d4' : '#22d3ee');
  if (y <= FLOOR_TOP + 1) return hexRGB('#4a1f6e');
  const base = shade(hexRGB('#221a5e'), 0.8 + near * 0.3);
  const streak = (x * 7) % 13;
  if (streak < 2 && near < 0.45) {
    const c = streak ? '#ff6fd6' : '#7ee8ff';
    return mix(base, hexRGB(c), 0.3 * (1 - near / 0.45));
  }
  if ((x + y * 3) % 41 === 0) return hexRGB('#30288a');
  return base;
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
        c = ceilingColor(wall, x, y);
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
  const edgeTop = { arena: '#d9bd88', glass: PANO_SKY[0], arcade: '#2a2d5a' }[wall] || '#3b3f9a';  // 천장과 벽이 만나는 선
  const edgeSide = { arena: '#a8875a', glass: '#0b0a26', arcade: '#0b0a26' }[wall] || '#26215e';  // 뒷벽 양쪽 모서리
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
  // 천장 빛줄 (하얀 빛 + 남보라 번짐, 양 끝은 분홍). 콜로세움 · 광장은 하늘이라, 아케이드는 점 불빛이라 없어요
  if (wall === 'arena' || wall === 'glass' || wall === 'arcade') return canvas;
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
    drawCityPano(d, cityPano('glass'), BACK.x0 + 1, BACK.y0 + 1, t);
    // 발코니 유리 난간: 반투명 유리 + 위에 하얀 점 불빛 줄 (불빛이 살랑살랑 흘러가요)
    const rx = BACK.x0 + 1;
    const rw = BACK.x1 - BACK.x0 - 1;
    const ry = BACK.y1 - 6;
    d.r(rx, ry + 1, rw, 5, 'rgba(150,200,255,0.14)');
    d.r(rx, ry, rw, 1, '#2a2f6e');
    for (let x = 0; x < rw; x += 2) d.p(rx + x, ry, (x / 2 + Math.floor(t * 4)) % 6 ? '#c9d2ff' : '#ffffff');
    for (let x = 9; x < rw; x += 20) d.r(rx + x, ry + 1, 1, 5, 'rgba(58,63,134,0.85)');
    d.r(BACK.x0, BACK.y1, BACK.x1 - BACK.x0 + 1, 1, RC.pink);
  } else if (st.wall === 'arcade') {
    drawArcadeLive(d, t);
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
