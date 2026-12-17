/* =========================================================
   miniroom.js — 홈 화면의 "미니룸"
   여름 바닷가 "코스타 델 솔"(파이널판타지14 동부 라노시아의 해변 휴양지) 풍경 한 장 위에
   바닷가 소품을 놓는 미니룸이에요. 소품은 파이널판타지14 하우징 가구 · 홍련제(여름 축제) 보상 · 림사 로민사 항구를 참고했어요
   (린넨 파라솔 · 비치 체어 · 섬 파라솔 테이블 · 홍련제 등롱 · 모그리 / 초코보 / 봄 튜브 · 비공정 · 리바이어선 …).
   풍경: 흰 모래 · 야자수 · 물 위 오두막 · 곶 위의 등대 · 노을 · 축제 줄 전구와 불꽃.
   하늘은 보는 사람 컴퓨터의 시계를 따라 일출 · 낮 · 일몰 · 밤으로 바뀌고, 밤엔 소품도 같이 어두워져요 (불빛만 환하게).
   전부 도트(픽셀)로 그린 팬 그림이에요.
   (예전의 솔루션 나인 · 아르카디온 배경 · 바닥 · 소품과 나무 데크 바닥은 뺐어요.
    저장된 방이 예전 판이면 새 바닷가 방으로 바뀌고, 직접 올린 내 이미지는 그대로 옮겨 와요)

   · 방은 가로 188칸 × 세로 112칸짜리 작은 그림이에요. 화면에는 한 칸을 정수 배로 키워서 또렷하게 보여 줘요.
   · 소품은 꾸미기 모드에서 골라 넣고, 방 안에서 끌어서 옮겨요.
     "뒤쪽 하늘 · 바다" 소품(연 · 비공정 · 범선 · 리바이어선 등)은 풍경 안쪽에, 나머지는 앞쪽 모래사장 위에 놓여요.
   · 저장은 site_data 표의 'miniroom' 이름으로 돼요 (script.js의 saveLater 같은 걸 빌려 써요).
   · 이 파일은 script.js보다 먼저 읽혀요. 그래서 맨 바깥에서는 script.js의 것을 바로 쓰지 않고,
     함수가 불릴 때(홈페이지가 다 열린 뒤)만 써요.
   ========================================================= */

const ROOM_W = 188;  // 홈 칸(꾸미기 모드에서도)에 3배로 쏙 들어가는 크기
const ROOM_H = 112;
const BACK = { x0: 34, y0: 12, x1: ROOM_W - 1 - 34, y1: 73 };  // 뒤쪽 풍경 칸 (하늘 · 바다 소품을 놓는 곳, 끝 칸까지 포함)
const FLOOR_TOP = BACK.y1 + 1;                      // 앞쪽 모래사장(바닥 소품을 놓는 곳)이 시작하는 줄
// 방이 크게 바뀌면 이 숫자를 올려요. 저장된 방의 판(v)이 다르면 새 처음 방으로 바꿔서 보여 줘요
const ROOM_VERSION = 3;  // 3: 코스타 델 솔 바닷가 방

// 꾸미기 모드에서 고른 소품을 두르는 반짝이는 점선 색
const RC = { k0: '#08071a', yel: '#fde047' };

// 늘 같은 "무작위" 수 (0 이상 1 미만). 같은 값을 넣으면 늘 같은 수가 나와서 그림이 매번 똑같아요
function roomHash(a, b = 0) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ---------- 3×5 도트 글자 (표지판 · 간판) ---------- */
const ROOM_FONT = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
  ':': ['.', '#', '.', '#', '.'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['###', '#..', '#..', '#..', '###'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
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

/* ---------- 소품 그리기 도우미 ---------- */

// 모래 위 그림자 (납작한 타원, 한가운데 cx · cy)
function sandShadow(d, cx, cy, rx, ry = 0, a = 0.26) {
  for (let y = -ry; y <= ry; y += 1) {
    const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 1)) ** 2)));
    d.r(Math.round(cx - hw), cy + y, hw * 2 + 1, 1, `rgba(110,78,36,${a})`);
  }
}

// 채운 타원: 칸마다 each(x, y, nx, ny)를 불러요 (nx · ny: 가운데에서 -1~1)
function fillOval(cx, cy, rx, ry, each) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      if (nx * nx + ny * ny <= 1) each(x, y, nx, ny);
    }
  }
}

// 색을 k배로 어둡게 (rgb 글자로)
const dimHex = (hex, k) => `rgb(${shade(hexRGB(hex), k).join(',')})`;

// 해가 진 뒤인지 (불빛 소품이 환하게 빛나요). env가 없으면(꾸미기 칸 견본) 낮으로 봐요
const roomDark = (env) => env?.time === 'night' || env?.time === 'dusk';

// 일렁이는 불꽃 (cx: 가운데, by: 맨 아래 줄, size: 키). 세 가지 모양을 번갈아 보여 줘요
function drawFlame(d, t, cx, by, size, seed = 0) {
  const frame = Math.floor(t * 7 + seed) % 3;
  const lean = [0, 1, -1][frame];
  for (let i = 0; i < size; i += 1) {
    const k = i / size;                                    // 0 아래 → 1 꼭대기
    const hw = Math.max(0, Math.round((size * 0.34) * Math.sin(Math.PI * (0.25 + k * 0.75)) - k * 0.6));
    const x = cx + Math.round(lean * k * k * 1.5);
    const y = by - i;
    d.r(x - hw, y, hw * 2 + 1, 1, '#ff9a3c');
    if (hw >= 1) d.r(x - hw + 1, y, hw * 2 - 1, 1, k > 0.8 ? '#ff9a3c' : '#ffd84a');
    if (hw >= 2 && k < 0.6) d.r(x - hw + 2, y, hw * 2 - 3, 1, '#fff3a8');
  }
  d.p(cx + lean, by - size, '#ffc07a');
}

// 불빛 둘레에 번지는 동그란 빛 (해가 진 뒤에만)
function glowHalo(d, cx, cy, r, rgb, a) {
  for (let y = -r; y <= r; y += 1) {
    for (let x = -r; x <= r; x += 1) {
      const dd = Math.hypot(x, y) / r;
      if (dd <= 1) d.p(cx + x, cy + y, `rgba(${rgb},${(a * (1 - dd)).toFixed(3)})`);
    }
  }
}

// 줄무늬 파라솔 (모래 위 그림자 · 나무 기둥 · 물결 가장자리). colors: [가 색, 나 색], 색마다 [기본, 꼭대기 빛, 오른쪽 그늘, 가장자리 그늘, 물결 끝]
const PARASOL_PINK = [['#ff7aa2', '#ffa0bf', '#d94f80', '#d94f80', '#c2406f'], ['#fff8ec', '#ffffff', '#e2d4bc', '#d9cbb2', '#c9bca4']];
const PARASOL_TEAL = [['#5fe0d0', '#b8fff6', '#24b3a8', '#24b3a8', '#137a74'], ['#ffd84a', '#fff3a8', '#e8a92a', '#e8a92a', '#b0761c']];
function drawParasol(d, [a, b]) {
  sandShadow(d, 12, 34, 12, 1, 0.24);
  d.r(13, 33, 5, 1, '#d6b67c');                                // 모래 둔덕
  d.r(15, 11, 1, 23, '#d9a066'); d.r(16, 11, 1, 23, '#8a5a34');  // 기둥
  const cx = 15.5;
  const panelOf = (x, y) => Math.floor((Math.atan2(x - cx, 15 - y) + Math.PI / 2) / (Math.PI / 8));
  for (let y = 2; y <= 12; y += 1) {
    const dy = (y - 12.5) / 11;
    const hw = 14.6 * Math.sqrt(Math.max(0, 1 - dy * dy));
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x += 1) {
      const c = panelOf(x, y) % 2 === 0 ? a : b;
      d.p(x, y, y === 12 ? c[3] : x - cx > 6 ? c[2] : y <= 4 ? c[1] : c[0]);
    }
  }
  for (let x = 2; x <= 29; x += 1) if ((x + 1) % 4 < 2) d.p(x, 13, (panelOf(x, 12) % 2 === 0 ? a : b)[4]);  // 물결 가장자리
  d.r(14, 1, 3, 1, '#eadfcc'); d.p(15, 0, '#8a5a34'); d.p(16, 0, '#8a5a34');  // 꼭지
}

// 홍련제 등롱의 둥근 종이 등롱 두 개 (lit: 해가 진 뒤 불 켜진 모습)
function drawPaperLanterns(d, t, lit) {
  const sway = Math.round(Math.sin(t * 1.6) * 0.6);
  [[8, 6, '#ff9a3c', '#ffc07a', '#d9661c'], [15, 9, '#ffd84a', '#fff3a8', '#e8a92a']].forEach(([cx, top, c, cl, cd], i) => {
    const sx = cx + (i ? -sway : sway);
    if (!lit) d.r(cx, 4, 1, top - 4, '#3d2a1a');
    d.r(sx - 2, top, 5, 1, '#3d2a1a');
    fillOval(sx, top + 4, 3, 3.4, (x, y, nx) => {
      const rib = (y - top) % 2 === 0;
      if (lit) d.p(x, y, rib ? c : nx < -0.3 ? '#fff8e0' : cl);
      else d.p(x, y, rib ? cd : nx < -0.4 ? cl : c);
    });
    d.r(sx - 2, top + 8, 5, 1, '#3d2a1a');
    d.p(sx, top + 9, cd);
  });
}

// 홍련제 망루 발판 아래 매단 작은 등롱 두 개
function drawTowerLanterns(d, lit) {
  [7, 18].forEach((x) => {
    d.p(x, 17, '#3d2a1a');
    d.r(x - 1, 18, 3, 3, lit ? '#ffc07a' : '#ff9a3c');
    d.p(x - 1, 18, lit ? '#fff3c8' : '#ffc07a');
    d.r(x - 1, 20, 3, 1, lit ? '#ffd9a8' : '#d9661c');
    d.p(x, 21, '#3d2a1a');
  });
}

/* ---------- 소품 ----------
   코스타 델 솔 바닷가에 어울리는 여름 소품이에요. 파이널판타지14의 하우징 가구 · 섬 생활 가구 ·
   홍련제(여름 축제 "문파이어 페어") 보상 · 림사 로민사 항구 분위기를 참고했어요 (이름만 참고, 그림은 새로 그린 팬 그림).
   layer: wall(뒤쪽 하늘 · 바다에 띄우기) · floor(모래 위에 두기) · rug(모래에 깔기, 늘 맨 아래)
   flip: false 이면 좌우로 안 뒤집혀요 (글자가 있거나 좌우가 똑같은 것)
   draw(d, t, it, env): 소품 그리기 (env.time: dawn · day · dusk · night — 밤엔 소품도 같이 어두워져요)
   glow(d, t, it, env): 밤에도 어두워지지 않는 불빛 (횃불 · 모닥불 · 줄 전구). 소품을 그린 뒤 맨 위에 그려요
   (꾸미기 칸에서는 ROOM_PICK_ORDER 순서로, 놓는 곳마다 나눠서 나와요) */
