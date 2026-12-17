/* =========================================================
   miniroom.js — 홈 화면의 "미니룸"
   여름 바닷가 "코스타 델 솔"(파이널판타지14 동부 라노시아의 해변 휴양지) 풍경 한 장 위에
   바닷가 소품(비치 파라솔 · 선베드 · 모래성 · 비치 바 · 티키 횃불 · 모닥불 · 해먹 · 돛단배 · 돌고래 …)을 놓는 미니룸이에요.
   풍경: 흰 모래 · 야자수 · 물 위 오두막 · 곶 위의 등대 · 노을 · 축제 줄 전구와 불꽃.
   하늘은 보는 사람 컴퓨터의 시계를 따라 일출 · 낮 · 일몰 · 밤으로 바뀌고, 밤엔 소품도 같이 어두워져요 (불빛만 환하게).
   전부 도트(픽셀)로 그린 팬 그림이에요.
   (예전의 솔루션 나인 · 아르카디온 배경 · 바닥 · 소품과 나무 데크 바닥은 뺐어요.
    저장된 방이 예전 판이면 새 바닷가 방으로 바뀌고, 직접 올린 내 이미지는 그대로 옮겨 와요)

   · 방은 가로 188칸 × 세로 112칸짜리 작은 그림이에요. 화면에는 한 칸을 정수 배로 키워서 또렷하게 보여 줘요.
   · 소품은 꾸미기 모드에서 골라 넣고, 방 안에서 끌어서 옮겨요.
     "뒤쪽 하늘 · 바다" 소품(연 · 돛단배 · 돌고래)은 풍경 안쪽에, 나머지는 앞쪽 모래사장 위에 놓여요.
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

/* ---------- 소품 ----------
   코스타 델 솔 바닷가에 어울리는 여름 소품이에요.
   layer: wall(뒤쪽 하늘 · 바다에 띄우기) · floor(모래 위에 두기) · rug(모래에 깔기, 늘 맨 아래)
   flip: false 이면 좌우로 안 뒤집혀요 (글자가 있거나 좌우가 똑같은 것)
   draw(d, t, it, env): 소품 그리기 (env.time: dawn · day · dusk · night — 밤엔 소품도 같이 어두워져요)
   glow(d, t, it, env): 밤에도 어두워지지 않는 불빛 (횃불 · 모닥불 · 줄 전구). 소품을 그린 뒤 맨 위에 그려요
   (꾸미기 칸에도 이 순서로 나와요) */
const ROOM_ITEMS = {
  parasol: {
    // 분홍 · 크림 줄무늬 비치 파라솔 (가장자리는 물결 모양, 모래에 비스듬한 그림자)
    name: '비치 파라솔', layer: 'floor', w: 30, h: 36, flip: true,
    draw(d) {
      sandShadow(d, 12, 34, 12, 1, 0.24);
      d.r(13, 33, 5, 1, '#d6b67c');                                // 모래 둔덕
      d.r(15, 11, 1, 23, '#d9a066'); d.r(16, 11, 1, 23, '#8a5a34');  // 기둥
      const cx = 15.5;
      for (let y = 2; y <= 12; y += 1) {
        const dy = (y - 12.5) / 11;
        const hw = 14.6 * Math.sqrt(Math.max(0, 1 - dy * dy));
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x += 1) {
          const ang = Math.atan2(x - cx, 15 - y);                 // 꼭대기에서 퍼지는 줄무늬
          const panel = Math.floor((ang + Math.PI / 2) / (Math.PI / 8));
          const pink = panel % 2 === 0;
          const right = x - cx > 6;
          const top = y <= 4;
          let c = pink ? (right ? '#d94f80' : top ? '#ffa0bf' : '#ff7aa2') : (right ? '#e2d4bc' : top ? '#ffffff' : '#fff8ec');
          if (y === 12) c = pink ? '#d94f80' : '#d9cbb2';         // 가장자리 그늘
          d.p(x, y, c);
        }
      }
      // 물결 모양 가장자리
      for (let x = 2; x <= 29; x += 1) {
        if ((x + 1) % 4 < 2) {
          const ang = Math.atan2(x - cx, 15 - 12);
          const panel = Math.floor((ang + Math.PI / 2) / (Math.PI / 8));
          d.p(x, 13, panel % 2 === 0 ? '#c2406f' : '#c9bca4');
        }
      }
      d.r(14, 1, 3, 1, '#eadfcc'); d.p(15, 0, '#8a5a34'); d.p(16, 0, '#8a5a34');  // 꼭지
    },
  },
  lounger: {
    // 나무 선베드 (등받이를 비스듬히 세웠어요) + 청록 줄무늬 쿠션 · 노란 베개 · 개어 둔 분홍 수건
    name: '선베드', layer: 'floor', w: 32, h: 16, flip: true,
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
    // 돌로 두른 모닥불: 통나무 두 개 위로 불꽃이 일렁이고 불티가 올라가요
    name: '모닥불', layer: 'floor', w: 20, h: 22, flip: false,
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
    // 어린 야자수 (빗살처럼 늘어진 잎이 바람에 살랑, 코코넛 세 알)
    name: '야자수', layer: 'floor', w: 30, h: 44, flip: true,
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
};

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
    selBox,
    imageBox,
    pickBox,
    el('p', 'banner-tip', '모래 위 소품은 아래쪽(앞)에 둘수록 앞에 보여요. 하늘 · 바다 소품(연 · 돛단배 · 돌고래)은 [앞으로]·[뒤로]로 겹치는 순서를 바꿔요.'),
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
