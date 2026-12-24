// Backdrops, captions and cartoon props for the sticker prototype.
// Props share one 560 by 600 space: the head sits in the middle, roughly x 150 to 410 and y 90 to 400,
// so everything here stays around it.
var INK = '#140c28', PAPER = '#fff8e7', GOLD = '#ffd500', RED = '#ff3b4e', PINK = '#ff5fa8', BLUE = '#2ec5ff',
  GREEN = '#4dff9e', ORANGE = '#ff8a1e', PURPLE = '#9a6bff';

function path(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
function at(x, y, turn, scale, body) {
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + turn + ') scale(' + scale + ')">' + body + '</g>';
}
function words(x, y, size, text, fill, turn) {
  return '<text x="' + x + '" y="' + y + '" font-family="Anton, Impact, sans-serif" font-size="' + size + '" text-anchor="middle" fill="' + fill +
    '"' + (turn ? ' transform="rotate(' + turn + ' ' + x + ' ' + y + ')"' : '') + '>' + text + '</text>';
}
function circle(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'; }

var SHAPE = {
  star: 'M0-40L12-13 40-12 18 7 26 36 0 19-26 36-18 7-40-12-12-13Z',
  sparkle: 'M0-40Q6-6 40 0Q6 6 0 40Q-6 6-40 0Q-6-6 0-40Z',
  heart: 'M0 34C-60-4-34-52 0-20C34-52 60-4 0 34Z',
  bolt: 'M14-70L-34 10H-4L-18 70 36-18H4L30-70Z',
  flame: 'M0 60C-50 50-52 0-22-30C-20-6-8-4-6-8C-18-44 6-66 20-80C16-46 52-28 50 10C48 46 24 62 0 60Z',
  chilli: 'M-10-30C30-30 44 20 6 58C-8 72-32 72-44 64C-4 50 4 24-10-30Z'
};
function star(x, y, s, fill, turn) { return at(x, y, turn || 0, s, path(SHAPE.star, fill)); }
function sparkle(x, y, s, fill) { return at(x, y, 0, s, path(SHAPE.sparkle, fill || PAPER)); }
function heart(x, y, s, fill, turn) { return at(x, y, turn || 0, s, path(SHAPE.heart, fill || RED)); }
function bolt(x, y, s, turn, fill) { return at(x, y, turn || 0, s, path(SHAPE.bolt, fill || GOLD)); }
function flame(x, y, s, turn) { return at(x, y, turn || 0, s, path(SHAPE.flame, ORANGE) + at(0, 24, 0, .5, path(SHAPE.flame, GOLD))); }
function chilli(x, y, s, turn) { return at(x, y, turn, s, path(SHAPE.chilli, '#e8142b') + path('M-12-28C-8-46 6-52 18-50L16-40C6-40 2-36 2-28Z', '#2fbf5b')); }
function dart(x, y, turn, s, fill) {
  return at(x, y, turn, s, path('M-80 0L-44-5V5Z', '#cfd3e6') + path('M-44-9H16V9H-44Z', GOLD) + path('M16-3H48V3H16Z', INK) +
    path('M42 0L58-26 82-26 70 0 82 26 58 26Z', fill || RED));
}
function rosette(x, y, s, big, small, fill) {
  var ruffle = '';
  for (var i = 0; i < 12; i++) ruffle += circle(Math.round(52 * Math.cos(i * Math.PI / 6)), Math.round(52 * Math.sin(i * Math.PI / 6)), 17, fill);
  return at(x, y, -8, s, path('M-34 30L-52 108-26 94-10 114 4 40ZM34 30L52 108 26 94 10 114-4 40Z', fill) + ruffle + circle(0, 0, 50, PAPER) +
    words(0, 8, 44, big, INK) + words(0, 34, 19, small, INK));
}
function moustache(x, y, s, fill, turn) {
  return at(x, y, turn || 0, s, path('M0-8C16-34 52-30 66-6C78 14 98 12 106-10C112 30 74 46 44 30C24 20 10 8 0 14C-10 8-24 20-44 30C-74 46-112 30-106-10C-98 12-78 14-66-6C-52-30-16-34 0-8Z', fill || INK));
}
function confetti(list) {
  var colours = [PINK, BLUE, GOLD, GREEN, RED, PURPLE];
  return list.map(function (p, i) { return at(p[0], p[1], i * 47, 1, path('M-16-7H16V7H-16Z', colours[i % 6])); }).join('');
}

var ART = {
  'og-adam': {
    line: 'Before it was cool', plate: '#ead9ae',
    bg: 'repeating-linear-gradient(45deg, #0000 0 12px, #7a5a2a22 12px 14px), radial-gradient(circle at 50% 40%, #f0dcaa, #a5793b)',
    front: rosette(478, 150, 1, '1st', 'EDITION', '#c99a3b') + words(92, 110, 52, 'No. 001', '#f0dcaa', -10)
  },
  'adam': {
    line: 'Accept no imitations', plate: 'linear-gradient(100deg, #c99a10, #fff3a6 35%, #e0b21c 60%, #fff3a6 85%, #c99a10)',
    bg: 'linear-gradient(115deg, #0000 30%, #ffffffb0 42%, #0000 54%), repeating-conic-gradient(from 0deg at 50% 45%, #ffd500 0 9deg, #e6a400 9deg 18deg)',
    back: star(70, 180, 1.1, PAPER, -10) + star(505, 300, .8, PAPER, 15),
    front: rosette(480, 140, 1.05, 'THE', 'ORIGINAL', RED) + sparkle(100, 100, 1.2) + sparkle(62, 390, .8) + dart(70, 470, 165, .9, BLUE)
  },
  'skinny-adam': {
    line: 'Tall format edition', inset: '17%', plate: '#bfeaff',
    bg: 'repeating-linear-gradient(90deg, #0d63c9 0 16px, #1689ee 16px 32px)',
    front: at(62, 250, 0, 1, path('M-30 40L0-30 30 40H12V150H-12V40Z', GOLD)) + at(500, 250, 0, 1, path('M-30 40L0-30 30 40H12V150H-12V40Z', GOLD))
  },
  'female-adam': {
    line: 'Top of the bill', plate: '#ffd6f0',
    bg: 'conic-gradient(from 150deg at 8% -10%, #0000 0, #fff6b0aa 14deg, #0000 28deg), conic-gradient(from 182deg at 92% -10%, #0000 0, #fff6b0aa 14deg, #0000 28deg), radial-gradient(circle at 50% 55%, #8a2bd0, #2a0752)',
    back: star(70, 140, .9, GOLD, -12) + star(495, 120, 1.1, GOLD, 10),
    front: at(478, 420, 8, 1, path('M-42-60H42C42 0 20 30 8 36V60H30V82H-30V60H-8V36C-20 30-42 0-42-60Z', GOLD) +
      path('M-42-46C-78-46-72 6-30 6M42-46C78-46 72 6 30 6', 'none') + words(0, -4, 40, '1', INK)) +
      sparkle(520, 330, .9) + sparkle(440, 350, .5) + at(80, 120, -14, 1, path('M-70-30H70V30H-70Z', RED) + words(0, 14, 38, 'LIVE!', PAPER)) + sparkle(70, 420, .8)
  },
  'bald-adam': {
    line: 'Now in high gloss', plate: '#d9d3ff',
    bg: 'repeating-conic-gradient(from 8deg at 82% 8%, #ffffff30 0 7deg, #0000 7deg 20deg), radial-gradient(circle at 80% 10%, #6f7bff, #1c1070 75%)',
    front: at(468, 112, 0, 1.15, path('M-4-130H4V-58H-4Z', '#cfd3e6') + circle(0, 0, 60, '#cfd8f6') +
      path('M-58-18H58M-58 18H58M-20-56C-40-20-40 20-20 56M20-56C40-20 40 20 20 56M0-60V60', 'none') +
      path('M-38-32H-18V-12H-38ZM18 6H40V28H18Z', BLUE) + path('M-6-44H14V-26H-6Z', PINK)) +
      sparkle(160, 110, 1.3) + sparkle(96, 180, .7, GOLD) + sparkle(505, 290, .9, GOLD) + sparkle(56, 330, 1)
  },
  'confused-adam': {
    line: 'Which Adam? Me?', plate: '#d8ffd0',
    bg: 'repeating-linear-gradient(0deg, #0000 0 17px, #ffffff1f 17px 19px), repeating-linear-gradient(90deg, #0000 0 17px, #ffffff1f 17px 19px), #1f6b52',
    back: at(466, 262, 180, 1, circle(0, 0, 92, INK) + circle(0, 0, 70, PAPER) + circle(0, 0, 50, '#1f9d55') + circle(0, 0, 30, PAPER) + circle(0, 0, 12, RED) +
      words(0, -72, 24, '20', PAPER)) + words(76, 300, 38, 'T20x3=?', PAPER, -12) + words(78, 410, 40, '501-??', PAPER, 9),
    front: words(108, 130, 130, '?', GOLD, -18) + words(452, 118, 100, '?', PINK, 16) + words(190, 64, 64, '?', BLUE, -6) + words(505, 430, 76, '?', PAPER, 20)
  },
  'scouse-adam': {
    line: "Ferry 'cross the oche", plate: '#ffe3c2',
    bg: 'linear-gradient(#63c7ff, #bfeaff 60%, #1668b8 60%, #0b4580)',
    back: path('M0 420V300H34V270H62V420ZM62 420V250H92V205L104 190 116 205V250H134V420ZM430 420V262H456V190H470V160H478V190H492V262H510V420ZM510 420V310H560V420Z', '#394a78') +
      circle(474, 228, 14, PAPER) + path('M0 452Q35 430 70 452T140 452T210 452T280 452T350 452T420 452T490 452T560 452V600H0Z', '#1d7fd6'),
    front: at(78, 440, -3, 1, path('M-62 0H66L46 36H-46Z', RED) + path('M-42-28H40V0H-42Z', PAPER) + path('M-6-58H18V-28H-6Z', GOLD) +
      circle(-22, -14, 7, BLUE) + circle(2, -14, 7, BLUE) + circle(26, -14, 7, BLUE)) +
      at(96, 110, 0, 1, circle(-30, 6, 24, PAPER) + circle(0, -8, 32, PAPER) + circle(32, 6, 24, PAPER)) + dart(490, 110, -28, .8, GOLD)
  },
  'ginger-adam': {
    line: "Because he's worth it", plate: '#ffd8a8',
    bg: 'linear-gradient(#ff2f6e, #ff7a1e 52%, #ffc93c 78%, #b2361e 78%, #7a1c2a)',
    back: circle(280, 250, 190, '#ffd23a') + path('M30 190C110 150 150 220 220 180M520 230C460 200 420 260 350 225M30 330C90 300 130 360 200 330', 'none'),
    front: at(486, 400, 12, 1, path('M-34-50H34L40-34V80H-40V-34Z', PURPLE) + path('M-18-78H18V-50H-18Z', GOLD) + path('M-30-14H30V44H-30Z', PAPER) +
      words(0, 10, 26, 'ADAM', INK) + words(0, 36, 19, '+VOLUME', RED)) + sparkle(92, 120, 1.2) + sparkle(470, 140, .9) + sparkle(56, 300, .7) + sparkle(512, 230, .6)
  },
  'asian-adam': {
    line: 'Frosted tips, hot darts', plate: '#fff0a8',
    bg: 'repeating-conic-gradient(from 3deg at 50% 45%, #0000 0 6deg, #ffffff55 6deg 8deg), radial-gradient(circle at 50% 45%, #fff6b0, #ffb100 45%, #e4232f)',
    back: path('M280 20L322 110 408 44 396 142 506 120 428 196 540 240 440 270 520 350 412 330H148L40 350 120 270 20 240 132 196 54 120 164 142 152 44 238 110Z', PAPER),
    front: dart(76, 120, 28, 1, BLUE) + dart(488, 140, 150, 1, RED) + dart(500, 372, 196, .8, GREEN) +
      at(72, 402, -18, 1, path('M-50-30H50V-12H-50Z', PURPLE) + path('M-46-12V34M-34-12V34M-22-12V34M-10-12V34M2-12V34M14-12V34M26-12V34M38-12V34', 'none')) +
      sparkle(150, 70, 1) + sparkle(420, 66, .7)
  },
  'actual-adam': {
    line: 'ID checked. It checks out', plate: '#d5f5ee',
    bg: 'linear-gradient(#0e6b63 0 17%, #0000 17%), repeating-radial-gradient(circle at 100% 100%, #0000 0 9px, #0e6b6330 9px 11px), #e8fbf4',
    back:
      path('M36 420V500M48 420V500M56 420V500M74 420V500M84 420V500M98 420V500M106 420V500M122 420V500', 'none'),
    front: at(462, 420, -12, 1, circle(0, 0, 86, '#1f9d55') + circle(0, 0, 66, PAPER) + words(0, -16, 30, 'VERIFIED', '#1f9d55') +
      words(0, 16, 30, 'GENUINE', '#1f9d55') + words(0, 48, 32, 'ADAM', '#1f9d55')) + at(72, 120, -10, 1, circle(0, 0, 46, GOLD) + path('M-22 0L-6 18 24-18-6 2Z', INK))
  },
  'spicy-adam': {
    line: 'Handle with oven gloves', plate: '#ffc9bf',
    bg: 'radial-gradient(circle at 50% 100%, #ffd500, #ff5a1e 35%, #8c0b16 70%, #3a0410)',
    back: flame(50, 420, 1.7, -14) + flame(130, 470, 1.3, -4) + flame(515, 420, 1.8, 12) + flame(430, 480, 1.2, 4),
    front: chilli(78, 130, 1.3, 24) + chilli(490, 150, 1.1, -40) + chilli(500, 350, .9, 150) + flame(66, 280, .6, -20)
  },
  'moustache-adam': {
    line: "The 'tache has an agent", plate: '#cdeeff',
    bg: 'radial-gradient(circle at 50% 45%, #7fd4ff, #1466a8)',
    back: moustache(280, 320, 2.55, '#5a2d14'),
    front: moustache(90, 122, .7, INK, -16) + moustache(474, 104, .6, INK, 14) + moustache(76, 440, .55, INK, 10) + sparkle(505, 320, .8, GOLD)
  },
  'jake-adam-love-child': {
    line: 'Family portrait', plate: '#ffd3e4',
    bg: 'radial-gradient(circle at 50% 45%, #fff0f6 0 20%, #ff9cc4 55%, #c73a7d)',
    back: '<ellipse cx="280" cy="300" rx="222" ry="250" fill="#ffd9ea"/><ellipse cx="280" cy="300" rx="196" ry="224" fill="#ff8fbe"/>',
    front: heart(84, 130, 1.3, RED, -18) + heart(482, 110, 1, PINK, 14) + heart(510, 280, .7, RED, 10) + heart(54, 300, .6, PINK, -10) +
      at(478, 440, -8, 1, path('M-74-26H74V26H-74Z', GOLD) + words(0, 12, 32, 'OUR BOY', INK))
  },
  'crack-head-adam': {
    line: 'Every colour at once', plate: '#f1d6ff',
    bg: 'conic-gradient(from 0deg at 50% 45%, #ff3b4e, #ff8a1e, #ffd500, #4dff9e, #2ec5ff, #9a6bff, #ff5fa8, #ff3b4e)',
    front: confetti([[60, 120], [130, 70], [190, 110], [390, 80], [450, 130], [510, 90], [70, 250], [500, 240], [40, 380], [520, 370], [100, 470], [470, 460]]) +
      star(84, 180, 1, PINK, 12) + star(486, 180, .9, GREEN, -14)
  },
  'final-boss': {
    line: 'Level 127. No continues.',
    bg: 'linear-gradient(100deg, #0000 46%, #ff3b4e33 50%, #0000 54%), radial-gradient(circle at 50% 40%, #e0142f, #4a0414 55%, #140005)',
    back: bolt(52, 210, 2.1, 16) + bolt(520, 250, 2.4, -18) + bolt(96, 420, 1.3, -10, PAPER) + bolt(470, 90, 1.2, 24, PAPER) +
      path('M0 600V470L40 505 66 440 100 510 132 476 160 540H400L430 470 462 512 494 436 522 500 560 462V600Z', INK),
    front: at(280, 58, -4, 1, path('M-86 28L-100-50-48-12-24-62 0-18 24-62 48-12 100-50 86 28Z', GOLD) + path('M-86 28H86V48H-86Z', GOLD) +
      circle(0, 6, 12, RED) + circle(-48, 12, 9, BLUE) + circle(48, 12, 9, BLUE))
  }
};

// every prop is drawn twice, a fat white die-cut edge under the inked shape, so they match
function layer(body) {
  var box = document.createElement('span');
  box.innerHTML = '<svg class="fx" viewBox="0 0 560 600" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">' +
    (body ? '<g class="cut">' + body + '</g><g class="ink">' + body + '</g>' : '') + '</svg>';
  return box.firstChild;
}