const ROOM_ITEMS = {
  parasol: {
    // 린넨 파라솔 (하우징 가구 "린넨 파라솔" 참고): 분홍 · 크림 줄무늬, 가장자리는 물결 모양
    name: '린넨 파라솔', layer: 'floor', w: 30, h: 36, flip: true,
    draw(d) {
      drawParasol(d, PARASOL_PINK);
    },
  },
  lounger: {
    // 비치 체어 (하우징 가구 "비치 체어" 참고: 모래가 닿지 않게 높인 줄무늬 선베드) — 나무 틀, 등받이를 비스듬히 세웠어요 + 청록 줄무늬 쿠션 · 노란 베개 · 개어 둔 분홍 수건
    name: '비치 체어', layer: 'floor', w: 32, h: 16, flip: true,
    draw(d) {
      sandShadow(d, 18, 15, 14, 0, 0.26);
      d.r(10, 11, 2, 4, '#8a5a34'); d.r(27, 11, 2, 4, '#8a5a34');   // 다리
      d.r(10, 11, 1, 4, '#b47c4a'); d.r(27, 11, 1, 4, '#b47c4a');
      d.r(5, 9, 1, 6, '#8a5a34');                                   // 등받이 받침
      d.r(8, 10, 23, 1, '#d9a066'); d.r(8, 11, 23, 1, '#8a5a34');   // 나무 틀
      for (let x = 9; x <= 30; x += 1) {                            // 앉는 쿠션
        const stripe = Math.floor((x - 9) / 2) % 2 === 0;
        d.p(x, 8, stripe ? '#5fe0d0' : '#ffffff');
        d.p(x, 9, stripe ? '#24b3a8' : '#e2d4bc');
      }
      for (let i = 0; i <= 7; i += 1) {                             // 등받이 쿠션
        const x = 2 + i;
        const y = 1 + i;
        const stripe = Math.floor(i / 2) % 2 === 0;
        d.p(x, y, stripe ? '#5fe0d0' : '#ffffff');
        d.p(x + 1, y, stripe ? '#5fe0d0' : '#ffffff');
        d.p(x + 2, y, stripe ? '#24b3a8' : '#e2d4bc');
        if (y < 8) d.p(x + 3, y, '#8a5a34');
      }
      d.r(1, 0, 3, 2, '#ffd84a'); d.p(3, 1, '#e8a92a'); d.p(1, 0, '#fff3a8');  // 베개
      d.r(22, 6, 6, 1, '#ffb3c7'); d.r(22, 7, 6, 1, '#ff7aa2');      // 개어 둔 수건
    },
  },
  towel: {
    // 모래에 펼쳐 둔 줄무늬 비치 타월 (양 끝에 술)
    name: '비치 타월', layer: 'rug', w: 28, h: 9, flip: true,
    draw(d) {
      const bands = ['#ff7aa2', '#fff8ec', '#5fe0d0', '#fff8ec', '#ffd84a', '#fff8ec'];
      for (let y = 0; y < 8; y += 1) {
        const x0 = Math.round(4 - y * 0.5);
        for (let i = 0; i < 23; i += 1) {
          let c = bands[Math.floor(i / 3) % bands.length];
          if (y === 0) c = `rgb(${mix(hexRGB(c), [255, 255, 255], 0.35).join(',')})`;
          else if (y === 7) c = dimHex(c, 0.82);
          d.p(x0 + i, y, c);
        }
        if (y % 2 === 0) { d.p(x0 - 1, y, '#eadfcc'); d.p(x0 + 23, y, '#eadfcc'); }  // 술
      }
      d.r(1, 8, 23, 1, 'rgba(110,78,36,0.22)');
    },
  },
  swimRing: {
    // 분홍 · 하양 튜브 (모래 위에 눕혀 놓았어요)
    name: '튜브', layer: 'rug', w: 18, h: 9, flip: false,
    draw(d) {
      sandShadow(d, 9, 8, 8, 0, 0.2);
      fillOval(8.5, 3.8, 8.4, 3.9, (x, y, nx, ny) => {
        if ((nx * 8.4 / 4.2) ** 2 + (ny * 3.9 / 1.5) ** 2 <= 1) return;   // 가운데 구멍 (모래가 보여요)
        const ang = Math.atan2(ny, nx);
        const pink = Math.floor((ang + Math.PI) / (Math.PI / 3)) % 2 === 0;
        let c = pink ? '#ff7aa2' : '#fff8ec';
        if (ny > 0.45) c = pink ? '#d94f80' : '#d9cbb2';
        else if (ny < -0.55 && nx < 0.2) c = pink ? '#ffb3c7' : '#ffffff';
        d.p(x, y, c);
      });
    },
  },
  beachBall: {
    // 비치볼: 가끔 통 튀어 올라요
    name: '비치볼', layer: 'floor', w: 10, h: 13, flip: false,
    draw(d, t) {
      const p = (t % 2.6) / 2.6;
      const hop = p < 0.28 ? Math.round(Math.sin((p / 0.28) * Math.PI) * 3) : 0;
      sandShadow(d, 5, 12, hop ? 3 : 4, 0, hop ? 0.16 : 0.26);
      const cy = 7 - hop;
      const cols = ['#ff7aa2', '#ffffff', '#ffd84a', '#ffffff', '#5fe0d0', '#ffffff'];
      fillOval(4.5, cy + 0.5, 4.5, 4.5, (x, y, nx, ny) => {
        const seg = Math.floor(((Math.atan2(nx, -ny) + Math.PI) / (Math.PI * 2)) * 6) % 6;
        let c = cols[seg];
        if (nx * nx + ny * ny < 0.08) c = '#ffffff';
        else if (nx + ny > 0.95) c = dimHex(c, 0.8);
        d.p(x, y, c);
      });
      d.p(2, cy - 2, '#ffffff'); d.p(3, cy - 3, '#ffffff');        // 반짝
    },
  },
  sandcastle: {
    // 모래성: 탑 두 개 · 가운데 성채 · 아치 문 · 작은 깃발, 조개 장식
    name: '모래성', layer: 'floor', w: 24, h: 22, flip: true,
    draw(d, t) {
      sandShadow(d, 12, 21, 11, 0, 0.24);
      const sand = (x, y, base) => {
        const n = roomHash(x * 7, y * 3);
        d.p(x, y, n < 0.12 ? '#c49d63' : n > 0.93 ? '#f4e2b8' : base);
      };
      for (let y = 17; y <= 20; y += 1) {                           // 바닥 둔덕
        const inset = 20 - y;
        for (let x = 1 + inset; x <= 22 - inset; x += 1) sand(x, y, y === 17 ? '#e8cf9a' : '#d6b67c');
      }
      const tower = (x0, x1, top) => {
        for (let y = top; y <= 17; y += 1) {
          for (let x = x0; x <= x1; x += 1) sand(x, y, x === x0 ? '#f4e2b8' : x === x1 ? '#c49d63' : '#e8cf9a');
        }
        for (let x = x0; x <= x1; x += 2) d.r(x, top - 2, 1, 2, x === x1 ? '#c49d63' : '#e8cf9a');  // 성가퀴
      };
      tower(7, 16, 9);                                              // 가운데 성채
      tower(2, 6, 5);                                               // 왼쪽 탑
      tower(17, 21, 7);                                             // 오른쪽 탑
      d.r(10, 14, 4, 4, '#a8834e'); d.r(11, 13, 2, 1, '#a8834e');   // 아치 문
      d.r(4, 9, 1, 2, '#a8834e'); d.r(19, 11, 1, 2, '#a8834e');     // 창
      d.p(9, 11, '#ffb3c7'); d.p(14, 11, '#ffb3c7'); d.p(3, 14, '#fff8ec'); d.p(20, 15, '#fff8ec');  // 조개
      d.r(4, 0, 1, 3, '#8a5a34');                                   // 깃대
      const wave = Math.floor(t * 4) % 2;
      d.r(5, 0, 3, 1, '#5fe0d0'); d.r(5, 1, 2, 1, '#24b3a8');
      d.p(8, wave, '#5fe0d0');
    },
  },
  bucket: {
    // 청록 모래 양동이 + 노란 삽
    name: '양동이와 삽', layer: 'floor', w: 16, h: 13, flip: true,
    draw(d) {
      sandShadow(d, 7, 12, 7, 0, 0.24);
      for (let y = 4; y <= 11; y += 1) {
        const inset = Math.floor((y - 4) / 4);
        for (let x = 1 + inset; x <= 10 - inset; x += 1) {
          d.p(x, y, x <= 2 + inset ? '#b8fff6' : x >= 9 - inset ? '#24b3a8' : '#5fe0d0');
        }
      }
      d.r(1, 4, 10, 1, '#b8fff6'); d.r(2, 5, 8, 1, '#d6b67c');      // 가장자리 · 안에 든 모래
      d.r(2, 8, 8, 1, '#fff8ec');                                   // 하얀 줄
      [[1, 3], [2, 2], [3, 1], [4, 1], [5, 0], [6, 0], [7, 1], [8, 1], [9, 2], [10, 3]]
        .forEach(([x, y]) => d.p(x, y, '#eadfcc'));                 // 손잡이
      d.r(13, 0, 1, 8, '#ffd84a'); d.r(12, 0, 3, 1, '#e8a92a');      // 삽 손잡이
      d.r(12, 8, 3, 3, '#e8a92a'); d.p(13, 8, '#ffd84a');           // 삽날 (모래에 꽂혔어요)
      d.r(11, 11, 5, 1, '#d6b67c');
    },
  },
  surfboard: {
    // 모래에 꽂아 둔 서핑보드 (청록 테두리 · 분홍 띠)
    name: '서핑보드', layer: 'floor', w: 10, h: 32, flip: true,
    draw(d) {
      sandShadow(d, 7, 31, 4, 0, 0.26);
      const cx = 4.5;
      for (let y = 0; y <= 28; y += 1) {
        const hw = y <= 12 ? 0.6 + 3.4 * Math.sqrt(y / 12) : 4;
        const x0 = Math.round(cx - hw);
        const x1 = Math.round(cx + hw) - 1;
        for (let x = x0; x <= x1; x += 1) {
          let c = '#fff8ec';
          if (x === x0) c = '#24b3a8';
          else if (x === x1) c = '#137a74';
          else if (x === x0 + 1) c = '#ffffff';
          else if (y >= 9 && y <= 11) c = '#ff7aa2';
          else if (x === Math.round(cx) && y > 2) c = '#e2d4bc';
          d.p(x, y, c);
        }
      }
      d.r(1, 28, 8, 2, '#d6b67c'); d.r(2, 27, 6, 1, '#e8cf9a');      // 모래 둔덕
    },
  },
  cooler: {
    // 하늘색 아이스박스 (하얀 뚜껑 · 손잡이)
    name: '아이스박스', layer: 'floor', w: 16, h: 13, flip: true,
    draw(d) {
      sandShadow(d, 8, 12, 7, 0, 0.26);
      d.r(1, 4, 14, 8, '#7cc8f0');
      d.r(1, 4, 1, 8, '#cdeeff'); d.r(12, 4, 3, 8, '#3a8fd0');
      d.r(1, 11, 14, 1, '#245f9a');
      d.r(1, 2, 14, 2, '#ffffff'); d.r(12, 2, 3, 2, '#eadfcc');      // 뚜껑
      d.r(1, 4, 14, 1, '#c9bca4');
      d.r(6, 0, 4, 1, '#245f9a'); d.p(5, 1, '#245f9a'); d.p(10, 1, '#245f9a');  // 손잡이
      d.r(7, 5, 2, 2, '#fff8ec');                                   // 걸쇠
      d.p(4, 8, '#ffd84a'); d.p(3, 8, '#fff3a8'); d.p(5, 8, '#fff3a8'); d.p(4, 7, '#fff3a8'); d.p(4, 9, '#fff3a8');  // 별 스티커
    },
  },
  drinkTable: {
    // 동그란 나무 탁자 위 코코넛 음료 (분홍 빨대 · 작은 우산) 와 노을빛 열대 음료 (파인애플 조각)
    name: '열대 음료 탁자', layer: 'floor', w: 16, h: 21, flip: true,
    draw(d) {
      sandShadow(d, 8, 20, 6, 0, 0.26);
      d.r(7, 13, 2, 6, '#8a5a34'); d.r(7, 13, 1, 6, '#b47c4a');      // 다리
      d.r(4, 19, 8, 1, '#8a5a34');
      fillOval(7.5, 11, 7.4, 2, (x, y, nx, ny) => d.p(x, y, ny > 0.4 ? '#8a5a34' : ny < -0.3 ? '#e6b27a' : '#d9a066'));
      // 코코넛 음료
      fillOval(3.5, 8.5, 2.6, 2.4, (x, y, nx, ny) => d.p(x, y, ny < -0.5 ? '#fff8ec' : nx > 0.3 ? '#4a2e18' : '#6b4423'));
      d.p(4, 5, '#ff7aa2'); d.p(5, 4, '#ff7aa2'); d.p(5, 3, '#ff7aa2');   // 빨대
      d.r(1, 3, 4, 1, '#ffd84a'); d.r(2, 2, 2, 1, '#ffd84a'); d.p(3, 4, '#c9bca4');  // 작은 우산
      // 열대 음료 (잔)
      for (let y = 4; y <= 10; y += 1) {
        const c = y <= 5 ? '#ffd84a' : y <= 7 ? '#ffc07a' : '#ff9a3c';
        d.r(10, y, 3, 1, c);
        d.p(9, y, 'rgba(255,255,255,0.75)'); d.p(13, y, 'rgba(200,220,235,0.8)');
      }
      d.r(10, 3, 3, 1, 'rgba(255,255,255,0.6)');
      d.r(14, 2, 1, 3, '#ffd84a'); d.p(13, 2, '#8be07a');            // 파인애플 조각 · 잎
      d.p(11, 1, '#5fe0d0'); d.p(11, 2, '#5fe0d0'); d.p(11, 3, '#5fe0d0');  // 빨대
    },
  },
  tikiTorch: {
    // 대나무 티키 횃불: 불꽃이 일렁이고, 해가 지면 둘레가 환해져요
    name: '티키 횃불', layer: 'floor', w: 9, h: 32, flip: false,
    draw(d) {
      sandShadow(d, 5, 31, 3, 0, 0.26);
      for (let y = 11; y <= 30; y += 1) {
        const node = (y - 11) % 6 === 5;
        d.r(3, y, 3, 1, node ? '#8a5a34' : '#d9a066');
        if (!node) { d.p(3, y, '#f0c690'); d.p(5, y, '#b08a3e'); }
      }
      for (let y = 6; y <= 10; y += 1) {                            // 엮은 횃불 머리
        const hw = y === 10 ? 1 : 2;
        for (let x = 4 - hw; x <= 4 + hw; x += 1) d.p(x, y, (x + y) % 2 ? '#7a5a26' : '#b08a3e');
      }
      d.r(2, 6, 5, 1, '#d9b15c');
    },
    glow(d, t, it, env) {
      if (roomDark(env)) glowHalo(d, 4, 3, 7, '255,190,110', 0.32);
      drawFlame(d, t, 4, 5, 6, it?.x || 0);
    },
  },
  bonfire: {
    // 캠프파이어 (아웃도어 가구 "캠프파이어" 참고): 돌로 두른 모닥불 — 통나무 두 개 위로 불꽃이 일렁이고 불티가 올라가요
    name: '캠프파이어', layer: 'floor', w: 20, h: 22, flip: false,
    draw(d) {
      sandShadow(d, 10, 20, 9, 1, 0.22);
      fillOval(10, 18, 8, 2.2, (x, y) => d.p(x, y, '#4a3a2e'));    // 재
      for (let k = 0; k < 14; k += 1) {                             // 둘레 돌
        const a = (k / 14) * Math.PI * 2;
        const x = Math.round(10 + Math.cos(a) * 8.6);
        const y = Math.round(18 + Math.sin(a) * 2.6);
        d.r(x - 1, y, 2, 1, k % 2 ? '#9aa3ad' : '#7d8792');
        d.p(x, y - 1, y < 18 ? '#b9c1c9' : '#9aa3ad');
      }
      for (let i = 0; i < 11; i += 1) {                             // 엇갈린 통나무
        d.r(4 + i, 18 - Math.round(i * 0.45), 2, 1, '#8a5a34');
        d.r(15 - i, 18 - Math.round(i * 0.45), 2, 1, '#6b4423');
      }
      d.p(4, 18, '#d9a066'); d.p(16, 18, '#d9a066');
    },
    glow(d, t, it, env) {
      if (roomDark(env)) glowHalo(d, 10, 11, 12, '255,170,90', 0.3);
      drawFlame(d, t, 10, 16, 11, it?.x || 0);
      drawFlame(d, t, 7, 16, 6, 1 + (it?.x || 0));
      drawFlame(d, t, 13, 16, 7, 2 + (it?.x || 0));
      for (let k = 0; k < 3; k += 1) {                              // 불티
        const ph = (t * 0.9 + k / 3) % 1;
        d.p(10 + Math.round(Math.sin(t * 3 + k * 2) * 2), 4 - Math.round(ph * 4) + (k === 1 ? 1 : 0), `rgba(255,214,120,${(1 - ph).toFixed(2)})`);
      }
    },
  },
  hammock: {
    // 나무 기둥 두 개 사이에 건 줄무늬 해먹 (바람에 살랑 흔들려요)
    name: '해먹', layer: 'floor', w: 46, h: 28, flip: true,
    draw(d, t) {
      sandShadow(d, 23, 27, 19, 0, 0.22);
      [[2, '#b47c4a'], [41, '#8a5a34']].forEach(([x, c]) => {
        d.r(x, 2, 3, 25, c); d.r(x, 2, 1, 25, '#d9a066'); d.r(x + 2, 2, 1, 25, '#6b4423');
        d.r(x - 1, 1, 5, 1, '#6b4423');
        d.r(x - 1, 26, 5, 1, '#d6b67c');
      });
      const sway = Math.sin(t * 1.4);
      const bands = ['#5fe0d0', '#fff8ec', '#ffd84a', '#fff8ec', '#ff7aa2', '#fff8ec'];
      for (let x = 7; x <= 38; x += 1) {
        const s = (x - 7) / 31;
        const y0 = Math.round(9 + 8 * Math.sin(Math.PI * s) + sway * Math.sin(Math.PI * s));
        const c = bands[Math.floor((x - 7) / 3) % bands.length];
        d.p(x, y0, c === '#fff8ec' ? '#ffffff' : c);
        d.p(x, y0 + 1, c);
        d.p(x, y0 + 2, dimHex(c, 0.8));
        if (x % 2 === 0) d.p(x, y0 + 3, '#eadfcc');                // 술
      }
      [[5, 6], [6, 7], [6, 8]].forEach(([x, y]) => d.p(x, y, '#c9bca4'));     // 왼쪽 줄
      [[40, 6], [39, 7], [39, 8]].forEach(([x, y]) => d.p(x, y, '#c9bca4'));  // 오른쪽 줄
    },
  },
  tikiBar: {
    // 짚 지붕 비치 바: 대나무 카운터 · 선반의 알록달록한 병 · "BAR" 간판 · 처마 끝 줄 전구
    name: '비치 바', layer: 'floor', w: 42, h: 40, flip: false,
    draw(d) {
      sandShadow(d, 21, 39, 19, 0, 0.24);
      [[3, 13], [37, 13]].forEach(([x, y]) => {                     // 대나무 기둥
        d.r(x, y, 2, 10, '#d9a066'); d.p(x + 1, y + 4, '#8a5a34'); d.r(x + 1, y, 1, 10, '#b08a3e');
      });
      d.r(5, 14, 32, 8, '#3d2a1a');                                 // 바 안쪽 그늘
      d.r(6, 20, 30, 1, '#8a5a34');                                 // 선반
      const bottles = ['#5fe0d0', '#ffd84a', '#ff7aa2', '#8be07a', '#7cc8f0'];
      [6, 9, 12, 28, 31, 34].forEach((x, i) => {
        const c = bottles[i % bottles.length];
        const tall = i % 2 ? 4 : 5;
        d.r(x, 20 - tall, 2, tall, c); d.p(x, 20 - tall, 'rgba(255,255,255,0.7)');
        d.p(x, 19 - tall, '#3d2a1a'); d.r(x, 18 - tall, 1, 1, c);
      });
      // 간판
      d.r(14, 13, 14, 7, '#b47c4a'); d.r(14, 13, 14, 1, '#d9a066'); d.r(14, 19, 14, 1, '#7a5a26');
      d.text('BAR', 16, 14, '#fff3a8');
      // 카운터 (대나무를 세워 엮었어요)
      d.r(0, 22, 42, 1, '#d9a066'); d.r(0, 23, 42, 1, '#8a5a34');
      for (let x = 1; x <= 40; x += 1) {
        const k = Math.floor((x - 1) / 2) % 3;
        const c = ['#e0aa6e', '#c99456', '#b47c4a'][k];
        d.r(x, 24, 1, 11, (x - 1) % 2 ? dimHex(c, 0.85) : c);
      }
      d.r(1, 28, 40, 1, '#7a5a26');                                 // 묶은 끈
      d.r(0, 35, 42, 1, '#7a5a26');
      d.p(8, 21, '#fff8ec'); d.r(7, 21, 3, 1, '#6b4423');           // 카운터 위 코코넛
      d.r(33, 19, 2, 3, '#ffc07a'); d.p(34, 18, '#8be07a');          // 음료 잔
      // 짚 지붕
      for (let y = 2; y <= 12; y += 1) {
        const hw = 7 + (y - 2) * 1.45;
        for (let x = Math.round(21 - hw); x < Math.round(21 + hw); x += 1) {
          const n = roomHash(x * 3, Math.floor(y / 2));
          d.p(x, y, y === 2 ? '#7a5a26' : n < 0.25 ? '#b08a3e' : n < 0.7 ? '#d9b15c' : '#f0d58a');
        }
      }
      for (let x = 0; x < 42; x += 1) if (x % 3 !== 1) d.p(x, 13, x % 3 ? '#b08a3e' : '#d9b15c');  // 처마 끝 짚
      d.r(19, 0, 4, 2, '#7a5a26');
      // 줄 전구 (낮엔 꺼진 빛)
      for (let x = 2; x < 41; x += 4) d.p(x, 14, '#eadfcc');
    },
    glow(d, t, it, env) {
      if (!roomDark(env)) return;
      const cols = ['#ffd84a', '#ff9ec4', '#7ef0e2', '#fff3a8'];
      for (let x = 2, i = 0; x < 41; x += 4, i += 1) {
        const on = Math.sin(t * 2 + i * 1.3) > -0.6;
        const c = cols[i % cols.length];
        if (on) { const [r, g, b] = hexRGB(c); glowHalo(d, x, 14, 2, `${r},${g},${b}`, 0.45); }
        d.p(x, 14, on ? c : '#c9bca4');
      }
    },
  },
  sign: {
    // "COSTA DEL SOL" 나무 표지판 (모서리에 분홍 꽃)
    name: '코스타 델 솔 표지판', layer: 'floor', w: 31, h: 26, flip: false,
    draw(d) {
      sandShadow(d, 16, 25, 6, 0, 0.26);
      d.r(14, 14, 3, 11, '#8a5a34'); d.r(14, 14, 1, 11, '#b47c4a');
      d.r(0, 1, 31, 13, '#7a5a26');
      d.r(1, 2, 29, 11, '#b47c4a');
      d.r(1, 7, 29, 1, '#8a5a34');                                  // 널빤지 이음매
      d.r(1, 2, 29, 1, '#d9a066');
      [[2, 3], [28, 3], [2, 11], [28, 11]].forEach(([x, y]) => d.p(x, y, '#5a3a22'));  // 못
      d.text('COSTA', 6, 3, '#5a3a22'); d.text('COSTA', 6, 2, '#fff8ec');
      d.text('DEL SOL', 2, 9, '#5a3a22'); d.text('DEL SOL', 2, 8, '#fff8ec');
      d.r(27, 0, 3, 3, '#ff7aa2'); d.p(26, 1, '#ff7aa2'); d.p(30, 1, '#ff7aa2'); d.p(28, 1, '#ffd84a');  // 꽃
      d.p(26, 3, '#3fae4f'); d.p(25, 3, '#3fae4f');
    },
  },
  palmSmall: {
    // 섬 야자수 (아웃도어 가구 "섬 야자수" 참고): 어린 야자수 (빗살처럼 늘어진 잎이 바람에 살랑, 코코넛 세 알)
    name: '섬 야자수', layer: 'floor', w: 30, h: 44, flip: true,
    draw(d, t) {
      sandShadow(d, 14, 42, 8, 0, 0.24);
      d.r(9, 41, 8, 2, '#d6b67c');
      for (let y = 12; y <= 41; y += 1) {                           // 휘어진 줄기
        const k = (41 - y) / 29;
        const x = Math.round(11 + 3 * k * k);
        const ring = (41 - y) % 3 === 0;
        d.r(x, y, 3, 1, ring ? '#6b4f2c' : '#a8834e');
        if (!ring) { d.p(x, y, '#c49d63'); d.p(x + 2, y, '#8a6a3f'); }
      }
      const cx = 15;
      const cy = 11;
      const sway = Math.sin(t * 1.5);
      // 잎: [방향(가로로 얼마나), 길이, 올라가는 정도, 처지는 정도]
      const fronds = [
        [-1, 14, 0.75, 0.09], [1, 14, 0.75, 0.09], [-1, 11, 0.2, 0.065], [1, 11, 0.2, 0.065],
        [-0.8, 9, 1.35, 0.12], [0.8, 9, 1.35, 0.12], [-0.35, 6, 1.6, 0.1],
      ];
      fronds.forEach(([dir, len, rise, droop], f) => {
        for (let i = 1; i <= len; i += 1) {
          const x = Math.round(cx + dir * i + sway * (i / len) * 1.3);
          const y = Math.round(cy - rise * i + droop * i * i);
          const comb = Math.round(2.4 * Math.sin((Math.PI * i) / (len + 1)));  // 아래로 늘어진 잎 조각
          for (let j = 1; j <= comb; j += 1) {
            if ((i + j) % 2 === 0 || j === 1) d.p(x, y + j, j === comb ? '#237a3a' : '#2f9a45');
          }
          d.p(x, y, f % 2 ? '#3fae4f' : '#4cc05a');
          d.p(x, y - 1, i < len - 1 ? '#8be07a' : '#4cc05a');
        }
      });
      [[13, 12], [16, 13], [14, 14]].forEach(([x, y]) => {           // 코코넛
        d.r(x, y, 2, 2, '#6b4423'); d.p(x, y, '#8a5a34');
      });
    },
  },
  crab: {
    // 옆으로 걷는 주황 꽃게 (집게를 딸깍딸깍)
    name: '꽃게', layer: 'floor', w: 13, h: 9, flip: true,
    draw(d, t) {
      const step = Math.round(Math.sin(t * 2.2));
      const snap = Math.floor(t * 3) % 2;
      const ox = 1 + step;
      sandShadow(d, 6 + step, 8, 4, 0, 0.24);
      fillOval(ox + 5, 5, 3.6, 2, (x, y, nx, ny) => d.p(x, y, ny < -0.4 ? '#ffc07a' : ny > 0.4 ? '#d9661c' : '#ff9a3c'));
      d.p(ox + 4, 3, '#ff9a3c'); d.p(ox + 6, 3, '#ff9a3c');           // 눈자루
      d.p(ox + 4, 2, '#2a1a10'); d.p(ox + 6, 2, '#2a1a10');
      [[0, 6], [1, 7], [2, 7]].forEach(([dx, dy]) => { d.p(ox + 1 + dx, dy, '#d9661c'); d.p(ox + 9 - dx, dy, '#d9661c'); });  // 다리
      // 집게
      d.p(ox, 4, '#ff9a3c'); d.p(ox - 1, 3, '#ff9a3c'); d.p(ox - 1, 2 + snap, '#ffc07a'); d.p(ox, 2, '#ff9a3c');
      d.p(ox + 10, 4, '#ff9a3c'); d.p(ox + 11, 3, '#ff9a3c'); d.p(ox + 11, 2 + snap, '#ffc07a'); d.p(ox + 10, 2, '#ff9a3c');
    },
  },
  shells: {
    // 모래 위 불가사리 · 가리비 · 소라 껍데기
    name: '불가사리와 조개', layer: 'rug', w: 18, h: 7, flip: true,
    draw(d) {
      roomArt(d, [
        '...o...',
        '...o...',
        'oooOooo',
        '.ooOoo.',
        '.oo.oo.',
        '.o...o.',
      ], { o: '#ff9a3c', O: '#ffc07a' }, 0, 0);
      roomArt(d, [
        '.ppp.',
        'pPpPp',
        'pPpPp',
        '.ppp.',
        '..d..',
      ], { p: '#ffb3c7', P: '#ff7aa2', d: '#d9a066' }, 8, 1);
      roomArt(d, [
        '.cc',
        'cwc',
        'cc.',
      ], { c: '#eadfcc', w: '#c9bca4' }, 14, 3);
      d.r(1, 6, 6, 1, 'rgba(110,78,36,0.18)'); d.r(8, 6, 5, 1, 'rgba(110,78,36,0.18)');
    },
  },
  /* ===== 여기부터: 파이널판타지14 하우징 가구 · 홍련제(문파이어 페어) 보상을 참고한 소품 =====
     (이름만 참고했어요. 모양은 FF14 분위기에 맞춰 새로 그린 팬 그림이에요) */
  islandParasolTable: {
    // 섬 파라솔 테이블 (섬 생활 가구): 둥근 나무 탁자 한가운데 청록 · 노랑 줄무늬 파라솔, 탁자 위엔 음료 두 잔
    name: '섬 파라솔 테이블', layer: 'floor', w: 30, h: 36, flip: true,
    draw(d) {
      drawParasol(d, PARASOL_TEAL);
      fillOval(15.5, 25.5, 11, 2.6, (x, y, nx, ny) => d.p(x, y, ny > 0.35 ? '#8a5a34' : ny < -0.4 ? '#e6b27a' : '#d9a066'));
      d.r(12, 28, 8, 1, 'rgba(60,40,20,0.25)');
      d.r(15, 28, 2, 5, '#8a5a34'); d.r(15, 28, 1, 5, '#b47c4a');      // 다리
      d.r(11, 33, 10, 1, '#6b4423');
      fillOval(9, 22.5, 2.2, 2, (x, y, nx, ny) => d.p(x, y, ny < -0.4 ? '#fff8ec' : nx > 0.3 ? '#4a2e18' : '#6b4423'));
      d.p(10, 20, '#ff7aa2'); d.p(10, 19, '#ff7aa2');                  // 빨대
      d.r(21, 19, 3, 5, '#fff3a8'); d.r(21, 22, 3, 2, '#ffd84a');      // 레모네이드
      d.p(20, 19, 'rgba(255,255,255,0.8)'); d.p(24, 19, '#ffd84a'); d.p(22, 18, '#5fe0d0');
    },
  },
  islandChair: {
    // 섬 나무 의자 (섬 생활 가구): 등받이에 가로 살 세 개를 댄 소박한 나무 의자, 분홍 방석
    name: '섬 나무 의자', layer: 'floor', w: 14, h: 22, flip: true,
    draw(d) {
      sandShadow(d, 7, 21, 6, 0, 0.26);
      d.r(10, 1, 2, 12, '#6b4423');                                   // 오른쪽 기둥 (뒤)
      d.r(2, 0, 2, 13, '#8a5a34'); d.r(2, 0, 1, 13, '#b47c4a');        // 왼쪽 기둥
      [2, 5, 8].forEach((y) => { d.r(4, y, 6, 1, '#d9a066'); d.r(4, y + 1, 6, 1, '#b47c4a'); });  // 가로 살
      d.r(1, 12, 12, 2, '#d9a066'); d.r(1, 14, 12, 1, '#8a5a34');      // 앉는 판
      d.r(2, 11, 10, 1, '#ffb3c7'); d.r(2, 12, 10, 1, '#ff7aa2');      // 방석
      d.r(1, 15, 2, 6, '#8a5a34'); d.r(11, 15, 2, 6, '#6b4423');       // 다리
      d.r(1, 15, 1, 6, '#b47c4a');
    },
  },
  campingTent: {
    // 캠핑 텐트 (아웃도어 가구): 모래사장에 친 청록 삼각 천막, 입구 천을 걷어 올렸어요 + 줄과 말뚝
    name: '캠핑 텐트', layer: 'floor', w: 36, h: 26, flip: true,
    draw(d) {
      sandShadow(d, 19, 25, 17, 0, 0.24);
      for (let y = 1; y <= 24; y += 1) {                              // 옆면 (그늘)
        const front = 13 + Math.round(Math.max(0, (y - 2) / 22) * 12);
        const back = 22 + Math.round(((y - 1) / 23) * 12);
        for (let x = front; x <= back; x += 1) d.p(x, y, x === back ? '#137a74' : '#24b3a8');
      }
      for (let y = 2; y <= 24; y += 1) {                              // 앞면
        const hw = Math.round(((y - 2) / 22) * 12);
        for (let x = 13 - hw; x <= 13 + hw; x += 1) d.p(x, y, x === 13 - hw ? '#b8fff6' : '#5fe0d0');
      }
      for (let y = 9; y <= 24; y += 1) {                              // 입구 (안은 어두워요)
        const hw = Math.round(((y - 9) / 15) * 5);
        d.r(13 - hw, y, hw * 2 + 1, 1, '#1f3f3c');
        d.p(13 - hw - 1, y, '#e6fffb');                               // 걷어 올린 입구 천
      }
      d.r(10, 21, 7, 3, '#ffd84a'); d.r(10, 21, 7, 1, '#fff3a8');      // 안에 깔아 둔 담요
      d.p(13, 1, '#8a5a34'); d.p(13, 0, '#8a5a34'); d.p(22, 0, '#6b4423');  // 기둥 끝
      for (let i = 0; i <= 10; i += 1) d.p(Math.round(12 - i * 1.15), Math.round(3 + i * 1.9), 'rgba(234,223,204,0.9)');  // 줄
      d.r(0, 23, 1, 2, '#8a5a34');                                    // 말뚝
    },
  },
  lemonadeStand: {
    // 레모네이드 가판대 (섬 생활 가구): 노랑 · 하양 줄무늬 차양, "LEMON" 간판, 나무 판매대 위 레모네이드 병 · 잔 · 레몬 바구니
    name: '레모네이드 가판대', layer: 'floor', w: 32, h: 32, flip: false,
    draw(d) {
      sandShadow(d, 16, 31, 15, 0, 0.24);
      d.r(2, 8, 2, 13, '#b47c4a'); d.r(28, 8, 2, 13, '#8a5a34');       // 기둥
      d.r(0, 1, 32, 1, '#e8a92a');
      for (let y = 2; y <= 7; y += 1) {                               // 차양
        for (let x = 0; x < 32; x += 1) {
          const yellow = Math.floor(x / 3) % 2 === 0;
          d.p(x, y, yellow ? (y < 4 ? '#fff3a8' : '#ffd84a') : (y < 4 ? '#ffffff' : '#fff8ec'));
        }
      }
      for (let x = 0; x < 32; x += 1) if (x % 3 !== 2) d.p(x, 8, Math.floor(x / 3) % 2 === 0 ? '#e8a92a' : '#e2d4bc');
      d.r(4, 9, 24, 7, '#e8a92a'); d.r(4, 9, 24, 1, '#ffd84a'); d.r(4, 15, 24, 1, '#b0761c');  // 간판
      d.text('LEMON', 5, 11, '#b0761c'); d.text('LEMON', 5, 10, '#ffffff');
      d.r(1, 20, 30, 2, '#d9a066'); d.r(1, 22, 30, 8, '#b47c4a');      // 판매대
      for (let x = 4; x < 31; x += 4) d.r(x, 22, 1, 8, '#8a5a34');
      d.r(1, 30, 30, 1, '#6b4423');
      for (let y = 16; y <= 19; y += 1) d.r(6, y, 4, 1, y < 17 ? 'rgba(255,255,255,0.7)' : '#fff3a8');  // 병
      d.p(10, 17, 'rgba(255,255,255,0.7)'); d.p(10, 18, 'rgba(255,255,255,0.7)');
      d.r(12, 18, 2, 2, '#ffd84a'); d.r(15, 18, 2, 2, '#ffd84a');      // 잔
      d.r(20, 18, 8, 2, '#b08a3e'); d.r(20, 18, 8, 1, '#d9b15c');      // 바구니
      [[21, 16], [24, 16], [26, 17], [22, 17]].forEach(([x, y]) => { d.r(x, y, 2, 2, '#ffd84a'); d.p(x, y, '#fff3a8'); });  // 레몬
    },
  },
  shavedIce: {
    // 에버콜드 빙수 (홍련제 보상): 나무 쟁반 위 유리 그릇 두 개 — 하얀 얼음 산에 분홍 · 초록 시럽
    name: '에버콜드 빙수', layer: 'floor', w: 16, h: 11, flip: true,
    draw(d) {
      sandShadow(d, 8, 10, 7, 0, 0.24);
      d.r(0, 8, 16, 2, '#b47c4a'); d.r(0, 8, 16, 1, '#d9a066');        // 쟁반
      const bowl = (x0, syrup, syrupD) => {
        fillOval(x0 + 3, 4.5, 3, 3.5, (x, y, nx, ny) => {
          if (y > 5) return;
          d.p(x, y, ny < -0.35 ? '#ffffff' : nx > 0.2 ? syrupD : syrup);
        });
        d.r(x0, 6, 7, 1, 'rgba(200,235,255,0.9)'); d.r(x0 + 1, 7, 5, 1, 'rgba(160,210,240,0.9)');  // 유리 그릇
      };
      bowl(1, '#ff9ec4', '#ff7aa2');
      bowl(8, '#8be07a', '#4cc05a');
      d.r(13, 0, 1, 3, '#ffd84a');                                    // 숟가락
    },
  },
  orangeCrate: {
    // 라노시아 오렌지 상자: 나무 상자에 소복이 담긴 주황 오렌지 (잎 달린 것도 몇 개)
    name: '라노시아 오렌지 상자', layer: 'floor', w: 18, h: 14, flip: true,
    draw(d) {
      sandShadow(d, 9, 13, 8, 0, 0.26);
      d.r(1, 6, 16, 7, '#b47c4a');
      d.r(1, 6, 16, 1, '#d9a066'); d.r(1, 9, 16, 1, '#8a5a34'); d.r(1, 12, 16, 1, '#6b4423');
      d.r(1, 6, 1, 7, '#8a5a34'); d.r(16, 6, 1, 7, '#6b4423');
      d.r(6, 10, 6, 2, '#fff8ec'); d.r(8, 10, 2, 2, '#ff9a3c');         // 상표
      [[3, 4], [6, 3], [9, 4], [12, 3], [15, 4], [4.5, 1.5], [8, 1], [11.5, 1.5]].forEach(([cx, cy]) => {
        fillOval(cx, cy + 1.5, 1.6, 1.6, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.6 ? '#ffc07a' : nx + ny > 0.8 ? '#d9661c' : '#ff9a3c'));
      });
      d.p(8, 0, '#3fae4f'); d.p(9, 0, '#4cc05a'); d.p(12, 1, '#3fae4f');
    },
  },
  waterBombStand: {
    // 물풍선 가판대 (홍련제 보상): 물을 채운 나무 통에 봄 얼굴 물풍선이 둥둥 (주황 · 분홍 · 청록 · 노랑 · 하늘)
    name: '물풍선 가판대', layer: 'floor', w: 28, h: 18, flip: true,
    draw(d, t) {
      sandShadow(d, 14, 17, 13, 0, 0.24);
      fillOval(14, 6.5, 12.5, 1.8, (x, y) => d.p(x, y, (x + Math.floor(t * 2)) % 7 === 0 ? '#cdf6ff' : '#7cc8f0'));  // 물
      const cols = [['#ff9a3c', '#ffc07a'], ['#ff9ec4', '#ffd6e4'], ['#5fe0d0', '#b8fff6'], ['#ffd84a', '#fff3a8'], ['#7cc8f0', '#cdeeff']];
      [[5, 4], [10, 3], [15, 4], [20, 3], [24, 4]].forEach(([bx, by], i) => {
        const bob = Math.round(Math.sin(t * 2 + i * 1.7) * 0.6);
        const [c, cl] = cols[i];
        fillOval(bx, by + bob, 2.4, 2.2, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.7 ? cl : c));
        d.p(bx - 1, by + bob, '#3d2a1a'); d.p(bx + 1, by + bob, '#3d2a1a');  // 눈
        d.p(bx, by + bob - 3, '#3d2a1a');                               // 묶은 꼭지
      });
      d.r(0, 7, 28, 1, '#d9a066');                                    // 통 가장자리
      d.r(1, 8, 26, 8, '#b47c4a');
      for (let x = 1; x < 27; x += 3) d.r(x, 8, 1, 8, '#8a5a34');
      d.r(1, 10, 26, 1, '#7d8792'); d.r(1, 14, 26, 1, '#7d8792');       // 쇠테
    },
  },
  bbqSpit: {
    // 바비큐 꼬치구이 (아웃도어 가구): Y자 나무 받침 사이 꼬챙이에 고기를 꿰어 장작불 위에서 빙글빙글
    name: '바비큐 꼬치구이', layer: 'floor', w: 26, h: 20, flip: true,
    draw(d, t) {
      sandShadow(d, 13, 19, 12, 0, 0.22);
      fillOval(13, 17, 7, 1.8, (x, y) => d.p(x, y, '#4a3a2e'));
      for (let i = 0; i < 9; i += 1) {
        d.r(8 + i, 17 - Math.round(i * 0.35), 2, 1, '#6b4423');
        d.r(17 - i, 17 - Math.round(i * 0.35), 2, 1, '#8a5a34');
      }
      [[2, '#b47c4a'], [23, '#8a5a34']].forEach(([x, c]) => {
        d.r(x, 6, 1, 13, c); d.p(x - 1, 5, c); d.p(x + 1, 5, c); d.p(x - 1, 4, c); d.p(x + 1, 4, c);
      });
      d.r(1, 6, 25, 1, '#9aa3ad');                                    // 꼬챙이
      const turn = Math.floor(t * 2) % 2;
      fillOval(13, 6.5, 6, 2.6, (x, y, nx, ny) => d.p(x, y, ny < -0.3 ? (turn ? '#c98a4a' : '#d99a5a') : ny > 0.4 ? '#7a4a24' : '#a8683a'));
      for (let x = 9; x <= 17; x += 3) d.p(x + turn, 6, '#5a3418');   // 구운 자국
      d.p(25, 6 + turn, '#9aa3ad');                                   // 손잡이
    },
    glow(d, t, it, env) {
      if (roomDark(env)) glowHalo(d, 13, 12, 10, '255,170,90', 0.28);
      drawFlame(d, t, 11, 15, 5, it?.x || 0);
      drawFlame(d, t, 15, 15, 6, 1 + (it?.x || 0));
    },
  },
  summerBonfire: {
    // 홍련제 큰 화톳불 (홍련제 보상 "여름 화톳불" 참고): 통나무를 우물 정(井) 자로 높이 쌓은 축제 불
    name: '홍련제 큰 화톳불', layer: 'floor', w: 24, h: 34, flip: false,
    draw(d) {
      sandShadow(d, 12, 33, 11, 0, 0.24);
      for (let k = 0; k < 6; k += 1) {
        const y = 30 - k * 3;
        const inset = k;
        d.r(2 + inset, y, 20 - inset * 2, 2, k % 2 ? '#8a5a34' : '#a06a3c');
        d.r(2 + inset, y, 20 - inset * 2, 1, k % 2 ? '#b47c4a' : '#c08450');
        d.p(1 + inset, y, '#e6c08a'); d.p(1 + inset, y + 1, '#d9a066');      // 통나무 끝 (단면)
        d.p(22 - inset, y, '#e6c08a'); d.p(22 - inset, y + 1, '#d9a066');
        if (k < 5) {
          d.r(3 + inset, y - 1, 2, 1, '#6b4423'); d.r(19 - inset, y - 1, 2, 1, '#6b4423');
          d.r(5 + inset, y - 1, 14 - inset * 2, 1, '#3d2a1a');               // 틈 (안쪽)
        }
      }
    },
    glow(d, t, it, env) {
      const s = it?.x || 0;
      if (roomDark(env)) glowHalo(d, 12, 12, 16, '255,170,90', 0.3);
      for (let k = 0; k < 5; k += 1) {
        const y = 29 - k * 3;
        for (let x = 6 + k; x < 18 - k; x += 1) if (roomHash(x + Math.floor(t * 6), y) < 0.5) d.p(x, y, k > 2 ? '#ffd84a' : '#ff9a3c');
      }
      drawFlame(d, t, 12, 14, 13, s);
      drawFlame(d, t, 8, 14, 8, s + 1);
      drawFlame(d, t, 16, 14, 9, s + 2);
      for (let k = 0; k < 3; k += 1) {
        const ph = (t * 0.8 + k / 3) % 1;
        d.p(12 + Math.round(Math.sin(t * 3 + k * 2) * 3), 2 - Math.round(ph * 3), `rgba(255,214,120,${(1 - ph).toFixed(2)})`);
      }
    },
  },
  moonfireLantern: {
    // 홍련제 등롱 (홍련제 보상): 나무 기둥 팔에 매단 둥근 종이 등롱 두 개 (주황 · 노랑), 바람에 살랑
    name: '홍련제 등롱', layer: 'floor', w: 18, h: 34, flip: true,
    draw(d, t) {
      sandShadow(d, 4, 33, 3, 0, 0.26);
      d.r(3, 2, 2, 31, '#8a5a34'); d.r(3, 2, 1, 31, '#b47c4a');
      d.r(3, 3, 15, 1, '#6b4423');
      d.r(2, 32, 4, 1, '#d6b67c');
      drawPaperLanterns(d, t, false);
    },
    glow(d, t, it, env) {
      if (!roomDark(env)) return;
      glowHalo(d, 8, 10, 7, '255,180,100', 0.32);
      glowHalo(d, 15, 13, 7, '255,220,120', 0.32);
      drawPaperLanterns(d, t, true);
    },
  },
  toroLantern: {
    // 석등 (토로 등롱, 동방풍 가구): 받침 · 기둥 · 네모 창이 난 불칸 · 지붕돌 · 꼭지를 쌓은 돌 등롱
    name: '석등', layer: 'floor', w: 14, h: 26, flip: false,
    draw(d) {
      sandShadow(d, 7, 25, 6, 0, 0.26);
      d.r(2, 22, 10, 3, '#9aa3ad'); d.r(2, 22, 10, 1, '#b9c1c9'); d.r(11, 22, 1, 3, '#7d8792');
      d.r(5, 15, 4, 7, '#9aa3ad'); d.r(5, 15, 1, 7, '#b9c1c9'); d.r(8, 15, 1, 7, '#7d8792');
      d.r(3, 13, 8, 2, '#9aa3ad'); d.r(3, 13, 8, 1, '#b9c1c9');
      d.r(3, 8, 8, 5, '#8a939d'); d.r(5, 9, 4, 3, '#3d4552');
      d.r(1, 6, 12, 2, '#9aa3ad'); d.r(0, 7, 14, 1, '#7d8792'); d.r(3, 5, 8, 1, '#b9c1c9'); d.r(5, 4, 4, 1, '#9aa3ad');
      d.r(6, 2, 2, 2, '#9aa3ad'); d.p(6, 2, '#b9c1c9');
      d.p(2, 22, '#6fae5a'); d.p(3, 22, '#4c8a46'); d.p(12, 7, '#4c8a46');   // 이끼
    },
    glow(d, t, it, env) {
      if (!roomDark(env)) return;
      glowHalo(d, 7, 10, 7, '255,210,130', 0.3);
      d.r(5, 9, 4, 3, Math.sin(t * 3) > -0.7 ? '#ffd27a' : '#ffc060');
      d.r(6, 10, 2, 1, '#fff3c8');
    },
  },
  seastoneBrazier: {
    // 해석 화로 (아웃도어 가구): 바닷빛 돌을 깎은 받침과 넓은 돌 그릇 (기둥에 파도 무늬), 그릇 위로 불꽃
    name: '해석 화로', layer: 'floor', w: 14, h: 26, flip: false,
    draw(d) {
      sandShadow(d, 7, 25, 6, 0, 0.26);
      d.r(3, 22, 8, 3, '#5f8f96'); d.r(3, 22, 8, 1, '#8fc0c4');
      d.r(5, 14, 4, 8, '#6fa3a8'); d.r(5, 14, 1, 8, '#9fd0d2'); d.r(8, 14, 1, 8, '#4f7d84');
      d.p(6, 16, '#b8f0ee'); d.p(7, 17, '#b8f0ee'); d.p(6, 18, '#b8f0ee'); d.p(7, 19, '#b8f0ee');  // 파도 무늬
      for (let y = 10; y <= 13; y += 1) {
        const hw = 6 - Math.max(0, y - 11) * 2;
        d.r(7 - hw, y, hw * 2, 1, y === 13 ? '#4f7d84' : '#6fa3a8');
        d.p(7 - hw, y, '#9fd0d2');
      }
      d.r(1, 9, 12, 1, '#b8f0ee');
      d.r(2, 10, 10, 1, '#3d4552');                                    // 숯
    },
    glow(d, t, it, env) {
      if (roomDark(env)) glowHalo(d, 7, 5, 9, '255,180,100', 0.3);
      drawFlame(d, t, 7, 9, 8, it?.x || 0);
    },
  },
  windChime: {
    // 풍경 거치대 (홍련제 보상): 나무 틀에 매단 유리 풍경 세 개, 아래 종이 띠가 바람에 나풀나풀
    name: '풍경 거치대', layer: 'floor', w: 22, h: 30, flip: true,
    draw(d, t) {
      sandShadow(d, 11, 29, 10, 0, 0.24);
      d.r(1, 2, 2, 27, '#8a5a34'); d.r(19, 2, 2, 27, '#6b4423');
      d.r(0, 2, 22, 2, '#b47c4a'); d.r(0, 2, 22, 1, '#d9a066');
      d.r(0, 27, 4, 2, '#6b4423'); d.r(18, 27, 4, 2, '#6b4423');
      [[6, '#bfefff', '#ff7aa2'], [11, '#f4fbff', '#5fe0d0'], [16, '#d6e8ff', '#ffd84a']].forEach(([bx, glass, strip], i) => {
        const sw = Math.round(Math.sin(t * 2.4 + i * 1.9));
        d.r(bx, 4, 1, 3, 'rgba(60,40,30,0.8)');                       // 끈
        d.r(bx - 1, 7, 3, 1, glass); d.r(bx - 2, 8, 5, 2, glass);       // 유리 종
        d.p(bx - 1, 8, '#ffffff'); d.p(bx + 1, 8, strip);               // 반짝 · 그림
        d.r(bx - 2, 9, 5, 1, 'rgba(120,170,210,0.9)');
        d.r(bx, 10, 1, 2, '#3d2a1a');                                   // 추 줄
        d.r(bx + sw, 12, 2, 6, strip); d.p(bx + sw, 12, '#ffffff');      // 종이 띠
      });
    },
  },
  ornamentalBamboo: {
    // 장식 대나무 (홍련제 보상): 마디 진 초록 대나무 가지에 알록달록한 종이 소원 띠를 매달았어요
    name: '장식 대나무', layer: 'floor', w: 18, h: 40, flip: true,
    draw(d, t) {
      sandShadow(d, 8, 39, 4, 0, 0.26);
      for (let y = 3; y <= 38; y += 1) {
        const node = y % 7 === 0;
        d.r(7, y, 3, 1, node ? '#2f7a3a' : '#4cc05a');
        if (!node) { d.p(7, y, '#8be07a'); d.p(9, y, '#3fae4f'); }
      }
      // 가지와 잎
      [[7, 8, -1], [9, 15, 1], [7, 22, -1], [9, 29, 1], [8, 3, 1], [8, 3, -1]].forEach(([x0, y0, dir]) => {
        for (let i = 1; i <= 5; i += 1) d.p(x0 + dir * i, y0 - Math.round(i * 0.5), '#3fae4f');
        const tx = x0 + dir * 6;
        const ty = y0 - 3;
        d.r(Math.min(tx, tx + dir * 2), ty, 3, 1, '#4cc05a'); d.p(tx + dir * 3, ty + 1, '#2f9a45'); d.p(tx, ty - 1, '#8be07a');
      });
      // 종이 소원 띠
      [[3, 9, '#ff9ec4'], [13, 16, '#ffd84a'], [2, 23, '#7cc8f0'], [14, 30, '#c9a2ff'], [12, 5, '#5fe0d0'], [4, 2, '#ffffff']].forEach(([x, y, c], i) => {
        const sw = Math.round(Math.sin(t * 2 + i * 1.3) * 0.7);
        d.r(x + sw, y, 2, 5, c); d.p(x + sw, y, '#ffffff');
        d.p(x + 1, y - 1, 'rgba(60,40,30,0.6)');
      });
    },
  },
  woodenBucket: {
    // 나무 물통 (홍련제 보상): 쇠테 두른 나무 통에 맑은 물, 긴 자루 국자를 걸쳐 두었어요
    name: '나무 물통', layer: 'floor', w: 14, h: 14, flip: true,
    draw(d) {
      sandShadow(d, 7, 13, 6, 0, 0.26);
      for (let y = 5; y <= 12; y += 1) {
        for (let x = 1; x <= 12; x += 1) d.p(x, y, x <= 2 ? '#d9a066' : x >= 11 ? '#8a5a34' : x % 3 === 0 ? '#9a6a3c' : '#b47c4a');
      }
      d.r(1, 6, 12, 1, '#7d8792'); d.r(1, 11, 12, 1, '#7d8792');       // 쇠테
      d.r(1, 4, 12, 1, '#d9a066'); d.r(2, 5, 10, 1, '#7cc8f0'); d.p(4, 5, '#cdeeff');  // 가장자리 · 물
      for (let i = 0; i < 5; i += 1) d.p(8 + i, 4 - i, '#d9a066');     // 국자 자루
      d.r(6, 4, 3, 1, '#b47c4a');
    },
  },
  portablePool: {
    // 간이 수영장 (홍련제 보상): 하양 · 하늘색 고리를 겹친 동그란 공기 수영장에 찰랑이는 물, 노란 오리 장난감
    name: '간이 수영장', layer: 'floor', w: 32, h: 14, flip: false,
    draw(d, t) {
      sandShadow(d, 16, 13, 15, 0, 0.22);
      for (let y = 6; y <= 12; y += 1) {
        const hw = Math.round(15.5 * Math.sqrt(Math.max(0, 1 - ((y - 5) / 8) ** 2)));
        const c = y <= 7 ? '#ffffff' : y <= 9 ? '#7cc8f0' : y === 10 ? '#ffffff' : '#5aa8e0';
        d.r(16 - hw, y, hw * 2, 1, c);
      }
      fillOval(15.5, 5, 15.5, 4, (x, y, nx, ny) => {
        const r = nx * nx + ny * ny;
        if (r > 0.5) d.p(x, y, ny < 0 ? '#ffffff' : '#eaf6ff');
        else d.p(x, y, (x * 2 + y + Math.floor(t * 3)) % 9 === 0 ? '#cdf6ff' : '#5fd0e8');
      });
      const bob = Math.round(Math.sin(t * 1.8) * 0.6);
      d.r(19, 3 + bob, 3, 2, '#ffd84a'); d.r(21, 2 + bob, 2, 2, '#ffd84a'); d.p(23, 3 + bob, '#ff9a3c'); d.p(22, 2 + bob, '#3d2a1a');  // 오리 장난감
    },
  },
  moonfireTower: {
    // 홍련제 나무 망루 (홍련제 행사장의 나무 탑 참고): 통나무를 엮어 세운 망루, 난간 두른 발판 · 줄무늬 깃발 · 매달린 등롱
    name: '홍련제 나무 망루', layer: 'floor', w: 26, h: 52, flip: true,
    draw(d, t) {
      sandShadow(d, 13, 51, 12, 0, 0.24);
      d.r(6, 16, 2, 34, '#6b4423'); d.r(18, 16, 2, 34, '#6b4423');   // 뒷기둥
      [[20, 33], [33, 46]].forEach(([a, b]) => {                      // X자 버팀목
        for (let i = 0; i <= 16; i += 1) {
          d.p(5 + i, a + Math.round(((b - a) * i) / 16), '#8a5a34');
          d.p(21 - i, a + Math.round(((b - a) * i) / 16), '#8a5a34');
        }
      });
      [[2, 0], [21, 1]].forEach(([x, k]) => {                         // 앞기둥
        d.r(x, 14, 3, 37, '#b47c4a'); d.r(x, 14, 1, 37, '#d9a066'); d.r(x + 2, 14, 1, 37, '#8a5a34');
        for (let y = 18 + k * 2; y < 50; y += 6) d.p(x + 1, y, '#8a5a34');
      });
      d.r(10, 17, 1, 34, '#d9a066'); d.r(15, 17, 1, 34, '#d9a066');    // 사다리
      for (let y = 19; y < 50; y += 3) d.r(10, y, 6, 1, '#b47c4a');
      d.r(0, 14, 26, 3, '#8a5a34'); d.r(0, 14, 26, 1, '#b47c4a');      // 발판
      [1, 8, 17, 24].forEach((x) => d.r(x, 8, 1, 6, '#b47c4a'));       // 난간
      d.r(1, 8, 24, 1, '#d9a066'); d.r(1, 11, 24, 1, '#d9a066');
      d.r(12, 0, 2, 14, '#8a5a34');                                    // 깃대
      for (let x = 14; x <= 21; x += 1) {                              // 깃발 (주황 · 노랑 줄무늬)
        const wy = Math.round(Math.sin(t * 4 - x * 0.7) * 0.6);
        for (let y = 1; y <= 5; y += 1) d.p(x, y + wy, y % 2 ? '#ff9a3c' : '#ffd84a');
      }
      drawTowerLanterns(d, false);
    },
    glow(d, t, it, env) {
      if (!roomDark(env)) return;
      glowHalo(d, 5, 19, 5, '255,180,100', 0.35);
      glowHalo(d, 20, 19, 5, '255,180,100', 0.35);
      drawTowerLanterns(d, true);
    },
  },
  dhow: {
    // 사베네어 다우선 (아웃도어 가구): 모래에 올려 둔 나무 돛배 — 비스듬한 크림색 삼각돛, 뱃전엔 청록 · 금색 무늬
    name: '사베네어 다우선', layer: 'floor', w: 40, h: 36, flip: true,
    draw(d, t) {
      sandShadow(d, 20, 35, 18, 0, 0.24);
      d.r(10, 33, 3, 2, '#6b4423'); d.r(27, 33, 3, 2, '#6b4423');      // 받침목
      d.r(20, 4, 1, 23, '#8a5a34');                                    // 돛대
      // 삼각돛 (A 뱃머리 쪽 아래 · B 고물 쪽 꼭대기 · C 돛대 뒤 아래) — 활대가 뱃머리에서 고물 쪽으로 비스듬히 올라가요
      const A = [34, 22]; const B = [6, 3]; const C = [13, 24];
      const side = (p, q, x, y) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
      for (let y = 2; y <= 24; y += 1) {
        for (let x = 6; x <= 35; x += 1) {
          const s1 = side(A, B, x, y); const s2 = side(B, C, x, y); const s3 = side(C, A, x, y);
          if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) {
            const band = Math.abs(s1) < 60 && Math.abs(s1) > 30;
            d.p(x, y, band ? '#24b3a8' : (x + y) % 11 === 0 ? '#eadfc0' : '#fff3d6');
          }
        }
      }
      for (let i = 0; i <= 29; i += 1) d.p(Math.round(35 - i * 0.97), Math.round(23 - i * 0.68), '#8a5a34');  // 활대
      const fl = Math.floor(t * 4) % 2;
      d.r(3, 2, 3, 1, '#5fe0d0'); d.p(2, 2 + fl, '#5fe0d0');            // 깃발
      for (let y = 26; y <= 33; y += 1) {                              // 뱃몸
        const x0 = 3 + Math.round((y - 26) * 0.7);
        const x1 = 37 - Math.round((y - 26) * 1.3);
        const c = y === 26 ? '#d9a066' : y === 28 ? '#24b3a8' : y === 33 ? '#6b4423' : y % 2 ? '#a06a3c' : '#8a5a34';
        d.r(x0, y, x1 - x0 + 1, 1, c);
      }
      for (let x = 5; x < 34; x += 3) d.p(x, 28, '#e8a92a');            // 금색 점 무늬
      d.r(36, 22, 2, 5, '#a06a3c'); d.p(38, 21, '#a06a3c'); d.p(38, 20, '#e8a92a');  // 뱃머리
      d.r(1, 24, 3, 3, '#a06a3c'); d.r(1, 24, 3, 1, '#d9a066');          // 고물
    },
  },
  anchor: {
    // 림사 로민사 닻: 모래에 반쯤 박힌 커다란 쇠 닻 — 나무 가로대, 굵은 밧줄을 감았어요
    name: '림사 로민사 닻', layer: 'floor', w: 22, h: 30, flip: true,
    draw(d) {
      sandShadow(d, 11, 29, 9, 0, 0.24);
      fillOval(10.5, 3, 2.6, 2.6, (x, y, nx, ny) => { if (nx * nx + ny * ny > 0.3) d.p(x, y, ny < 0 ? '#9aa3ad' : '#5c6570'); });  // 고리
      d.r(10, 5, 2, 21, '#5c6570'); d.r(10, 5, 1, 21, '#9aa3ad');        // 자루
      d.r(3, 7, 16, 2, '#8a5a34'); d.r(3, 7, 16, 1, '#b47c4a');          // 가로대 (나무)
      d.r(5, 7, 1, 2, '#3d4552'); d.r(16, 7, 1, 2, '#3d4552');
      for (let x = 3; x <= 18; x += 1) {                               // 팔 (아래로 둥글게)
        const y = 25 - Math.round(6 * ((x - 10.5) / 7.5) ** 2);
        d.r(x, y, 1, 2, x < 10 ? '#7d8792' : '#5c6570');
      }
      roomArt(d, ['#..', '##.', '###'], { '#': '#5c6570' }, 1, 17);      // 갈고리 끝
      roomArt(d, ['..#', '.##', '###'], { '#': '#5c6570' }, 18, 17);
      d.p(14, 21, '#a8683a'); d.p(7, 22, '#a8683a');                    // 녹
      for (let y = 12; y <= 17; y += 1) { d.p(9, y, '#d9b15c'); d.r(10, y, 2, 1, y % 2 ? '#d9b15c' : '#b08a3e'); d.p(12, y, '#b08a3e'); }  // 밧줄
      [[13, 18], [14, 20], [14, 22], [15, 24]].forEach(([x, y]) => d.p(x, y, '#d9b15c'));
      d.r(4, 26, 14, 2, '#d6b67c'); d.r(6, 25, 10, 1, '#e8cf9a');         // 모래
    },
  },
  barrels: {
    // 림사 로민사 술통과 나무 상자: 항구에 쌓인 쇠테 술통 두 개와 밧줄 감은 나무 상자
    name: '술통과 나무 상자', layer: 'floor', w: 28, h: 20, flip: true,
    draw(d) {
      sandShadow(d, 14, 19, 13, 0, 0.24);
      d.r(0, 6, 12, 3, '#d9a066'); d.r(0, 9, 12, 10, '#b47c4a');        // 나무 상자
      for (let y = 11; y < 19; y += 3) d.r(0, y, 12, 1, '#8a5a34');
      for (let i = 0; i < 10; i += 1) { d.p(1 + i, 9 + i, '#8a5a34'); }
      d.r(0, 9, 12, 1, '#8a5a34'); d.r(11, 6, 1, 13, '#6b4423');
      d.r(2, 6, 6, 2, '#d9b15c'); d.r(3, 6, 4, 1, '#b08a3e');            // 밧줄 뭉치
      for (let y = 3; y <= 19; y += 1) {                               // 서 있는 술통
        const bulge = Math.round(1.5 * Math.sin((Math.PI * (y - 3)) / 16));
        const x0 = 13 - bulge;
        const w = 9 + bulge * 2;
        d.r(x0, y, w, 1, '#b47c4a');
        d.p(x0, y, '#d9a066'); d.p(x0 + w - 1, y, '#8a5a34');
        for (let x = x0 + 3; x < x0 + w - 1; x += 3) d.p(x, y, '#9a6a3c');
        if (y === 5 || y === 11 || y === 17) d.r(x0, y, w, 1, '#5c6570');
      }
      fillOval(17, 3.5, 4.5, 1.3, (x, y) => d.p(x, y, '#d9a066'));      // 술통 뚜껑
      fillOval(23, 15.5, 4, 4, (x, y, nx, ny) => {                      // 누운 술통 (동그란 밑면)
        const r = nx * nx + ny * ny;
        d.p(x, y, r > 0.7 ? '#5c6570' : r > 0.35 ? '#b47c4a' : r > 0.12 ? '#9a6a3c' : '#d9a066');
      });
    },
  },
  roselleHedge: {
    // 알로알로 로젤 울타리 (알로알로 섬 가구): 네모나게 다듬은 초록 산울타리에 분홍 로젤 꽃이 점점이
    name: '알로알로 로젤 울타리', layer: 'floor', w: 34, h: 16, flip: true,
    draw(d) {
      sandShadow(d, 17, 15, 16, 0, 0.24);
      for (let y = 1; y <= 14; y += 1) {
        for (let x = 1; x <= 32; x += 1) {
          const top = y <= 4;
          const n = roomHash(x * 3, y * 5);
          let c = top ? (n < 0.3 ? '#8be07a' : '#5fcf5f') : (n < 0.25 ? '#3fae4f' : n > 0.85 ? '#237a3a' : '#2f9a45');
          if (y === 1 && (x === 1 || x === 32)) continue;
          if (x === 32 && !top) c = '#237a3a';
          d.p(x, y, c);
        }
      }
      [[4, 3], [10, 7], [16, 2], [22, 9], [27, 4], [7, 11], [19, 12], [30, 10], [13, 5]].forEach(([x, y]) => {
        d.p(x, y - 1, '#ff9ec4'); d.p(x - 1, y, '#ff7aa2'); d.p(x + 1, y, '#ff7aa2'); d.p(x, y + 1, '#ff7aa2');
        d.p(x, y, '#c2406f');
      });
    },
  },
  blueCoral: {
    // 푸른 산호 군락 (아웃도어 가구): 바위 위로 가지를 뻗은 푸른 산호 (끝은 하늘빛), 분홍 산호 한 가지
    name: '푸른 산호 군락', layer: 'floor', w: 22, h: 22, flip: true,
    draw(d) {
      sandShadow(d, 11, 21, 10, 0, 0.24);
      const line = (pts, thick, pink) => {
        for (let k = 0; k < pts.length - 1; k += 1) {
          const [ax, ay] = pts[k]; const [bx, by] = pts[k + 1];
          const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
          for (let i = 0; i <= n; i += 1) {
            const x = Math.round(ax + ((bx - ax) * i) / n);
            const y = Math.round(ay + ((by - ay) * i) / n);
            const c = pink ? (y < 14 ? '#ffc0d4' : '#ff9ec4') : y < 6 ? '#cdeeff' : y < 11 ? '#7cc8f0' : '#3a8fd0';
            d.p(x, y, c);
            if (thick) d.p(x + 1, y, pink ? '#ff7aa2' : '#2a6fb0');
          }
        }
      };
      line([[6, 17], [5, 11], [3, 6]], true); line([[5, 11], [8, 7], [8, 3]], false);
      line([[11, 17], [11, 9], [13, 4], [13, 1]], true); line([[11, 9], [9, 5]], false); line([[13, 4], [15, 2]], false);
      line([[16, 17], [17, 11], [19, 6]], true); line([[17, 11], [15, 7]], false);
      line([[19, 17], [20, 14], [19, 12]], false, true);
      fillOval(11, 18.5, 10, 2.8, (x, y, nx, ny) => d.p(x, y, ny < -0.3 ? '#c9c1b2' : ny > 0.4 ? '#8f8678' : '#b9b0a0'));  // 바위
      d.p(4, 18, '#ffd84a'); d.p(15, 19, '#ffb3c7');                    // 조개
    },
  },
  bananaTree: {
    // 야생 바나나 나무 (아웃도어 가구): 굵은 줄기 위로 넓적한 잎이 활짝, 초록 바나나 송이와 자주색 꽃봉오리
    name: '야생 바나나 나무', layer: 'floor', w: 30, h: 44, flip: true,
    draw(d, t) {
      sandShadow(d, 15, 43, 7, 0, 0.24);
      for (let y = 15; y <= 42; y += 1) {
        d.r(13, y, 4, 1, '#7a8a4a'); d.p(13, y, '#9aab5a'); d.p(16, y, '#5a6a34');
        if (y % 5 === 0) d.p(14, y, '#5a6a34');
      }
      const sway = Math.sin(t * 1.2);
      // 잎: [방향, 길이, 올라가는 정도, 처지는 정도, 폭]
      [[-1, 13, 0.55, 0.06, 2.6], [1, 13, 0.55, 0.06, 2.6], [-1, 11, 0.05, 0.05, 2.3], [1, 11, 0.05, 0.05, 2.3], [-0.3, 9, 1.2, 0.04, 2.2], [0.35, 8, 1.3, 0.05, 2]]
        .forEach(([dir, len, rise, droop, wid], f) => {
          for (let i = 1; i <= len; i += 1) {
            const x = Math.round(15 + dir * i + sway * (i / len));
            const y = Math.round(15 - rise * i + droop * i * i);
            const w = Math.round(wid * Math.sin((Math.PI * i) / (len + 1)));
            for (let j = -w; j <= w; j += 1) {
              if (i % 4 === 3 && j > 0) continue;                         // 찢어진 잎 틈
              d.p(x, y + j, j === 0 ? '#8be07a' : j < 0 ? (f % 2 ? '#5fcf5f' : '#4cc05a') : '#2f9a45');
            }
          }
        });
      for (let r = 0; r < 3; r += 1) {                                 // 바나나 송이
        for (let k = 0; k < 4; k += 1) d.r(17 + k, 18 + r * 2, 1, 2, k % 2 ? '#8be07a' : '#a8e060');
      }
      d.r(18, 25, 2, 3, '#8a4a8a'); d.p(18, 25, '#b46ab4');              // 꽃봉오리
    },
  },
  mograft: {
    // 모그리 튜브 (홍련제 2026 보상 "잔디밭 모그래프트" 참고): 하얀 모그리 모양 공기 튜브 — 보라 날개, 분홍 방울
    name: '모그리 튜브', layer: 'floor', w: 26, h: 20, flip: true,
    draw(d) {
      sandShadow(d, 12, 19, 12, 0, 0.22);
      fillOval(11, 14, 10.5, 4.2, (x, y, nx, ny) => d.p(x, y, ny < -0.5 ? '#ffffff' : ny > 0.5 ? '#d8dce8' : '#f1f3f8'));
      roomArt(d, ['pp..', 'pppp', '.ppp'], { p: '#9b7fd6' }, 4, 9);     // 날개
      roomArt(d, ['..pp', 'pppp', 'ppp.'], { p: '#7c62c0' }, 10, 9);
      fillOval(19, 9, 5.5, 5, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.8 ? '#ffffff' : nx + ny > 0.9 ? '#d8dce8' : '#f1f3f8'));  // 머리
      d.r(16, 9, 2, 1, '#3d2a3a'); d.r(20, 9, 2, 1, '#3d2a3a');          // 감은 눈
      d.r(18, 11, 2, 1, '#ff7aa2');                                    // 코
      d.r(19, 1, 1, 4, '#3d2a3a');                                     // 더듬이
      fillOval(19.5, 1.4, 1.8, 1.5, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.5 ? '#ffb3d0' : '#ff4f9a'));  // 방울
    },
  },
  chocoboRaft: {
    // 초코보 튜브 (홍련제 2026 보상 "잔디밭 초코보 래프트" 참고): 노란 초코보 모양 공기 튜브 — 주황 부리, 머리 깃털
    name: '초코보 튜브', layer: 'floor', w: 26, h: 22, flip: true,
    draw(d) {
      sandShadow(d, 12, 21, 12, 0, 0.22);
      fillOval(11, 16, 10.5, 4.2, (x, y, nx, ny) => d.p(x, y, ny < -0.5 ? '#fff3a8' : ny > 0.5 ? '#e8a92a' : '#ffd84a'));
      roomArt(d, ['.y..', 'yy.y', 'yyyy'], { y: '#e8a92a' }, 0, 10);    // 꼬리 깃털
      fillOval(9, 15, 4, 1.8, (x, y) => d.p(x, y, '#f2c23a'));          // 날개
      d.r(18, 6, 4, 9, '#ffd84a'); d.p(18, 6, '#fff3a8'); d.r(21, 6, 1, 9, '#e8a92a');  // 목
      fillOval(21, 5, 3.6, 3.2, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.6 ? '#fff3a8' : '#ffd84a'));  // 머리
      d.r(24, 5, 2, 1, '#ff9a3c'); d.r(24, 6, 1, 1, '#d9661c');          // 부리
      d.p(22, 4, '#3d2a1a'); d.p(22, 3, '#ffffff');                     // 눈
      [[19, 1], [20, 0], [21, 1], [18, 2]].forEach(([x, y]) => d.p(x, y, '#e8a92a'));  // 머리 깃털
    },
  },
  bombRaft: {
    // 봄 튜브 (홍련제 2026 보상 "잔디밭 봄 래프트" 참고): 동그란 봄 모양 공기 튜브 — 주황 몸, 심술 눈썹, 씩 웃는 입, 머리 위 불꽃 장식
    name: '봄 튜브', layer: 'floor', w: 20, h: 22, flip: false,
    draw(d) {
      sandShadow(d, 10, 21, 9, 0, 0.22);
      roomArt(d, ['..y.y..', '.yoyoy.', 'yoooooy'], { y: '#ffd84a', o: '#ff9a3c' }, 6, 2);  // 불꽃 장식
      fillOval(10, 13, 8.4, 7.4, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.9 ? '#ffc07a' : nx + ny > 0.9 ? '#d9661c' : '#ff9a3c'));
      d.r(5, 10, 3, 2, '#ffffff'); d.r(12, 10, 3, 2, '#ffffff');         // 눈
      d.p(6, 11, '#3d2a1a'); d.p(13, 11, '#3d2a1a');
      d.r(4, 8, 3, 1, '#5a2a10'); d.r(13, 8, 3, 1, '#5a2a10');           // 심술 눈썹
      d.p(7, 9, '#5a2a10'); d.p(12, 9, '#5a2a10');
      d.r(6, 15, 8, 2, '#5a2a10'); d.r(7, 15, 6, 1, '#ffffff');          // 웃는 입
      d.p(5, 14, '#5a2a10'); d.p(14, 14, '#5a2a10');
    },
  },
  fishingGear: {
    // 낚시 도구 (코스타 델 솔은 낚시터이기도 해요): 모래에 꽂은 낚싯대(줄이 흔들려요) · 청록 태클 상자 · 물고기 든 바구니
    name: '낚시 도구', layer: 'floor', w: 26, h: 30, flip: true,
    draw(d, t) {
      sandShadow(d, 13, 29, 12, 0, 0.22);
      for (let i = 0; i <= 22; i += 1) d.p(Math.round(3 + i * 0.75), Math.round(28 - i * 1.25), i < 8 ? '#8a5a34' : '#d9a066');  // 낚싯대
      fillOval(6, 24, 1.5, 1.5, (x, y) => d.p(x, y, '#9aa3ad'));        // 릴
      const sw = Math.sin(t * 1.5) * 1.5;
      for (let i = 1; i <= 10; i += 1) d.p(Math.round(19 + i * 0.5 + sw * (i / 10)), 1 + i, 'rgba(255,255,255,0.6)');  // 낚싯줄
      d.r(7, 22, 8, 6, '#24b3a8'); d.r(7, 22, 8, 1, '#5fe0d0'); d.r(7, 27, 8, 1, '#137a74');  // 태클 상자
      d.r(9, 21, 4, 1, '#137a74'); d.r(10, 24, 2, 1, '#e8a92a');
      d.r(16, 21, 9, 7, '#d9b15c');                                     // 물고기 바구니
      for (let y = 22; y < 28; y += 2) for (let x = 16; x < 25; x += 2) d.p(x + (y % 4 ? 1 : 0), y, '#b08a3e');
      d.r(16, 21, 9, 1, '#b08a3e');
      roomArt(d, ['.s..s', 'sss.s', '.ssss', 'sss.s'], { s: '#9fc8e8' }, 18, 17);  // 물고기 꼬리
      d.p(19, 18, '#e6f4ff');
    },
  },
  moonfireAd: {
    // 홍련제 광고판 (홍련제 보상 "문파이어 페어 광고" 참고): 기둥 두 개에 건 간판 — "MOONFIRE" 글자, 위에 봄 얼굴 장식
    name: '홍련제 광고판', layer: 'floor', w: 40, h: 26, flip: false,
    draw(d) {
      sandShadow(d, 20, 25, 17, 0, 0.22);
      d.r(4, 16, 2, 9, '#8a5a34'); d.r(34, 16, 2, 9, '#8a5a34');
      d.r(0, 6, 40, 11, '#ff9a3c'); d.r(1, 7, 38, 9, '#fff3d6');          // 간판
      d.text('MOONFIRE', 3, 9, '#d9661c');
      for (let x = 2; x < 38; x += 4) { d.p(x, 15, '#ffd84a'); d.p(x + 1, 15, '#5fe0d0'); }  // 아래 장식 점
      fillOval(20, 3.2, 3.2, 3, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.6 ? '#ffc07a' : '#ff9a3c'));  // 봄 얼굴
      d.p(19, 3, '#3d2a1a'); d.p(21, 3, '#3d2a1a'); d.r(19, 5, 3, 1, '#5a2a10');
      d.p(20, 0, '#ffd84a'); d.p(18, 0, '#ffd84a'); d.p(22, 0, '#ffd84a');
    },
  },
  gull: {
    // 모래 위 갈매기 (라노시아 바닷가 갈매기): 하얀 몸 · 회색 날개 · 노란 부리, 가끔 모래를 콕콕
    name: '갈매기', layer: 'floor', w: 12, h: 12, flip: true,
    draw(d, t) {
      sandShadow(d, 6, 11, 4, 0, 0.22);
      const peck = (t % 3) < 0.6;
      roomArt(d, [
        '...gggww...',
        '.ggggggwww.',
        'dggggggwww.',
        '.ddgggwwww.',
        '....wwwww..',
      ], { g: '#9aa3ad', d: '#3d4552', w: '#ffffff' }, 0, 4);
      d.r(4, 9, 1, 2, '#e8a92a'); d.r(6, 9, 1, 2, '#e8a92a');            // 다리
      d.r(3, 11, 2, 1, '#e8a92a'); d.r(6, 11, 2, 1, '#e8a92a');
      if (peck) {                                                     // 머리 숙여 콕
        d.r(9, 6, 2, 3, '#ffffff'); d.p(10, 6, '#3d2a1a'); d.r(11, 8, 1, 2, '#ffd84a');
      } else {
        d.r(8, 1, 3, 3, '#ffffff'); d.p(9, 2, '#3d2a1a'); d.r(11, 2, 1, 1, '#ffd84a'); d.p(11, 3, '#e8a92a');
        d.r(8, 4, 2, 1, '#ffffff');
      }
    },
  },
  kite: {
    // 하늘 높이 뜬 마름모 연 (꼬리가 바람에 나풀나풀)
    name: '연', layer: 'wall', w: 18, h: 30, flip: true,
    draw(d, t) {
      const bob = Math.round(Math.sin(t * 1.3));
      const cy = 6 + bob;
      for (let y = 0; y <= 12; y += 1) {
        const hw = y <= 4 ? Math.round(y * 1.6) : Math.round((12 - y) * 0.9);
        for (let x = -hw; x <= hw; x += 1) {
          const top = y <= 4;
          const c = x < 0 ? (top ? '#ff7aa2' : '#5fe0d0') : (top ? '#ffd84a' : '#7cc8f0');
          d.p(9 + x, y + bob, c);
        }
      }
      d.r(9, bob, 1, 13, '#fff8ec'); d.r(3, cy - 2, 13, 1, '#fff8ec');   // 살
      for (let i = 0; i < 15; i += 1) {                             // 꼬리
        const x = 9 + Math.round(Math.sin(t * 4 - i * 0.6) * 1.5);
        const y = 13 + i + bob;
        if (y > 29) break;
        d.p(x, y, '#ffffff');
        if (i % 5 === 3) { d.p(x - 1, y, '#ff7aa2'); d.p(x + 1, y, '#ffd84a'); }
      }
      for (let i = 0; i < 18; i += 1) {                             // 연줄
        const y = 12 + i;
        if (y > 29) break;
        d.p(8 - Math.round(i * 0.45), y, 'rgba(255,255,255,0.45)');
      }
    },
  },
  sailboat: {
    // 바다 위 돛단배 (물결에 둥실둥실)
    name: '돛단배', layer: 'wall', w: 22, h: 22, flip: true,
    draw(d, t) {
      const bob = Math.round(Math.sin(t * 1.6));
      for (let y = 15; y <= 18; y += 1) {                           // 배 몸통
        const inset = y - 15;
        d.r(2 + inset, y + bob, 19 - inset * 2, 1, y === 16 ? '#24b3a8' : y === 18 ? '#137a74' : '#fff8ec');
      }
      d.r(11, 1 + bob, 1, 14, '#8a5a34');                           // 돛대
      for (let y = 2; y <= 13; y += 1) {                            // 큰 돛
        const w = Math.round(((y - 2) / 11) * 7);
        for (let x = 12; x <= 12 + w; x += 1) {
          d.p(x, y + bob, y >= 9 && y <= 10 ? '#ff7aa2' : x === 12 + w ? '#eadfcc' : '#ffffff');
        }
      }
      for (let y = 4; y <= 13; y += 1) {                            // 작은 돛
        const w = Math.round(((y - 4) / 9) * 5);
        for (let x = 10 - w; x <= 10; x += 1) d.p(x, y + bob, x === 10 - w ? '#eadfcc' : '#fff8ec');
      }
      d.r(12, bob, 2, 1, '#5fe0d0');                                // 깃발
      const ph = Math.floor(t * 3) % 4;
      for (let x = 0; x < 22; x += 1) {                             // 물결
        if ((x + ph) % 4 === 0) d.p(x, 19, 'rgba(255,255,255,0.75)');
        if ((x + ph + 2) % 6 === 0) d.p(x, 20, 'rgba(255,255,255,0.45)');
      }
    },
  },
  dolphin: {
    // 바다에서 뛰어오르는 돌고래 (5초마다 한 번, 쉴 때는 등지느러미만 슥 지나가요)
    name: '돌고래', layer: 'wall', w: 32, h: 22, flip: true,
    draw(d, t) {
      const SPRITE = [
        '......dd........',
        '.....ddbb.......',
        't..dbbbbbbbbb...',
        'ttdbbbbbbbbbbeb.',
        't.bbwwwwwwwwbbbb',
        '....ww.dd.wwww..',
        '.......d........',
      ];
      const pal = { d: '#3f5f8c', b: '#7c9cc8', w: '#e6eef8', e: '#1a2440', t: '#3f5f8c' };
      const water = 18;
      const cycle = t % 5;
      if (cycle < 1.6) {
        const p = cycle / 1.6;
        const cx = 6 + 20 * p;
        const cy = water - 1 - 13 * Math.sin(Math.PI * p);
        const k = Math.cos(Math.PI * p) * 0.55;                      // 올라갈 땐 코가 위로, 내려갈 땐 아래로
        SPRITE.forEach((row, sy) => [...row].forEach((ch, sx) => {
          if (!pal[ch]) return;
          const x = Math.round(cx + sx - 8);
          const y = Math.round(cy + sy - 3 - (sx - 8) * k);
          if (y < water) d.p(x, y, pal[ch]);
        }));
        if (p < 0.25 || p > 0.75) {                                 // 물보라
          const sxp = p < 0.25 ? 6 : 26;
          const a = p < 0.25 ? 1 - p * 4 : (p - 0.75) * 4;
          [[-3, -2], [-1, -3], [1, -4], [3, -2], [-2, -1], [2, -1], [0, -2]]
            .forEach(([dx, dy]) => d.p(sxp + dx, water + dy, `rgba(255,255,255,${(0.9 * a).toFixed(2)})`));
        }
      } else {
        const p = (cycle - 1.6) / 3.4;
        const fx = Math.round(4 + 22 * p);
        d.p(fx, water - 3, '#3f5f8c'); d.r(fx - 1, water - 2, 2, 1, '#3f5f8c'); d.r(fx - 2, water - 1, 3, 1, '#3f5f8c');
        for (let i = 3; i < 10; i += 2) d.p(fx - i, water, `rgba(255,255,255,${(0.75 - i * 0.07).toFixed(2)})`);
      }
      const ph = Math.floor(t * 2) % 3;
      for (let x = 0; x < 32; x += 3) d.p(x + ph, water + 1, 'rgba(255,255,255,0.35)');  // 잔물결
    },
  },
  airship: {
    // 비공정: 하늘을 나는 나무 배 — 위엔 하얀 기낭, 뒤엔 빙글빙글 프로펠러, 뱃전엔 불 켜진 둥근 창 (천천히 둥실)
    name: '비공정', layer: 'wall', w: 40, h: 24, flip: true,
    draw(d, t) {
      const bob = Math.round(Math.sin(t * 0.9));
      const o = 1 + bob;
      roomArt(d, ['..cc', '.ccc', 'cccc', '.ccc'], { c: '#c9bca4' }, 2, o + 1);   // 꼬리 날개
      fillOval(20, o + 5, 15, 5, (x, y, nx, ny) => {                    // 기낭
        let c = ny < -0.45 ? '#ffffff' : ny > 0.5 ? '#d9d2c4' : '#f4f1ea';
        if (x % 5 === 0 && Math.abs(ny) < 0.85) c = '#d9d2c4';
        d.p(x, y, c);
      });
      [12, 20, 28].forEach((x) => d.r(x, o + 10, 1, 3, '#8a5a34'));      // 밧줄
      for (let y = 13; y <= 18; y += 1) {                              // 뱃몸
        const x0 = 8 + Math.max(0, y - 16);
        const x1 = 34 - Math.max(0, (y - 14) * 2);
        d.r(x0, y + bob, x1 - x0 + 1, 1, y === 13 ? '#d9a066' : y === 18 ? '#6b4423' : y % 2 ? '#a06a3c' : '#8a5a34');
      }
      d.r(34, 12 + bob, 2, 2, '#a06a3c'); d.p(36, 12 + bob, '#d9a066');  // 뱃머리
      [13, 18, 23, 28].forEach((x) => d.p(x, 15 + bob, '#fff3a8'));      // 둥근 창
      d.r(19, 16 + bob, 6, 2, '#6b4423');                                // 옆 지느러미
      const spin = Math.floor(t * 8) % 2;                                // 프로펠러
      d.r(6, 15 + bob, 2, 1, '#5c6570');
      if (spin) d.r(4, 12 + bob, 1, 7, '#9aa3ad'); else d.r(2, 15 + bob, 5, 1, '#9aa3ad');
      d.p(4, 15 + bob, '#3d4552');
    },
  },
  galleon: {
    // 림사 로민사 범선: 하얀 돛을 활짝 편 세 돛대 나무 범선 (남색 띠 · 돛대 깃발), 물결에 흔들려요
    name: '림사 로민사 범선', layer: 'wall', w: 40, h: 34, flip: true,
    draw(d, t) {
      const bob = Math.round(Math.sin(t * 1.1));
      [12, 21, 30].forEach((x, i) => {
        d.r(x, 2 + bob, 1, 22, '#6b4423');                               // 돛대
        d.r(x, 1 + bob, 3, 1, '#245f9a');                               // 깃발
        [[5, 7], [13, 6]].forEach(([y0, hgt], k) => {                    // 돛 두 장
          const w = i === 1 ? 10 : 8;
          for (let y = 0; y < hgt; y += 1) {
            const belly = Math.round(Math.sin((Math.PI * y) / hgt) * 1.2);
            for (let xx = -w / 2 - belly; xx < w / 2 + belly; xx += 1) {
              const c = i === 1 && k === 0 && (y === 2 || y === 3) ? '#245f9a' : xx > w / 2 - 2 ? '#e2d4bc' : '#fff8ec';
              d.p(Math.round(x + xx + 0.5), y0 + y + bob, c);
            }
          }
          d.r(x - w / 2, y0 - 1 + bob, w + 1, 1, '#8a5a34');             // 활대
        });
      });
      for (let i = 0; i <= 5; i += 1) d.p(35 + i, 22 - Math.round(i * 0.9) + bob, '#8a5a34');  // 뱃머리 기둥
      for (let y = 22; y <= 29; y += 1) {                              // 뱃몸
        const x0 = y <= 24 ? 3 : 3 + (y - 24);
        const x1 = 36 - Math.max(0, (y - 23) * 1.4);
        d.r(x0, y + bob, Math.round(x1 - x0 + 1), 1, y === 22 ? '#d9a066' : y === 25 ? '#245f9a' : y === 29 ? '#5a3a22' : y % 2 ? '#8a5a34' : '#a06a3c');
      }
      d.r(3, 19 + bob, 8, 3, '#a06a3c'); d.r(3, 19 + bob, 8, 1, '#d9a066'); d.p(5, 20 + bob, '#fff3a8'); d.p(8, 20 + bob, '#fff3a8');  // 고물 선실
      for (let x = 8; x < 32; x += 5) d.r(x, 24 + bob, 2, 1, '#3d2a1a');   // 포문
      const ph = Math.floor(t * 3) % 4;
      for (let x = 0; x < 40; x += 1) {                                 // 물결
        if ((x + ph) % 4 === 0) d.p(x, 31, 'rgba(255,255,255,0.75)');
        if ((x + ph + 2) % 6 === 0) d.p(x, 32, 'rgba(255,255,255,0.45)');
      }
    },
  },
  bombBalloon: {
    // 봄 풍선 (홍련제 2024 보상 "통통 봄 풍선" 참고): 끈 달린 봄 얼굴 풍선이 하늘에 둥실
    name: '봄 풍선', layer: 'wall', w: 14, h: 26, flip: false,
    draw(d, t) {
      const bob = Math.round(Math.sin(t * 1.4) * 1.2);
      roomArt(d, ['y.y.y', 'oyoyo'], { y: '#ffd84a', o: '#ff9a3c' }, 5, 1 + bob);  // 불꽃 장식
      fillOval(7, 8 + bob, 5.5, 5.2, (x, y, nx, ny) => d.p(x, y, nx + ny < -0.8 ? '#ffc07a' : nx + ny > 0.9 ? '#d9661c' : '#ff9a3c'));
      d.p(4, 7 + bob, '#ffffff'); d.p(9, 7 + bob, '#ffffff'); d.p(5, 7 + bob, '#3d2a1a'); d.p(10, 7 + bob, '#3d2a1a');
      d.r(4, 6 + bob, 2, 1, '#5a2a10'); d.r(9, 6 + bob, 2, 1, '#5a2a10');
      d.r(5, 10 + bob, 4, 1, '#5a2a10'); d.r(6, 10 + bob, 2, 1, '#ffffff');
      d.p(7, 14 + bob, '#d9661c');                                      // 묶은 꼭지
      for (let y = 15 + bob; y <= 25; y += 1) d.p(7 + Math.round(Math.sin(t * 2 + y * 0.5) * 0.8), y, 'rgba(255,255,255,0.75)');  // 끈
    },
  },
  gulls: {
    // 갈매기 떼: 하늘에서 날갯짓하며 빙글빙글 도는 갈매기 세 마리
    name: '날아가는 갈매기', layer: 'wall', w: 30, h: 16, flip: true,
    draw(d, t) {
      const UP = ['#...#', '.#.#.', '..#..'];
      const DOWN = ['.....', '##.##', '..#..'];
      [[4, 6, 0], [14, 2, 1.7], [22, 8, 3.1]].forEach(([x0, y0, ph]) => {
        const x = Math.round(x0 + Math.cos(t * 0.6 + ph) * 2.5);
        const y = Math.round(y0 + Math.sin(t * 0.6 + ph) * 2);
        const art = Math.floor(t * 4 + ph * 2) % 2 ? UP : DOWN;
        roomArt(d, art, { '#': '#f4f6fa' }, x, y);
        d.p(x + 2, y + 2, '#5c6570');
      });
    },
  },
  buoy: {
    // 부표: 물결에 까딱까딱 흔들리는 노란 부표 (꼭대기 불빛은 밤에 깜빡여요)
    name: '부표', layer: 'wall', w: 10, h: 16, flip: false,
    draw(d, t) {
      const bob = Math.round(Math.sin(t * 1.8));
      d.r(4, 1 + bob, 2, 2, '#c9bca4');                                  // 불빛 자리
      d.r(4, 3 + bob, 2, 3, '#5c6570');
      for (let y = 6; y <= 11; y += 1) {
        const hw = 1 + Math.round((y - 6) * 0.6);
        d.r(5 - hw, y + bob, hw * 2, 1, y === 8 || y === 9 ? '#ffffff' : '#ffd84a');
        d.p(5 - hw, y + bob, '#fff3a8'); d.p(4 + hw, y + bob, '#e8a92a');
      }
      d.r(1, 12 + bob, 8, 1, '#e8a92a');
      const ph = Math.floor(t * 2) % 3;
      for (let x = 0; x < 10; x += 3) d.p(x + ph, 13, 'rgba(255,255,255,0.7)');
      d.r(2, 14, 6, 1, 'rgba(255,255,255,0.35)');
    },
    glow(d, t, it, env) {
      if (!roomDark(env)) return;
      const bob = Math.round(Math.sin(t * 1.8));
      if (t % 2 < 1) {
        glowHalo(d, 5, 2 + bob, 4, '255,240,160', 0.5);
        d.r(4, 1 + bob, 2, 2, '#fff3a8');
      }
    },
  },
  leviathan: {
    // 리바이어선 (바다의 신): 바다 위로 푸른 몸을 둥글게 내밀었다 잠기는 거대한 바다뱀 —
    // 비늘 · 반투명 등지느러미, 금빛 눈과 뒤로 뻗은 머리 지느러미, 물보라
    name: '리바이어선', layer: 'wall', w: 56, h: 32, flip: true,
    draw(d, t) {
      const water = 28;
      const rise = 0.8 + 0.2 * Math.sin(t * 0.8);
      const BODY = ['#9fd8f0', '#5fb0d8', '#3a7fb8', '#2f6aa6', '#cdeeff'];
      [[11, 8], [29, 9.5]].forEach(([cx, r]) => {                     // 둥글게 솟은 몸 두 개
        for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x += 1) {
          const dx = Math.abs(x - cx);
          const top = Math.round(water - Math.sqrt(Math.max(0, r * r - dx * dx)) * 1.4 * rise);
          for (let k = 0; k < 5; k += 1) {
            const y = top + k;
            if (y >= water) break;
            d.p(x, y, k === 2 && (x + y) % 3 === 0 ? '#2a5f98' : BODY[k]);
          }
          if (Math.round(x - cx) % 3 === 0 && dx < r - 1) {              // 등지느러미
            d.p(x, top - 1, '#5fe0d0'); d.p(x - 1, top - 1, 'rgba(95,224,208,0.55)');
            d.p(x, top - 2, '#5fe0d0'); d.p(x, top - 3, '#b8fff6');
          }
        }
      });
      const hy = Math.round(water - 21 * rise);                         // 머리 꼭대기 줄
      for (let y = hy + 5; y < water; y += 1) {                        // 목 (물에서 비스듬히 솟아요)
        const k = (water - y) / (water - hy - 5);
        const x = Math.round(44 + k * 4);
        d.r(x, y, 5, 1, '#3a7fb8'); d.p(x, y, '#5fb0d8'); d.p(x + 4, y, '#cdeeff');
        if (y % 3 === 0) d.p(x + 2, y, '#2a5f98');
        if (y % 3 === 1) d.p(x - 1, y, '#5fe0d0');
      }
      fillOval(50, hy + 3, 4.5, 3.3, (x, y, nx, ny) => d.p(x, y, ny < -0.4 ? '#7cc8f0' : ny > 0.4 ? '#2a5f98' : '#3a7fb8'));  // 머리
      d.r(53, hy + 3, 3, 2, '#3a7fb8'); d.r(53, hy + 5, 2, 1, '#cdeeff'); d.p(55, hy + 3, '#2a5f98');  // 주둥이 · 턱
      d.r(50, hy + 2, 2, 1, '#ffd84a'); d.p(51, hy + 2, '#fff3a8');        // 금빛 눈
      [[46, hy + 1], [45, hy], [44, hy - 1], [47, hy - 1], [46, hy - 2], [45, hy + 3], [44, hy + 4], [48, hy]]
        .forEach(([x, y]) => d.p(x, y, '#5fe0d0'));                      // 머리 지느러미
      d.p(43, hy - 2, '#b8fff6'); d.p(43, hy + 5, '#b8fff6');
      const ph = Math.floor(t * 3) % 3;
      [[2, 0], [19, 1], [21, 0], [38, 1], [43, 0], [49, 1]].forEach(([x, k]) => {  // 물보라
        d.p(x, water - 1 - ((k + ph) % 2), 'rgba(255,255,255,0.85)');
        d.p(x + 1, water - 2 - ((k + ph) % 2), 'rgba(255,255,255,0.5)');
      });
      for (let x = 0; x < 56; x += 3) d.p(x + ph, water, 'rgba(255,255,255,0.5)');  // 잔물결
      d.r(0, water + 1, 56, 1, 'rgba(255,255,255,0.2)');
    },
  },
};

// 꾸미기 칸에 보여 줄 순서 (놓는 곳마다 나눠서 보여 줘요)
const ROOM_PICK_ORDER = [
  // 모래 위에 두기
  'parasol', 'islandParasolTable', 'lounger', 'islandChair', 'hammock', 'campingTent', 'drinkTable', 'shavedIce', 'cooler',
  'lemonadeStand', 'tikiBar', 'orangeCrate', 'waterBombStand', 'portablePool', 'bbqSpit', 'bonfire', 'summerBonfire',
  'tikiTorch', 'moonfireLantern', 'toroLantern', 'seastoneBrazier', 'windChime', 'ornamentalBamboo', 'moonfireTower',
  'moonfireAd', 'sign', 'dhow', 'anchor', 'barrels', 'fishingGear', 'surfboard', 'woodenBucket', 'bucket', 'sandcastle',
  'beachBall', 'mograft', 'chocoboRaft', 'bombRaft', 'palmSmall', 'bananaTree', 'roselleHedge', 'blueCoral', 'crab', 'gull',
  // 모래에 깔기
  'towel', 'swimRing', 'shells',
  // 뒤쪽 하늘 · 바다
  'kite', 'bombBalloon', 'gulls', 'airship', 'sailboat', 'galleon', 'buoy', 'dolphin', 'leviathan',
];

/* ---------- 처음 방 ----------
   배경은 코스타 델 솔 바닷가 하나, 바닥은 흰 모래사장 하나예요 (wall · floor는 저장 모양을 지키려고 남겨 둬요).
   처음 방: 파라솔 아래 선베드와 열대 음료, 양옆엔 티키 횃불, 앞에는 타월 · 비치볼 · 모래성 · 꽃게, 바다엔 돛단배 · 하늘엔 연 */
const DEFAULT_ROOM = {
  v: ROOM_VERSION,
  wall: 'costa',
  floor: 'beach',
  items: [
    { id: 'b-kite', type: 'kite', x: 60, y: 14, flip: false },
    { id: 'b-boat', type: 'sailboat', x: 101, y: 40, flip: false },
    { id: 'b-towel', type: 'towel', x: 66, y: 98, flip: false },
    { id: 'b-shells', type: 'shells', x: 146, y: 80, flip: false },
    { id: 'b-parasol', type: 'parasol', x: 104, y: 56, flip: false },
    { id: 'b-lounger', type: 'lounger', x: 112, y: 78, flip: false },
    { id: 'b-drink', type: 'drinkTable', x: 95, y: 75, flip: false },
    { id: 'b-torch-l', type: 'tikiTorch', x: 78, y: 62, flip: false },
    { id: 'b-torch-r', type: 'tikiTorch', x: 160, y: 60, flip: false },
    { id: 'b-ball', type: 'beachBall', x: 100, y: 96, flip: false },
    { id: 'b-castle', type: 'sandcastle', x: 140, y: 88, flip: false },
    { id: 'b-bucket', type: 'bucket', x: 164, y: 97, flip: false },
    { id: 'b-crab', type: 'crab', x: 120, y: 101, flip: false },
  ],
};

// 바닥 한 줄(y)이 왼쪽 몇 칸부터 오른쪽 몇 칸까지인지 (원근 때문에 앞으로 올수록 넓어요)
function floorSpan(y) {
  const k = Math.round((BACK.x0 * (ROOM_H - 1 - y)) / (ROOM_H - 1 - BACK.y1));
  return [k, ROOM_W - 1 - k];
}

const hexCache = new Map();
function hexRGB(hex) {
  if (!hexCache.has(hex)) hexCache.set(hex, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  return hexCache.get(hex);
}
const shade = ([r, g, b], k) => [Math.round(r * k), Math.round(g * k), Math.round(b * k)];

// 두 색을 k만큼 섞어요 (0이면 a, 1이면 b)
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

/* "코스타 델 솔 바닷가" (파판14 동부 라노시아의 해변 휴양지)
   울다하 상인 게게루쥬가 사들여 "남쪽 섬나라풍"으로 꾸민 곳 — 흰 모래, 야자수와 열대 꽃,
   맑은 바다 위로 나무 다리가 이어진 물 위 오두막, 빛나는 산호초, 물가의 회색 바위, 곶 위의 등대,
   노을 (이곳 음악 이름이 "Ruby Sunrise"), 여름 축제 때의 줄 전구 · 불꽃놀이.
   이 배경은 방이 아니라 탁 트인 바닷가예요: 벽 · 천장 · 모서리 선 없이 미니룸 칸 전체(188×112)를
   풍경 한 장으로 깔아요 (paintRoomBase). 풍경은 시간대마다 한 번만 만들어 두고(costaScene),
   물거품 · 반짝임 · 배 · 갈매기 · 등대 불빛 · 줄 전구 · 별 · 불꽃은 그릴 때마다 위에 그려요
   (하늘 · 바다 · 모래 칸에만 그려서 오두막이나 야자수 앞으로 튀어나오지 않아요).
   하늘은 보는 사람 컴퓨터의 시계를 따라 바뀌어요:
   5~8시 일출(푸른빛이 도는 새벽 하늘) · 8~17시 낮(파란 하늘) · 17~20시 일몰(노을) · 20~5시 밤(달 · 별 · 선명한 불꽃) */
const COSTA_HORIZON = 44;                     // 하늘 마지막 줄 (그 아래가 바다)
const COSTA_SHORE = 66;                       // 물거품 줄 (그 아래가 모래사장)
const COSTA_HUTS = [60, 84, 140];             // 물 위 오두막 가운데 자리

// 시간대마다 하늘 · 바다 · 해(달) · 구름 · 먼 섬 색과, 풍경(절벽 · 오두막 · 야자수 · 모래)에 씌울 빛(light)
const COSTA_TIMES = {
  dawn: {   // 일출: 위는 푸른 새벽빛, 수평선 쪽은 분홍 · 살구빛
    sky: ['#1f3a7a', '#24468a', '#2a5298', '#335ea4', '#3f6aae', '#4e76b6', '#6080bc', '#7488c0',
      '#8a8ec2', '#a294c2', '#ba9abe', '#d0a2b8', '#e2acb0', '#eebaa8', '#f6c8a2', '#fbd6a0'],
    sea: ['#4a5a9e', '#46669f', '#4274aa', '#3c84b4', '#3794bc', '#36a2c0', '#3cb0c2', '#48bcc4',
      '#58c8c6', '#6cd2c8', '#80dccc', '#96e4d0', '#aaeed4', '#bef2da'],
    sun: { u: 106, v: 40, r: 8, core: '#fffbe8', rim: '#ffe0a0', glow: '#ffd0a0', glowR: 7 },
    reflect: '#ffe6b0',
    cloud: ['#8a8ac8', '#ffc8b4'],
    island: ['#6a78a8', '#56649a'],
    light: { color: '#7f9ad8', k: 0.12, bright: 0.96 },
    gull: '#3a3a66',
    beam: 0.45,
  },
  day: {    // 낮: 파란 하늘, 높이 뜬 해, 하얀 구름, 쨍한 바다
    sky: ['#2f6fd0', '#3478d4', '#3a80d8', '#4088dc', '#4890e0', '#5098e2', '#58a0e6', '#62a8e8',
      '#6cb0ea', '#78b8ec', '#84c0ee', '#90c8f0', '#9ed0f2', '#acd8f4', '#bae0f6', '#c8e8f8'],
    sea: ['#2a78c8', '#2884cc', '#2690cf', '#249cd0', '#26a8d0', '#2cb4d0', '#36bfcf', '#44c9ce',
      '#56d2cd', '#6adacd', '#80e2ce', '#96e8d2', '#aceed6', '#c0f2dc'],
    sun: { u: 150, v: 10, r: 6, core: '#ffffff', rim: '#fff6c8', glow: '#fffbe0', glowR: 9 },
    reflect: null,
    cloud: ['#ffffff', '#f4f8ff'],
    island: ['#7ab0a8', '#5e9a94'],
    light: { color: '#fff6e0', k: 0.04, bright: 1.1 },
    gull: '#46506e',
    beam: 0,
  },
  dusk: {   // 일몰: 노을
    sky: ['#2b2160', '#36246a', '#442873', '#552b7a', '#6a2f7e', '#80337f', '#97387c', '#ad3f78',
      '#c24a72', '#d4586c', '#e36a66', '#ee7f60', '#f6965c', '#fbae5c', '#fdc462', '#fed772'],
    sea: ['#5a4f9e', '#54589f', '#4a68a8', '#3f7cb2', '#3790ba', '#33a3bf', '#36b4c2', '#41c3c4',
      '#52d0c6', '#66dbc9', '#7ce4cc', '#93ebd0', '#a8f0d4', '#bdf4da'],
    sun: { u: 112, v: 43, r: 9, core: '#fff4d0', rim: '#ffd98a', glow: '#ffd98a', glowR: 6 },
    reflect: '#ffd98a',
    cloud: ['#c8638a', '#ffc49a'],
    island: ['#9a6a8e', '#7a5a8a'],
    light: null,
    gull: '#3a2440',
    beam: 0.6,
  },
  night: {  // 밤: 어두운 밤하늘에 달 · 별, 산호초는 더 밝게 빛나고 불꽃은 선명하게
    sky: ['#05061a', '#070820', '#090a26', '#0b0d2c', '#0d1032', '#0f1338', '#11163e', '#131a44',
      '#161e4a', '#1a2350', '#1e2856', '#232e5c', '#283462', '#2e3a68', '#34416e', '#3a4874'],
    sea: ['#1c2450', '#1a2a56', '#18305c', '#163862', '#154068', '#14486c', '#155070', '#165872',
      '#186074', '#1c6876', '#227078', '#28787a', '#30807c', '#38887e'],
    moon: { u: 150, v: 12, r: 5 },
    reflect: '#c8d4f0',
    cloud: ['#1c2048', '#2a2e5c'],
    island: ['#1c1e40', '#141632'],
    light: { color: '#101640', k: 0.5, bright: 0.62 },
    sandLight: { color: '#3c4c94', k: 0.5, bright: 0.8 },   // 모래는 달빛을 받아 푸르스름하게
    gull: null,
    beam: 0.85,
    stars: true,
  },
};

// 지금 시간대 (보는 사람 컴퓨터의 시계 기준)
let costaTimeForce = null;   // 시험용: 'dawn' · 'day' · 'dusk' · 'night'를 넣으면 시계와 상관없이 그 시간대로 그려요
function costaTime(now = new Date()) {
  if (costaTimeForce) return costaTimeForce;
  const h = now.getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}
const costaCache = {};

// 하늘 색 (두 색 사이는 바둑판 점으로 섞어서 도트 느낌 그대로 부드럽게)
function costaSkyColor(T, u, v) {
  const f = Math.min(1, Math.max(0, v / COSTA_HORIZON)) * (T.sky.length - 1);
  const i = Math.floor(f);
  const frac = f - i;
  const next = Math.min(T.sky.length - 1, i + 1);
  return T.sky[frac > 0.66 || (frac > 0.33 && (u + v) % 2) ? next : i];
}

// 바다 색 (수평선 쪽은 하늘빛을 머금고, 물가로 올수록 맑은 옥빛)
function costaSeaColor(T, v) {
  const k = (v - COSTA_HORIZON - 1) / (COSTA_SHORE - COSTA_HORIZON - 1);
  return T.sea[Math.min(T.sea.length - 1, Math.max(0, Math.floor(k * T.sea.length)))];
}

// 흰 모래 (앞으로 올수록 밝게, 바람이 만든 잔물결 무늬, 모래 알갱이 · 조개껍데기)
function costaSandColor(u, v) {
  let c = mix(hexRGB('#e6d4b0'), hexRGB('#f7ecd6'), Math.min(1, (v - COSTA_SHORE - 3) / 30));
  if ((v * 3 + Math.round(Math.sin(u * 0.15 + v) * 2)) % 9 === 0) c = mix(c, hexRGB('#d6bf98'), 0.45);
  const n = roomHash(u * 5, v * 7);
  if (n < 0.06) return mix(c, hexRGB('#c9ad84'), 0.55);
  if (n > 0.994) return hexRGB(n > 0.997 ? '#ffc0cc' : '#ffffff');
  return c;
}

// 시간대의 빛을 씌워요 (밤엔 어둡고 푸르게, 새벽엔 살짝 푸르게, 낮엔 조금 밝게)
function costaLit(T, c, light = T.light) {
  if (!light) return c;
  return shade(mix(c, hexRGB(light.color), light.k), light.bright).map((x) => Math.min(255, x));
}

// 바닷가 풍경 한 장 (px: 칸마다 색, kind: sky · sun · sea · sand · thing · glow)
// glow는 창 불빛 · 줄 전구 · 등대 불빛처럼 밤에도 어두워지지 않는 칸이에요
function costaScene(time) {
  if (costaCache[time]) return costaCache[time];
  const T = COSTA_TIMES[time];
  const night = time === 'night';
  const W = ROOM_W;
  const H = ROOM_H;
  const HZ = COSTA_HORIZON;
  const SH = COSTA_SHORE;
  const orb = T.sun || T.moon;   // 물에 비치는 해 · 달
  const px = new Array(W * H);
  const kind = new Array(W * H);
  const put = (u, v, c, k = 'thing') => {
    u = Math.round(u); v = Math.round(v);
    if (u < 0 || u >= W || v < 0 || v >= H) return;
    px[v * W + u] = typeof c === 'string' ? hexRGB(c) : c;
    kind[v * W + u] = k;
  };
  const get = (u, v) => px[v * W + u];

  // 1. 하늘 · 바다 · 모래사장
  for (let v = 0; v < H; v += 1) {
    for (let u = 0; u < W; u += 1) {
      if (v <= HZ) {
        put(u, v, costaSkyColor(T, u, v), 'sky');
      } else if (v < SH) {
        const dv = v - HZ;
        let c = hexRGB(costaSeaColor(T, v));
        if (v % 2 === 0 && (u + v * 5) % 11 < 2) c = mix(c, hexRGB('#ffffff'), night ? 0.08 : 0.2);  // 잔물결
        if (v >= 58 && roomHash(Math.floor(u / 5), Math.floor(v / 2)) < 0.3) {
          c = night ? mix(c, hexRGB('#4fe8d8'), 0.45) : mix(c, hexRGB('#8ff5e2'), 0.4);           // 빛나는 산호초
        }
        if (v >= 59 && roomHash(u, v * 3) < 0.02) c = hexRGB(night ? '#c86a8a' : '#ff9eb0');       // 분홍 산호
        if (T.reflect) {                                                                            // 물에 비친 해 · 달
          const hw = T.moon ? 1 + dv * 0.3 : 2 + dv * 0.55;
          const chance = T.moon ? 0.45 - dv * 0.012 : 0.6 - dv * 0.015;
          if (Math.abs(u - orb.u) <= hw && roomHash(u, v) < chance) c = mix(c, hexRGB(T.reflect), T.moon ? 0.6 : 0.75);
        }
        put(u, v, c, 'sea');
      } else if (v === SH) {
        put(u, v, '#f4fbff', 'sand');                                                              // 물거품
      } else if (v <= SH + 2) {
        put(u, v, v === SH + 1 ? '#d6be98' : '#e0cca8', 'sand');                                   // 젖은 모래
      } else {
        put(u, v, costaSandColor(u, v), 'sand');
      }
    }
  }

  // 2. 밤하늘의 별 (작은 별은 흩뿌리고, 밝은 별 몇 개는 십자 모양)
  const stars = [];
  if (T.stars) {
    for (let v = 0; v <= HZ - 4; v += 1) {
      for (let u = 0; u < W; u += 1) {
        const n = roomHash(u * 13 + 5, v * 7 + 3);
        if (n >= 0.011) continue;
        put(u, v, n < 0.003 ? '#ffffff' : n < 0.007 ? '#c8d4ff' : '#fff0c0', 'sky');
        if (n < 0.006) stars.push([u, v]);
      }
    }
    [[30, 5], [70, 3], [124, 7], [178, 16], [92, 19], [58, 26], [168, 31]].forEach(([u, v]) => {
      put(u, v, '#ffffff', 'sky');
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => put(u + dx, v + dy, mix(get(u + dx, v + dy), hexRGB('#aab8ff'), 0.7), 'sky'));
      stars.push([u, v]);
    });
  }

  // 3. 해 또는 달 + 둘레 빛
  if (T.sun) {
    const s = T.sun;
    for (let v = 0; v <= HZ; v += 1) {
      for (let u = 0; u < W; u += 1) {
        const dd = Math.hypot(u - s.u, v - s.v);
        if (dd <= s.r) put(u, v, dd < s.r - 3 ? s.core : s.rim, 'sun');
        else if (dd <= s.r + s.glowR) put(u, v, mix(get(u, v), hexRGB(s.glow), 0.4 * (1 - (dd - s.r) / s.glowR)), 'sky');
      }
    }
  } else if (T.moon) {
    const m = T.moon;
    for (let v = 0; v <= HZ; v += 1) {
      for (let u = 0; u < W; u += 1) {
        const dd = Math.hypot(u - m.u, v - m.v);
        if (dd <= m.r) {
          const crater = roomHash(u * 3, v * 5) < 0.18 || (u - m.u === 1 && v - m.v === -1) || (u - m.u === -2 && v - m.v === 1);
          put(u, v, crater ? '#d8d2b4' : dd > m.r - 1 && u > m.u ? '#e4dec2' : '#f8f4dc', 'sun');
        } else if (dd <= m.r + 7) {
          put(u, v, mix(get(u, v), hexRGB('#8a9ad0'), 0.35 * (1 - (dd - m.r) / 7)), 'sky');
        }
      }
    }
  }

  // 4. 가로 구름 (일출 · 일몰엔 물든 구름, 낮엔 하얀 구름에 아래쪽 그늘, 밤엔 어스름한 구름)
  [[6, 52, 9], [16, 42, 10], [70, 132, 15], [82, 122, 16], [28, 76, 23], [38, 66, 24], [124, 176, 27], [134, 164, 28],
    [0, 26, 33], [66, 96, 37], [150, 187, 36], [160, 182, 37]].forEach(([a, b, v]) => {
    const base = mix(hexRGB(T.cloud[0]), hexRGB(T.cloud[1]), v / HZ);
    for (let u = a; u <= b; u += 1) {
      if (kind[v * W + u] === 'sun') continue;
      let c = u === a || u === b ? mix(base, get(u, v), 0.5) : base;
      if (night) c = mix(get(u, v), c, 0.7);
      put(u, v, c, 'sky');
      if (time === 'day' && u > a && u < b && kind[(v + 1) * W + u] === 'sky') put(u, v + 1, mix(get(u, v + 1), hexRGB('#dfe8f6'), 0.55), 'sky');
    }
  });

  // 5. 멀리 오른쪽 섬 그림자 (봉우리 두 개)
  for (let u = 146; u < W; u += 1) {
    const h = Math.max(7 - Math.abs(u - 166) / 3, 4.5 - Math.abs(u - 183) / 2.5);
    if (h < 0.5) continue;
    const top = HZ - Math.round(h);
    for (let v = top; v <= HZ; v += 1) put(u, v, v === top ? T.island[0] : T.island[1]);
  }

  // 6. 왼쪽 곶 (회색 바위 절벽 + 위엔 풀) 과 등대
  const cliffTop = (u) => Math.round(18 + Math.pow(u / 46, 1.6) * 24 + roomHash(u >> 1, 3) * 2);
  for (let u = 0; u <= 46; u += 1) {
    const top = cliffTop(u);
    const bottom = 58 - Math.floor(u / 14);
    for (let v = top; v <= bottom; v += 1) {
      let c = mix(hexRGB('#8a7090'), hexRGB('#4e4262'), (v - top) / Math.max(1, bottom - top));
      if (v - top < 2) c = hexRGB(v === top ? '#6a9a5a' : '#3f6a46');                            // 풀
      else if (cliffTop(u + 1) > v || u === 46) c = mix(c, hexRGB('#f0a08a'), 0.45);             // 해를 받은 오른쪽 면
      else if ((v + Math.floor(u / 6)) % 6 === 0 && roomHash(u, v) < 0.75) c = shade(c, 0.82);  // 바위 결 (비스듬한 층)
      else if ((v + Math.floor(u / 6)) % 6 === 1 && roomHash(u, v + 1) < 0.5) c = mix(c, hexRGB('#b89ab4'), 0.3);
      else if (roomHash(u * 3, v) < 0.035) c = hexRGB(roomHash(u, v * 5) < 0.5 ? '#3f6a46' : '#5a8a4e');  // 틈에 자란 풀
      else if (roomHash(u, v * 7) < 0.08) c = shade(c, 0.8);                                      // 바위 금
      if (v === bottom) c = hexRGB('#d8f0f0');                                                    // 바위에 부서지는 물
      put(u, v, c);
    }
  }
  const towerBase = cliffTop(16);
  for (let v = 8; v < towerBase; v += 1) {
    const red = Math.floor((v - 8) / 3) % 2;
    for (let u = 13; u <= 19; u += 1) {
      let c = red ? '#c0453a' : '#efe6d6';                                                        // 흰 몸 + 빨간 띠
      if (u >= 18) c = red ? '#8a3a3a' : '#c9b8a8';
      put(u, v, c);
    }
  }
  // 등대 불빛 방 (낮엔 불이 꺼져서 유리창 색)
  const lampOn = T.beam > 0;
  for (let u = 12; u <= 20; u += 1) put(u, 7, '#3a2a3a');                                         // 난간
  for (let u = 14; u <= 18; u += 1) {
    const frame = u === 14 || u === 18;
    put(u, 6, frame ? '#3a2a3a' : lampOn ? '#ffe9a8' : '#a8c8d8', frame || !lampOn ? 'thing' : 'glow');
    put(u, 5, frame ? '#3a2a3a' : lampOn ? '#fff4d0' : '#c8e0ec', frame || !lampOn ? 'thing' : 'glow');
    put(u, 4, '#a83a30');                                                                          // 빨간 지붕
  }
  for (let u = 15; u <= 17; u += 1) put(u, 3, '#a83a30');
  put(16, 2, '#7a2a24');
  const lamp = { u: 16, v: 5 };

  // 7. 물 위 오두막으로 이어지는 나무 다리 (기둥 그림자가 물에 비쳐요) + 모래사장에서 나가는 다리
  for (let u = 46; u <= 152; u += 1) { put(u, 52, '#c08a56'); put(u, 53, '#7a4e2c'); }
  for (let u = 47; u <= 152; u += 7) {
    for (let v = 54; v <= 56; v += 1) put(u, v, '#5a3a22');
    if (kind[57 * W + u] === 'sea') put(u, 57, mix(get(u, 57), hexRGB('#2a3a6a'), 0.4), 'sea');
  }
  for (let v = 54; v <= SH + 2; v += 1) {
    for (let u = 98; u <= 101; u += 1) put(u, v, u === 101 ? '#7a4e2c' : v % 2 ? '#b07a4a' : '#c08a56');
  }

  // 8. 물 위 오두막 (크림색 벽 · 볏짚 지붕 · 창: 낮엔 하늘이 비친 유리, 그 밖엔 따뜻한 불빛)
  const windows = [];
  const lit = time !== 'day';
  COSTA_HUTS.forEach((cx) => {
    for (let v = 45; v <= 51; v += 1) {
      for (let u = cx - 6; u <= cx + 6; u += 1) put(u, v, u > cx + 3 ? '#cdb894' : '#ecdcb8');
    }
    for (let v = 47; v <= 51; v += 1) { put(cx - 1, v, '#5a3a22'); put(cx, v, '#5a3a22'); }    // 문
    [[cx - 4, 46], [cx - 3, 46], [cx + 3, 46], [cx + 4, 46]].forEach(([u, v]) => {
      put(u, v, lit ? '#ffd27a' : '#9cc4dc', lit ? 'glow' : 'thing');
      put(u, v + 1, lit ? '#f0b860' : '#7aa8c4', lit ? 'glow' : 'thing');
      windows.push([u, v]);
    });
    for (let r = 0; r <= 6; r += 1) {                                                             // 볏짚 지붕
      const hw = Math.round(1 + r * 1.25);
      for (let u = cx - hw; u <= cx + hw; u += 1) {
        let c = r % 2 ? '#a8763a' : '#c9944a';
        if (r === 6) c = '#8a5a2a';
        else if (u < cx - hw + 2) c = '#e8b868';
        put(u, 38 + r, c);
      }
    }
  });

  // 9. 물가의 회색 바위
  [[154, 63, 6, 3], [163, 64.5, 4, 2.2], [50, 60, 3, 1.8]].forEach(([cu, cv, rx, ry]) => {
    for (let v = Math.floor(cv - ry); v <= Math.ceil(cv + ry); v += 1) {
      for (let u = Math.floor(cu - rx); u <= Math.ceil(cu + rx); u += 1) {
        const e = ((u - cu) / rx) ** 2 + ((v - cv) / ry) ** 2;
        if (e > 1 || v > cv + 1) continue;
        put(u, v, v < cv - ry * 0.4 ? '#b8b0c4' : u > cu + rx * 0.3 ? '#5e5a6e' : '#8a8496');
      }
    }
  });

  // 10. 빨간 꽃(히비스커스)이 핀 열대 덤불 (양쪽 모래사장 가장자리)
  const bush = (u, uu) => {
    const top = 60 + Math.round(uu * 0.3 + 1.5 * Math.sin(uu * 0.7));
    const bottom = 74 - Math.round(uu * 0.25);
    for (let v = top; v <= bottom; v += 1) {
      const n = roomHash(u * 7 + v, 3);
      let c = n < 0.4 ? '#2f6a3a' : n < 0.8 ? '#3f7a48' : '#5a9a50';
      if (v === top) c = '#6aa85a';
      else if (n < 0.05) c = '#e0405a';
      else if (n < 0.08) c = '#ff8fb0';
      put(u, v, c);
    }
  };
  for (let u = 0; u <= 28; u += 1) bush(u, u);
  for (let u = W - 22; u < W; u += 1) bush(u, W - 1 - u);

  // 11. 야자수. size: 1이면 앞쪽 큰 나무, 작으면 멀리 있는 나무
  const palm = (bu, bv, tu, tv, bow, size) => {
    let last = null;
    const steps = Math.round(Math.abs(bv - tv) * 1.5);
    for (let i = 0; i <= steps; i += 1) {
      const s = i / steps;
      const u = bu + (tu - bu) * s + bow * Math.sin(Math.PI * s);
      const v = bv + (tv - bv) * s;
      const ring = Math.round(v) % 3 === 0;
      put(u, v, ring ? '#5a3f26' : '#7a5636');
      if (size >= 0.7) {
        put(u + 1, v, ring ? '#7a5636' : '#b0865a');
        put(u - 1, v, ring ? '#4a321c' : '#6a4a2c');
        if (s < 0.25) put(u - 2, v, '#5a3f26');
      }
      last = [u, v];
    }
    const [cu, cv] = last;
    [[-170, 20, 6], [-140, 19, 8], [-105, 11, 3], [-65, 14, 5], [-25, 20, 8], [5, 21, 7], [35, 16, 8], [160, 18, 8]].forEach(([deg, len, droop]) => {
      const a = (deg * Math.PI) / 180;
      const L = Math.max(4, Math.round(len * size));
      for (let k = 1; k <= L; k += 1) {
        const f = k / L;
        const u = cu + Math.cos(a) * k;
        const v = cv + Math.sin(a) * k + droop * size * f * f;
        put(u, v, '#24502e');
        put(u, v + 1, k % 2 ? '#3a6e3c' : '#1c3e24');
        if (size >= 0.7 && f < 0.6) put(u, v + 2, '#1c3e24');
        if (k % 2 === 0 && f < 0.9) put(u, v - 1, '#7aa85a');                                    // 잎 끝에 비친 햇빛
      }
    });
    if (size >= 0.7) {
      [[-1, 2], [1, 2], [0, 3], [2, 3]].forEach(([dx, dy]) => put(cu + dx, cv + dy, dx === 0 ? '#4a2e16' : '#5a3a1e'));  // 야자 열매
    }
    return [Math.round(cu), Math.round(cv)];
  };
  const smallTop = cliffTop(36);
  palm(36, smallTop, 38, smallTop - 8, -1, 0.45);
  const leftCrown = palm(10, 86, 26, 22, -4, 1);
  const rightCrown = palm(178, 88, 162, 24, 4, 1);

  // 12. 여름 축제 줄 전구 (두 야자수 사이에 늘어져요)
  const lamps = [];
  const [au, av] = leftCrown;
  const [bu2, bv2] = rightCrown;
  const lampColors = ['#ffd27a', '#ff8fa0', '#9fe8ff', '#c4f08a'];
  for (let u = au + 2; u <= bu2 - 2; u += 1) {
    const s = (u - au) / (bu2 - au);
    const v = Math.round(av + (bv2 - av) * s + 40 * s * (1 - s));
    put(u, v, '#4a3040');
    if ((u - au) % 6 === 0) {
      const c = lampColors[((u - au) / 6) % lampColors.length];
      put(u, v + 1, c, 'glow');
      put(u, v + 2, shade(hexRGB(c), 0.75), 'glow');
      lamps.push([u, v + 1, c]);
    }
  }

  // 13. 시간대의 빛을 풍경 · 모래에 씌워요 (하늘 · 바다 · 해 · 불빛 칸은 그대로)
  if (T.light) {
    for (let i = 0; i < px.length; i += 1) {
      if (kind[i] === 'thing') px[i] = costaLit(T, px[i]);
      else if (kind[i] === 'sand') px[i] = costaLit(T, px[i], T.sandLight || T.light);
    }
  }

  costaCache[time] = { W, H, px, kind, lamp, windows, lamps, stars, orb, T, time };
  return costaCache[time];
}

// 코스타 델 솔의 움직이는 부분
function drawCostaLive(d, t, time = costaTime()) {
  const sc = costaScene(time);
  const T = sc.T;
  const night = time === 'night';
  const HZ = COSTA_HORIZON;
  const dot = (u, v, c, kinds) => {
    u = Math.round(u); v = Math.round(v);
    if (u < 0 || u >= sc.W || v < 0 || v >= sc.H) return;
    if (kinds.includes(sc.kind[v * sc.W + u])) d.p(u, v, c);
  };
  const rgba = (hex, a) => { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(2)})`; };

  // 밤: 별이 하나씩 반짝이고, 가끔 별똥별이 떨어져요
  if (night) {
    sc.stars.forEach(([u, v], i) => {
      const tw = Math.sin(t * 1.7 + i * 2.3);
      if (tw > 0.9) {
        d.p(u, v, '#ffffff');
        [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => dot(u + dx, v + dy, 'rgba(220,228,255,0.55)', ['sky']));
      } else if (tw < -0.92) {
        d.p(u, v, rgba(costaSkyColor(T, u, v), 0.75));   // 잠깐 희미해져요
      }
    });
    const sn = Math.floor(t / 9);
    const sp = t - sn * 9;
    if (sp < 0.8) {
      const su = 60 + roomHash(sn, 21) * 120 - sp * 70;
      const sv = 3 + roomHash(sn, 22) * 10 + sp * 30;
      for (let j = 0; j < 7; j += 1) dot(su + j * 1.6, sv - j * 0.7, `rgba(255,255,255,${(0.95 - j * 0.13).toFixed(2)})`, ['sky']);
    }
  }

  // 여름 축제 불꽃놀이 (하늘에만). 불꽃 여섯 개가 저마다 2.4~4.4초마다 번갈아 올라가서, 늘 두세 개씩 터져 있어요.
  // 모양은 세 가지: 둥근 불꽃 · 두 겹 불꽃(안쪽은 다른 색) · 금빛 실버들(끝이 길게 흘러내려요).
  // 막 터졌을 땐 바다에 불꽃빛이 살짝 비쳐요. 18초마다 한가운데서 큰 불꽃이 한꺼번에 터지는 마무리도 있어요.
  // 밤엔 불티마다 둘레에 빛이 번져서 더 선명해요
  const FW_COLORS = ['#ffd27a', '#ff8fa0', '#9fe8ff', '#c4a8ff', '#a8ffb0', '#ffb070'];
  const spark = (u, v, c, a) => {
    dot(u, v, rgba(c, a), ['sky']);
    if (night) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => dot(u + dx, v + dy, rgba(c, a * 0.32), ['sky']));
  };
  const burst = (fu, fv, ph, col, type, size, seed) => {
    if (ph < 0) return;
    if (ph < 0.5) {
      // 올라가는 불씨와 꼬리
      const y = fv + (0.5 - ph) * 34;
      dot(fu, y, '#fff4d0', ['sky']);
      dot(fu, y + 1, 'rgba(255,214,150,0.6)', ['sky']);
      dot(fu, y + 2, 'rgba(255,214,150,0.3)', ['sky']);
      return;
    }
    const p = (ph - 0.5) / 1.6;
    if (p >= 1) return;
    const fade = 1 - p;
    const r = 2 + p * size;
    const drop = p * p * (type === 2 ? 8 : 4);
    if (p < 0.15) {
      dot(fu, fv, '#ffffff', ['sky']);
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => dot(fu + dx, fv + dy, rgba(col, 0.8), ['sky']));
    }
    const inner = FW_COLORS[(FW_COLORS.indexOf(col) + 2) % FW_COLORS.length];
    const main = type === 2 ? '#ffd27a' : col;
    const rays = size > 15 ? 18 : type === 1 ? 14 : 12;   // 마무리 큰 불꽃은 빛줄기도 더 많이
    for (let i = 0; i < rays; i += 1) {
      const a = (i * 2 * Math.PI) / rays + seed;
      const ca = Math.cos(a);
      const sa = Math.sin(a) * 0.85;
      spark(fu + ca * r, fv + sa * r + drop, main, fade);
      dot(fu + ca * (r - 1.5), fv + sa * (r - 1.5) + drop * 0.8, rgba(main, fade * 0.55), ['sky']);
      if (type === 1) spark(fu + ca * r * 0.5, fv + sa * r * 0.5 + drop, inner, fade);
      if (type === 2) {
        for (let j = 1; j <= 3; j += 1) dot(fu + ca * r, fv + sa * r + drop + j * 1.6 * p, rgba('#ffc060', fade * (0.65 - j * 0.15)), ['sky']);
      }
      if (p > 0.45 && (i + Math.floor(t * 8)) % 3 === 0) dot(fu + ca * (r + 1), fv + sa * (r + 1) + drop + 1, rgba('#fff4d0', fade), ['sky']);
    }
    // 바다에 비친 불꽃빛 (밤엔 더 또렷하게)
    if (p < 0.5) {
      const n = night ? 6 : 4;
      for (let j = 0; j < n; j += 1) {
        dot(fu - 3 + roomHash(seed + j, Math.floor(t * 6)) * 6, HZ + 2 + j * 2, rgba(main, (0.5 - p) * (night ? 1.4 : 0.9)), ['sea']);
      }
    }
  };
  for (let k = 0; k < 6; k += 1) {
    const period = 2.4 + k * 0.4;
    const tt = t + k * 1.37;
    const cyc = Math.floor(tt / period);
    const seed = cyc * 11 + k * 101;
    burst(
      28 + Math.floor(roomHash(seed, 1) * 132),
      5 + Math.floor(roomHash(seed, 2) * 18),
      tt - cyc * period,
      FW_COLORS[Math.floor(roomHash(seed, 3) * FW_COLORS.length)],
      Math.floor(roomHash(seed, 4) * 3),
      7 + roomHash(seed, 5) * 6,
      seed,
    );
  }
  // 마무리 큰 불꽃 (18초마다 가운데 위에서 세 개가 거의 한꺼번에)
  const fin = t % 18;
  if (fin < 2.6) {
    const round = Math.floor(t / 18);
    [[-34, 0, 0], [0, 0.25, 1], [34, 0.5, 2]].forEach(([dx, delay, type], i) => {
      const seed = round * 7 + i * 3;
      burst(94 + dx, 10 + (i % 2) * 3, fin - delay, FW_COLORS[(round + i) % FW_COLORS.length], type, 18, seed);
    });
  }
  // 갈매기 네 마리 (날개를 퍼덕여요). 밤엔 자러 가서 없어요
  if (T.gull) {
    for (let k = 0; k < 4; k += 1) {
      const gu = ((t * (2.5 + k * 0.8) + k * 53) % (sc.W + 20)) - 10;
      const gv = 10 + k * 5 + Math.round(Math.sin(t * 1.7 + k) * 1.2);
      const up = Math.floor(t * 4 + k) % 2;
      [[-2, up ? -1 : 0], [-1, -1], [0, 0], [1, -1], [2, up ? -1 : 0]].forEach(([dx, dy]) => dot(gu + dx, gv + dy, T.gull, ['sky']));
    }
  }
  // 수평선 근처를 천천히 지나가는 돛단배 두 척 (오두막 · 바위 뒤로 숨어요). 밤엔 돛대 끝에 등불
  for (let k = 0; k < 2; k += 1) {
    const bu = Math.round(((t * (1.1 + k * 0.5) + k * 90) % (sc.W + 30)) - 15);
    const bv = 47 + k * 2;
    for (let dx = -2; dx <= 2; dx += 1) dot(bu + dx, bv, night ? '#2a2030' : '#5a3a22', ['sea']);
    [[0, -1], [0, -2], [0, -3], [1, -1], [1, -2], [-1, -1]].forEach(([dx, dy]) => {
      const sail = night ? (dx > 0 ? '#7a80a0' : '#9aa0c0') : dx > 0 ? '#ffd8c0' : '#fff4e0';
      dot(bu + dx, bv + dy, sail, ['sea', 'sky']);
    });
    if (night) dot(bu, bv - 4, '#ffd27a', ['sea', 'sky']);
  }
  // 바다 반짝임 (낮엔 더 많이, 밤엔 은빛으로 조금)
  const tick = Math.floor(t * 3);
  const glints = time === 'day' ? 32 : night ? 12 : 22;
  const glint = night ? 'rgba(200,215,255,0.7)' : 'rgba(255,255,255,0.85)';
  for (let i = 0; i < glints; i += 1) dot(roomHash(i, tick) * sc.W, HZ + 2 + roomHash(i + 50, tick) * 19, glint, ['sea']);
  // 물에 비친 해 · 달이 일렁여요
  if (T.reflect) {
    const shim = Math.floor(t * 5);
    for (let v = HZ + 1; v < COSTA_SHORE; v += 1) {
      const hw = T.moon ? 1 + (v - HZ) * 0.3 : 2 + (v - HZ) * 0.55;
      for (let u = Math.round(sc.orb.u - hw); u <= Math.round(sc.orb.u + hw); u += 1) {
        if (roomHash(u * 7 + v, shim) < 0.2) dot(u, v, night ? '#e8eeff' : '#fff4d0', ['sea']);
      }
    }
  }
  // 모래사장으로 밀려왔다 빠지는 물거품
  const wave = Math.sin(t * 1.3);
  const foam = night ? 'rgba(220,228,255,0.75)' : '#ffffff';
  const foam2 = night ? 'rgba(220,228,255,0.3)' : 'rgba(255,255,255,0.45)';
  for (let u = 0; u < sc.W; u += 1) {
    const fv = COSTA_SHORE - 1 + Math.round(wave * 1.3 + Math.sin(u * 0.3 + t) * 0.6);
    dot(u, fv, foam, ['sea', 'sand']);
    dot(u, fv + 1, foam2, ['sea', 'sand']);
  }
  // 등대 불빛 (깜빡이면서 양옆으로 빛줄기, 밤엔 더 길고 밝게. 낮엔 꺼져 있어요)
  if (T.beam && Math.floor(t * 1.5) % 2 === 0) {
    d.p(sc.lamp.u, sc.lamp.v, '#ffffff');
    const len = night ? 16 : 10;
    for (let i = 1; i <= len; i += 1) {
      const a = (T.beam * (1 - i / (len + 1))).toFixed(2);
      dot(sc.lamp.u - 3 - i, sc.lamp.v, `rgba(255,241,168,${a})`, ['sky']);
      dot(sc.lamp.u + 3 + i, sc.lamp.v, `rgba(255,241,168,${a})`, ['sky']);
    }
  }
  // 오두막 창 불빛이 살짝 일렁이고 (낮엔 불이 꺼져 있어요), 줄 전구가 하나씩 반짝여요
  if (time !== 'day') sc.windows.forEach(([u, v], i) => { if (Math.sin(t * 3 + i * 1.7) > 0.6) d.p(u, v, '#fff1c0'); });
  sc.lamps.forEach(([u, v, c], i) => {
    if (Math.sin(t * 2.2 + i * 0.9) > 0.55) {
      d.p(u, v, '#ffffff');
      d.p(u - 1, v, rgba(c, night ? 0.75 : 0.5)); d.p(u + 1, v, rgba(c, night ? 0.75 : 0.5));
    }
  });
}

// 바탕 그리기: 코스타 델 솔은 방이 아니라 바닷가라서, 벽 · 천장 · 모서리 선 없이 풍경 한 장을 통째로 깔아요
// (바닥은 풍경의 흰 모래사장 그대로). 시간대(time)가 바뀔 때만 다시 그려요
function paintRoomBase(time = costaTime()) {
  const sc = costaScene(time);
  const canvas = document.createElement('canvas');
  canvas.width = ROOM_W;
  canvas.height = ROOM_H;
  const g = canvas.getContext('2d');
  const img = g.createImageData(ROOM_W, ROOM_H);
  for (let i = 0; i < ROOM_W * ROOM_H; i += 1) {
    const c = sc.px[i];
    img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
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

/* ---------- 내 이미지 (주인이 올린 그림을 소품처럼 놓아요) ----------
   저장 모양: { id, type: 'image', photo(사진 id), layer: 'wall'(뒤쪽 하늘 · 바다에 두기) | 'floor'(모래 위에 두기),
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

// 내 이미지가 커질 수 있는 가장 큰 가로 칸 수 (뒤쪽에 두면 뒤쪽 풍경 칸 안, 모래 위에 두면 방 안)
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

// 도트 소품 하나를 그 자리(좌우 뒤집기 포함)에 그려요
function paintRoomItem(ctx, it, def, paint) {
  ctx.save();
  if (it.flip && def.flip !== false) {
    ctx.translate(it.x + def.w, it.y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(it.x, it.y);
  }
  paint(roomPen(ctx));
  ctx.restore();
}

function drawRoom(t) {
  const st = roomState();
  // 시간대(일출 · 낮 · 일몰 · 밤)가 바뀌면 바탕을 새로 그려요
  const sky = costaTime();
  if (room.baseKey !== sky) {
    room.base = paintRoomBase(sky);
    room.baseKey = sky;
  }
  const g = room.sctx;
  g.clearRect(0, 0, ROOM_W, ROOM_H);
  g.drawImage(room.base, 0, 0);
  const d = roomPen(g);
  drawCostaLive(d, t, sky);

  // 작은 캔버스에 지금까지 그린 것을 화면 캔버스로 정수 배 키워서 옮기고, 작은 캔버스는 비워요.
  // (내 이미지를 만나면 먼저 옮겨 두고 그 위에 이미지를 또렷하게 그려요 → 겹치는 순서가 그대로예요)
  const out = room.ctx;
  out.clearRect(0, 0, room.canvas.width, room.canvas.height);
  const flush = () => {
    out.imageSmoothingEnabled = false;
    out.drawImage(room.small, 0, 0, room.canvas.width, room.canvas.height);
    g.clearRect(0, 0, ROOM_W, ROOM_H);
  };

  // 새벽 · 밤엔 소품에도 그 시간대의 빛을 씌워요 (모래사장과 같은 빛). 횃불 · 줄 전구 같은 불빛(glow)은 그대로 환하게
  const T = COSTA_TIMES[sky];
  const light = T.sandLight || T.light;
  const tint = light && light.bright < 1 ? light : null;
  const env = { time: sky };
  if (tint && !room.layer) {
    room.layer = document.createElement('canvas');
    room.layer.width = ROOM_W;
    room.layer.height = ROOM_H;
    room.lctx = room.layer.getContext('2d');
  }

  roomItemsInOrder().forEach((it) => {
    const def = itemDef(it);
    if (def.image) {
      const img = roomPhoto(it.photo);
      if (!img) return;  // 아직 불러오는 중이면 다 불러온 뒤에 그려요
      flush();
      drawRoomImage(out, img, it);
      return;
    }
    if (!tint) {
      paintRoomItem(g, it, def, (pen) => {
        def.draw(pen, t, it, env);
        def.glow?.(pen, t, it, env);
      });
      return;
    }
    // 소품만 따로 그려서 빛을 씌운 뒤 (그린 칸에만 씌워져요) 방에 얹어요
    const lg = room.lctx;
    lg.clearRect(0, 0, ROOM_W, ROOM_H);
    paintRoomItem(lg, it, def, (pen) => def.draw(pen, t, it, env));
    const [r, gg, b] = hexRGB(tint.color);
    lg.globalCompositeOperation = 'source-atop';
    lg.fillStyle = `rgba(${r},${gg},${b},${tint.k})`;
    lg.fillRect(0, 0, ROOM_W, ROOM_H);
    lg.fillStyle = `rgba(0,0,0,${(1 - tint.bright).toFixed(3)})`;
    lg.fillRect(0, 0, ROOM_W, ROOM_H);
    lg.globalCompositeOperation = 'source-over';
    if (def.glow) paintRoomItem(lg, it, def, (pen) => def.glow(pen, t, it, env));
    g.drawImage(room.layer, 0, 0);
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

// 소품이 방 밖으로 나가지 않게 (하늘 · 바다 소품은 뒤쪽 풍경 안, 바닥 소품은 앞쪽 모래사장 위)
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
  // 예전 판의 방(솔루션 나인 · 아르카디온 소품이 있던 방)은 새 바닷가 방으로 바꿔요.
  // 직접 올린 내 이미지는 버리지 않고 새 방으로 그대로 옮겨요
  const old = state.miniroom && typeof state.miniroom === 'object' ? state.miniroom : null;
  if (!old || old.v !== ROOM_VERSION) {
    const images = old && Array.isArray(old.items) ? old.items.filter((it) => it && it.type === 'image') : [];
    state.miniroom = structuredClone(DEFAULT_ROOM);
    state.miniroom.items.push(...images);
  }
  const st = state.miniroom;
  st.v = ROOM_VERSION;
  st.wall = DEFAULT_ROOM.wall;
  st.floor = DEFAULT_ROOM.floor;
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
  [['floor', '모래 위에 두기'], ['wall', '뒤쪽 하늘 · 바다에 두기']].forEach(([value, name]) => {
    const b = button(name, 'mini-btn clicker-chip', () => {
      if (sel.layer === value) return;
      sel.layer = value;
      sel.x = Math.round((ROOM_W - sel.w) / 2);
      sel.y = value === 'wall' ? Math.round((BACK.y0 + BACK.y1 - sel.h) / 2) : 100 - sel.h;
      setRoomImageSize(sel, sel.w);  // 뒤쪽 풍경 칸은 모래사장보다 작아서, 크기도 그 안에 맞춰요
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
  g.fillStyle = def.layer === 'wall' ? '#bfe4f7' : '#f3e6c8';
  g.fillRect(0, 0, def.w, def.h);
  def.draw(roomPen(g), 1.3, { id: type, x: 0 }, { time: 'day' });
  def.glow?.(roomPen(g), 1.3, { id: type, x: 0 }, { time: 'day' });
  // 너무 큰 건 작게 보여요 (높이 최대 36px)
  const zoom = Math.max(1, Math.min(2, Math.floor(36 / def.h)));
  c.style.width = `${def.w * zoom}px`;
  c.style.height = `${def.h * zoom}px`;
  return c;
}

// 꾸미기 모드: 방 아래 꾸미는 칸 (고른 소품 고치기 · 이미지 넣기 · 소품 넣기)
function renderRoomTools() {
  const box = $('miniroom-edit');
  if (!editing) {
    box.replaceChildren();
    room.selected = null;
    return;
  }
  const st = roomState();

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

  // 소품 넣기 (놓는 곳마다 나눠서, ROOM_PICK_ORDER 순서로)
  const pickBox = el('div', 'my-banner-info');
  pickBox.append(el('p', 'intro-row-title', `소품 넣기 (${Object.keys(ROOM_ITEMS).length}가지 · 누르면 방 가운데에 놓여요)`));
  const order = [...ROOM_PICK_ORDER, ...Object.keys(ROOM_ITEMS).filter((k) => !ROOM_PICK_ORDER.includes(k))];
  [['floor', '모래 위에 두기'], ['rug', '모래에 깔기'], ['wall', '뒤쪽 하늘 · 바다에 띄우기']].forEach(([layer, title]) => {
    const picks = el('div', 'room-picks');
    order.filter((type) => ROOM_ITEMS[type]?.layer === layer).forEach((type) => {
      const def = ROOM_ITEMS[type];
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
    pickBox.append(el('p', 'room-pick-group', title), picks);
  });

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
    selBox,
    imageBox,
    pickBox,
    el('p', 'banner-tip', '모래 위 소품은 아래쪽(앞)에 둘수록 앞에 보여요. 하늘 · 바다 소품(연 · 비공정 · 범선 · 리바이어선 등)은 [앞으로]·[뒤로]로 겹치는 순서를 바꿔요.'),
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
