// FORGERY DESK — the five seized paintings.
// Each case is a hand-placed still life: a backdrop plus a list of painted
// objects. The forger's copy is the same list with a few objects quietly
// altered (recoloured, removed, resized, shifted, or given an extra mark).
// Object tuple: [kind, x, y, size, colour, note] in a 560x440 painting.
'use strict';

function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x - w / 2, y - h / 2, w, h);
}
function rbox(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function tri(ctx, x, y, w, h, fill) {
  ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x - w / 2, y + h / 2);
  ctx.lineTo(x + w / 2, y + h / 2); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, colour, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = width || 3; ctx.lineCap = 'round'; ctx.stroke();
}
function starPath(ctx, x, y, r, points, fill) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const ang = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

// One painter per object kind. All draw centred on (x, y) at the given size.
const PAINTERS = {
  clock(ctx, x, y, s, c) {
    circle(ctx, x, y, s * 0.52, '#5d3d1a'); circle(ctx, x, y, s * 0.44, '#fdf3d8');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36, s * 0.03, '#5d3d1a');
    }
    line(ctx, x, y, x + s * 0.22, y - s * 0.18, '#33220e', s * 0.07);
    line(ctx, x, y, x - s * 0.08, y - s * 0.34, c, s * 0.05);
    circle(ctx, x, y, s * 0.06, c);
  },
  gear(ctx, x, y, s, c) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = c;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillRect(-s * 0.09, -s * 0.56, s * 0.18, s * 0.24); ctx.restore();
    }
    circle(ctx, 0, 0, s * 0.42, c); circle(ctx, 0, 0, s * 0.18, '#2b1d12');
    ctx.restore();
  },
  lamp(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * 0.1, s * 0.55, s * 0.5, 'rgba(255,214,120,0.35)');
    tri(ctx, x, y - s * 0.22, s * 0.95, s * 0.62, c);
    box(ctx, x, y + s * 0.18, s * 0.1, s * 0.5, '#4a3418');
    ellipse(ctx, x, y + s * 0.46, s * 0.3, s * 0.09, '#4a3418');
    circle(ctx, x, y - s * 0.02, s * 0.13, '#ffe9a8');
  },
  book(ctx, x, y, s, c) {
    rbox(ctx, x, y, s * 0.72, s * 0.95, 4, c);
    box(ctx, x + s * 0.05, y, s * 0.56, s * 0.8, '#fdf6e0');
    box(ctx, x - s * 0.3, y, s * 0.12, s * 0.95, 'rgba(0,0,0,0.25)');
    starPath(ctx, x + s * 0.06, y - s * 0.12, s * 0.16, 5, c);
    box(ctx, x + s * 0.06, y + s * 0.24, s * 0.4, s * 0.06, c);
  },
  cup(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.36, y - s * 0.3); ctx.lineTo(x + s * 0.36, y - s * 0.3);
    ctx.lineTo(x + s * 0.26, y + s * 0.34); ctx.lineTo(x - s * 0.26, y + s * 0.34);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ellipse(ctx, x, y - s * 0.3, s * 0.36, s * 0.09, '#6b4423');
    ctx.beginPath(); ctx.arc(x + s * 0.44, y, s * 0.2, -1.2, 1.2);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.09; ctx.stroke();
    ellipse(ctx, x, y + s * 0.44, s * 0.44, s * 0.08, '#e8dcc0');
    line(ctx, x - s * 0.12, y - s * 0.52, x - s * 0.05, y - s * 0.68, 'rgba(255,255,255,0.75)', 3);
    line(ctx, x + s * 0.12, y - s * 0.52, x + s * 0.19, y - s * 0.68, 'rgba(255,255,255,0.75)', 3);
  },
  plant(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.3, y + s * 0.08); ctx.lineTo(x + s * 0.3, y + s * 0.08);
    ctx.lineTo(x + s * 0.22, y + s * 0.5); ctx.lineTo(x - s * 0.22, y + s * 0.5);
    ctx.closePath(); ctx.fillStyle = '#a8542f'; ctx.fill();
    box(ctx, x, y + s * 0.05, s * 0.66, s * 0.12, '#8a3f20');
    for (let i = -2; i <= 2; i++) {
      ellipse(ctx, x + i * s * 0.17, y - s * 0.28 - (2 - Math.abs(i)) * s * 0.09,
        s * 0.13, s * 0.3, c, i * 0.42);
    }
  },
  flower(ctx, x, y, s, c) {
    line(ctx, x, y + s * 0.5, x, y - s * 0.05, '#2e6b4f', s * 0.07);
    ellipse(ctx, x - s * 0.18, y + s * 0.22, s * 0.2, s * 0.09, '#3d8560', -0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * s * 0.24, y - s * 0.22 + Math.sin(a) * s * 0.24, s * 0.2, c);
    }
    circle(ctx, x, y - s * 0.22, s * 0.17, '#f2c14e');
  },
  window(ctx, x, y, s, c) {
    rbox(ctx, x, y, s * 0.95, s * 1.15, 6, '#5d3d1a');
    box(ctx, x, y, s * 0.78, s * 0.98, c);
    circle(ctx, x + s * 0.2, y - s * 0.28, s * 0.13, '#fff3c4');
    tri(ctx, x - s * 0.18, y + s * 0.3, s * 0.55, s * 0.42, 'rgba(30,60,50,0.55)');
    tri(ctx, x + s * 0.22, y + s * 0.34, s * 0.45, s * 0.34, 'rgba(30,60,50,0.4)');
    box(ctx, x, y, s * 0.07, s * 0.98, '#5d3d1a');
    box(ctx, x, y, s * 0.78, s * 0.07, '#5d3d1a');
  },
  picture(ctx, x, y, s, c) {
    rbox(ctx, x, y, s * 1.05, s * 0.82, 4, '#8a6420');
    box(ctx, x, y, s * 0.88, s * 0.65, c);
    circle(ctx, x - s * 0.24, y - s * 0.12, s * 0.13, '#ffe9a8');
    tri(ctx, x + s * 0.05, y + s * 0.14, s * 0.6, s * 0.4, '#33523f');
    tri(ctx, x - s * 0.28, y + s * 0.18, s * 0.42, s * 0.3, '#26402f');
  },
  candle(ctx, x, y, s, c) {
    ellipse(ctx, x, y - s * 0.18, s * 0.34, s * 0.34, 'rgba(255,200,100,0.4)');
    rbox(ctx, x, y + s * 0.18, s * 0.34, s * 0.62, 5, c);
    ellipse(ctx, x, y - s * 0.24, s * 0.11, s * 0.22, '#ffb340');
    ellipse(ctx, x, y - s * 0.18, s * 0.055, s * 0.12, '#fff3c4');
    ellipse(ctx, x, y + s * 0.5, s * 0.34, s * 0.07, '#8a6420');
  },
  bottle(ctx, x, y, s, c) {
    rbox(ctx, x, y + s * 0.14, s * 0.44, s * 0.72, 8, c);
    box(ctx, x, y - s * 0.36, s * 0.18, s * 0.34, c);
    box(ctx, x, y - s * 0.55, s * 0.22, s * 0.1, '#c9973f');
    rbox(ctx, x, y + s * 0.16, s * 0.32, s * 0.34, 3, '#fdf3d8');
    starPath(ctx, x, y + s * 0.16, s * 0.11, 5, c);
  },
  key(ctx, x, y, s, c) {
    ctx.beginPath(); ctx.arc(x - s * 0.28, y, s * 0.24, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.13; ctx.stroke();
    line(ctx, x - s * 0.06, y, x + s * 0.48, y, c, s * 0.13);
    line(ctx, x + s * 0.3, y, x + s * 0.3, y + s * 0.24, c, s * 0.11);
    line(ctx, x + s * 0.48, y, x + s * 0.48, y + s * 0.32, c, s * 0.11);
  },
  bell(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.38, y + s * 0.3);
    ctx.quadraticCurveTo(x - s * 0.34, y - s * 0.34, x, y - s * 0.4);
    ctx.quadraticCurveTo(x + s * 0.34, y - s * 0.34, x + s * 0.38, y + s * 0.3);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    box(ctx, x, y + s * 0.34, s * 0.84, s * 0.1, 'rgba(0,0,0,0.22)');
    circle(ctx, x, y - s * 0.46, s * 0.09, c);
    circle(ctx, x, y + s * 0.46, s * 0.11, '#5d3d1a');
  },
  cake(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * 0.42, s * 0.55, s * 0.1, '#e8dcc0');
    rbox(ctx, x, y + s * 0.18, s * 0.92, s * 0.42, 6, c);
    rbox(ctx, x, y - s * 0.12, s * 0.68, s * 0.34, 6, '#fdf3d8');
    for (let i = -2; i <= 2; i++) circle(ctx, x + i * s * 0.2, y + s * 0.02, s * 0.07, '#b3372a');
    circle(ctx, x, y - s * 0.38, s * 0.13, '#b3372a');
    line(ctx, x, y - s * 0.48, x + s * 0.1, y - s * 0.6, '#2e6b4f', 3);
  },
  telescope(ctx, x, y, s, c) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.62);
    rbox(ctx, 0, 0, s * 1.15, s * 0.3, 8, c);
    box(ctx, s * 0.42, 0, s * 0.16, s * 0.38, '#c9973f');
    box(ctx, -s * 0.5, 0, s * 0.14, s * 0.2, '#33220e');
    ctx.restore();
    line(ctx, x - s * 0.05, y + s * 0.12, x - s * 0.42, y + s * 0.58, '#5d3d1a', s * 0.08);
    line(ctx, x - s * 0.05, y + s * 0.12, x + s * 0.34, y + s * 0.58, '#5d3d1a', s * 0.08);
    circle(ctx, x - s * 0.05, y + s * 0.1, s * 0.1, '#c9973f');
  },
  globe(ctx, x, y, s, c) {
    circle(ctx, x, y - s * 0.08, s * 0.44, c);
    ellipse(ctx, x - s * 0.16, y - s * 0.22, s * 0.2, s * 0.13, '#7fae5a', 0.5);
    ellipse(ctx, x + s * 0.18, y + s * 0.08, s * 0.16, s * 0.2, '#7fae5a', -0.4);
    ellipse(ctx, x - s * 0.05, y + s * 0.2, s * 0.13, s * 0.09, '#a8c686', 0.2);
    ctx.beginPath(); ctx.arc(x, y - s * 0.08, s * 0.5, 0.4, 2.4);
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = s * 0.06; ctx.stroke();
    box(ctx, x, y + s * 0.42, s * 0.12, s * 0.2, '#5d3d1a');
    ellipse(ctx, x, y + s * 0.54, s * 0.34, s * 0.08, '#5d3d1a');
  },
  umbrella(ctx, x, y, s, c) {
    ctx.beginPath(); ctx.arc(x, y + s * 0.05, s * 0.55, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(x + i * s * 0.36, y + s * 0.05, s * 0.19, 0, Math.PI);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
    }
    line(ctx, x, y - s * 0.5, x, y + s * 0.42, '#5d3d1a', s * 0.07);
    ctx.beginPath(); ctx.arc(x + s * 0.13, y + s * 0.42, s * 0.13, Math.PI, 0, true);
    ctx.strokeStyle = '#5d3d1a'; ctx.lineWidth = s * 0.07; ctx.stroke();
  },
  hat(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * 0.28, s * 0.58, s * 0.14, c);
    rbox(ctx, x, y - s * 0.08, s * 0.66, s * 0.66, 8, c);
    box(ctx, x, y + s * 0.16, s * 0.66, s * 0.16, '#33220e');
    circle(ctx, x + s * 0.2, y + s * 0.16, s * 0.07, '#f2c14e');
  },
  bird(ctx, x, y, s, c) {
    ellipse(ctx, x, y, s * 0.42, s * 0.32, c, -0.25);
    circle(ctx, x + s * 0.34, y - s * 0.26, s * 0.22, c);
    tri(ctx, x + s * 0.58, y - s * 0.24, s * 0.24, s * 0.16, '#f2a03d');
    circle(ctx, x + s * 0.4, y - s * 0.3, s * 0.045, '#1c1408');
    ellipse(ctx, x - s * 0.05, y - s * 0.02, s * 0.26, s * 0.15, 'rgba(0,0,0,0.22)', -0.5);
    tri(ctx, x - s * 0.48, y + s * 0.12, s * 0.34, s * 0.2, c);
    line(ctx, x - s * 0.05, y + s * 0.3, x - s * 0.05, y + s * 0.5, '#8a6420', 3);
    line(ctx, x + s * 0.14, y + s * 0.3, x + s * 0.14, y + s * 0.5, '#8a6420', 3);
  },
  fish(ctx, x, y, s, c) {
    ellipse(ctx, x, y, s * 0.46, s * 0.28, c);
    tri(ctx, x - s * 0.52, y, s * 0.34, s * 0.52, c);
    circle(ctx, x + s * 0.28, y - s * 0.06, s * 0.055, '#10222b');
    ctx.beginPath(); ctx.arc(x + s * 0.12, y, s * 0.24, -1.1, 1.1);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 3; i++) circle(ctx, x + s * (0.5 + i * 0.14), y - s * (0.3 + i * 0.16), s * 0.05, 'rgba(220,245,255,0.85)');
  },
  lantern(ctx, x, y, s, c) {
    ellipse(ctx, x, y, s * 0.5, s * 0.52, 'rgba(255,190,90,0.3)');
    ellipse(ctx, x, y, s * 0.36, s * 0.46, c);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(x, y, s * (0.36 - Math.abs(i) * 0.13), s * 0.46, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(90,40,10,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    box(ctx, x, y - s * 0.5, s * 0.3, s * 0.1, '#5d3d1a');
    box(ctx, x, y + s * 0.5, s * 0.3, s * 0.1, '#5d3d1a');
    line(ctx, x, y + s * 0.55, x, y + s * 0.78, '#b3372a', 4);
  },
  mushroom(ctx, x, y, s, c) {
    rbox(ctx, x, y + s * 0.26, s * 0.34, s * 0.5, 8, '#f3e2c2');
    ctx.beginPath(); ctx.arc(x, y + s * 0.06, s * 0.52, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, x - s * 0.24, y - s * 0.2, s * 0.09, '#fff6e0');
    circle(ctx, x + s * 0.14, y - s * 0.32, s * 0.07, '#fff6e0');
    circle(ctx, x + s * 0.32, y - s * 0.1, s * 0.06, '#fff6e0');
  },
  kite(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.55); ctx.lineTo(x + s * 0.38, y);
    ctx.lineTo(x, y + s * 0.55); ctx.lineTo(x - s * 0.38, y);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.55); ctx.lineTo(x + s * 0.38, y); ctx.lineTo(x, y);
    ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.55);
    ctx.quadraticCurveTo(x - s * 0.3, y + s * 0.85, x + s * 0.1, y + s * 1.1);
    ctx.strokeStyle = '#5d3d1a'; ctx.lineWidth = 2.5; ctx.stroke();
    tri(ctx, x - s * 0.16, y + s * 0.82, s * 0.2, s * 0.14, '#f2c14e');
    tri(ctx, x + s * 0.02, y + s * 1.02, s * 0.2, s * 0.14, '#b3372a');
  },
  balloon(ctx, x, y, s, c) {
    ellipse(ctx, x, y - s * 0.12, s * 0.4, s * 0.48, c);
    ellipse(ctx, x - s * 0.15, y - s * 0.3, s * 0.12, s * 0.2, 'rgba(255,255,255,0.5)', -0.4);
    tri(ctx, x, y + s * 0.42, s * 0.16, s * 0.14, c);
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.5);
    ctx.quadraticCurveTo(x + s * 0.25, y + s * 0.8, x - s * 0.05, y + s * 1.1);
    ctx.strokeStyle = '#5d3d1a'; ctx.lineWidth = 2.5; ctx.stroke();
  },
  anchor(ctx, x, y, s, c) {
    ctx.beginPath(); ctx.arc(x, y - s * 0.38, s * 0.15, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.1; ctx.stroke();
    line(ctx, x, y - s * 0.24, x, y + s * 0.42, c, s * 0.11);
    line(ctx, x - s * 0.3, y - s * 0.05, x + s * 0.3, y - s * 0.05, c, s * 0.1);
    ctx.beginPath(); ctx.arc(x, y + s * 0.05, s * 0.42, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.11; ctx.stroke();
    tri(ctx, x - s * 0.44, y + s * 0.2, s * 0.24, s * 0.26, c);
    tri(ctx, x + s * 0.44, y + s * 0.2, s * 0.24, s * 0.26, c);
  },
  shell(ctx, x, y, s, c) {
    ctx.beginPath(); ctx.arc(x, y + s * 0.18, s * 0.46, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    for (let i = -2; i <= 2; i++) {
      line(ctx, x, y + s * 0.2, x + i * s * 0.2, y - s * 0.24 + Math.abs(i) * s * 0.05,
        'rgba(120,60,40,0.5)', 3);
    }
    ellipse(ctx, x, y + s * 0.24, s * 0.3, s * 0.1, 'rgba(120,60,40,0.45)');
  },
  sign(ctx, x, y, s, c) {
    box(ctx, x, y + s * 0.3, s * 0.12, s * 0.55, '#5d3d1a');
    rbox(ctx, x, y - s * 0.18, s * 1.05, s * 0.52, 6, c);
    starPath(ctx, x - s * 0.3, y - s * 0.18, s * 0.15, 5, '#fdf3d8');
    box(ctx, x + s * 0.14, y - s * 0.26, s * 0.5, s * 0.08, '#fdf3d8');
    box(ctx, x + s * 0.14, y - s * 0.08, s * 0.38, s * 0.08, '#fdf3d8');
  },
  chair(ctx, x, y, s, c) {
    rbox(ctx, x, y - s * 0.28, s * 0.62, s * 0.62, 8, c);
    box(ctx, x, y + s * 0.08, s * 0.78, s * 0.16, c);
    line(ctx, x - s * 0.3, y + s * 0.16, x - s * 0.34, y + s * 0.55, '#5d3d1a', s * 0.09);
    line(ctx, x + s * 0.3, y + s * 0.16, x + s * 0.34, y + s * 0.55, '#5d3d1a', s * 0.09);
    circle(ctx, x, y - s * 0.28, s * 0.13, 'rgba(255,255,255,0.4)');
  },
  moon(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.arc(x, y, s * 0.46, Math.PI * 0.42, Math.PI * 1.58);
    ctx.quadraticCurveTo(x + s * 0.34, y, x + Math.cos(Math.PI * 0.42) * s * 0.46,
      y + Math.sin(Math.PI * 0.42) * s * 0.46);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, x - s * 0.18, y - s * 0.16, s * 0.07, 'rgba(160,130,70,0.5)');
    circle(ctx, x - s * 0.26, y + s * 0.14, s * 0.05, 'rgba(160,130,70,0.5)');
  },
  star(ctx, x, y, s, c) { starPath(ctx, x, y, s * 0.5, 5, c); },
  teapot(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * 0.08, s * 0.44, s * 0.36, c);
    tri(ctx, x - s * 0.52, y - s * 0.02, s * 0.3, s * 0.24, c);
    ctx.beginPath(); ctx.arc(x + s * 0.48, y + s * 0.05, s * 0.22, -1.3, 1.3);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.1; ctx.stroke();
    ellipse(ctx, x, y - s * 0.3, s * 0.2, s * 0.09, c);
    circle(ctx, x, y - s * 0.42, s * 0.08, '#33220e');
    ellipse(ctx, x, y + s * 0.46, s * 0.4, s * 0.07, '#e8dcc0');
  },
  violin(ctx, x, y, s, c) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.7);
    ellipse(ctx, 0, s * 0.18, s * 0.34, s * 0.3, c);
    ellipse(ctx, 0, -s * 0.16, s * 0.26, s * 0.24, c);
    box(ctx, 0, -s * 0.52, s * 0.11, s * 0.5, '#4a2c12');
    circle(ctx, 0, -s * 0.82, s * 0.09, '#4a2c12');
    line(ctx, -s * 0.05, -s * 0.7, -s * 0.05, s * 0.4, '#f3e2c2', 2);
    line(ctx, s * 0.05, -s * 0.7, s * 0.05, s * 0.4, '#f3e2c2', 2);
    ctx.restore();
  },
};

// Backdrop: wall, wainscot, floorboards, rug, wallpaper dots, a shelf line.
function drawBackdrop(ctx, scene, W, H) {
  const wall = ctx.createLinearGradient(0, 0, 0, H * 0.72);
  wall.addColorStop(0, scene.wall[0]); wall.addColorStop(1, scene.wall[1]);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H * 0.72);
  const rand = mulberry(scene.seed);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 90; i++) {
    const dx = rand() * W, dy = rand() * H * 0.66;
    ctx.beginPath(); ctx.arc(dx, dy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = scene.trim; ctx.fillRect(0, H * 0.68, W, 10);
  const floor = ctx.createLinearGradient(0, H * 0.72, 0, H);
  floor.addColorStop(0, scene.floor[0]); floor.addColorStop(1, scene.floor[1]);
  ctx.fillStyle = floor; ctx.fillRect(0, H * 0.72, W, H * 0.28);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath(); ctx.moveTo((W / 8) * i, H * 0.72);
    ctx.lineTo((W / 8) * i - 26, H); ctx.stroke();
  }
  ellipse(ctx, W / 2, H * 0.9, W * 0.36, H * 0.075, scene.rug);
  ellipse(ctx, W / 2, H * 0.9, W * 0.3, H * 0.058, 'rgba(255,255,255,0.16)');
  // shelf
  ctx.fillStyle = 'rgba(60,38,16,0.9)';
  ctx.fillRect(24, 196, W - 48, 9);
  ctx.fillRect(24, 330, W - 48, 9);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(24, 205, W - 48, 5); ctx.fillRect(24, 339, W - 48, 5);
}

const CASES = [
  {
    id: 'clockmaker', title: 'Case 1 · The Clockmaker', seed: 1103,
    wall: ['#7d5a33', '#5d3f20'], floor: ['#6b4a26', '#4a2f14'], trim: '#3d2812', rug: '#7e2f26',
    blurb: 'A seized copy of “The Clockmaker’s Shelf”, still ticking.',
    items: [
      ['clock', 110, 96, 104, '#b3372a', 'the big wall clock'],
      ['gear', 252, 84, 72, '#c9973f', 'the brass gear'],
      ['picture', 392, 88, 92, '#87a8b8', 'the harbour picture'],
      ['lamp', 500, 104, 78, '#2e6b4f', 'the green desk lamp'],
      ['book', 74, 158, 56, '#7e2f26', 'the red ledger'],
      ['candle', 168, 156, 58, '#f3e2c2', 'the tall candle'],
      ['key', 262, 160, 62, '#d9a83f', 'the winding key'],
      ['bell', 352, 152, 58, '#c9973f', 'the counter bell'],
      ['cup', 452, 158, 56, '#33566b', 'the blue teacup'],
      ['gear', 92, 268, 64, '#8a8f96', 'the steel gear'],
      ['clock', 196, 262, 72, '#2e6b4f', 'the green alarm clock'],
      ['bottle', 292, 264, 66, '#33566b', 'the ink bottle'],
      ['book', 386, 268, 60, '#2e5d6b', 'the teal manual'],
      ['plant', 486, 272, 66, '#3d8560', 'the shelf fern'],
      ['hat', 96, 392, 72, '#4a3418', 'the bowler hat'],
      ['chair', 224, 388, 92, '#7e2f26', 'the red chair'],
      ['globe', 352, 384, 84, '#4a7fa5', 'the desk globe'],
      ['umbrella', 478, 378, 78, '#b3372a', 'the red umbrella'],
      ['star', 316, 128, 34, '#f2c14e', 'the brass star'],
      ['violin', 452, 262, 62, '#9a5a28', 'the old violin'],
    ],
  },
  {
    id: 'greenhouse', title: 'Case 2 · The Greenhouse', seed: 2207,
    wall: ['#5d7d4a', '#3f5c33'], floor: ['#6b5230', '#4a371c'], trim: '#2e4423', rug: '#2e6b4f',
    blurb: '“Glasshouse in June” — the forger clearly hated gardening.',
    items: [
      ['window', 104, 100, 104, '#bfe0ea', 'the tall window'],
      ['flower', 232, 108, 72, '#d95f7a', 'the pink tulip'],
      ['bird', 340, 84, 66, '#4a7fa5', 'the blue songbird'],
      ['lantern', 452, 100, 76, '#e08a3c', 'the paper lantern'],
      ['plant', 78, 160, 62, '#2e7d4f', 'the potted fern'],
      ['mushroom', 178, 162, 60, '#b3372a', 'the spotted mushroom'],
      ['cup', 272, 158, 54, '#d95f7a', 'the rose teacup'],
      ['flower', 366, 156, 64, '#f2c14e', 'the yellow daisy'],
      ['bottle', 470, 156, 62, '#3d8560', 'the green bottle'],
      ['plant', 96, 272, 72, '#57a773', 'the monstera'],
      ['flower', 206, 268, 66, '#8a5fa5', 'the purple iris'],
      ['teapot', 306, 272, 70, '#e8e0cc', 'the white teapot'],
      ['bird', 404, 262, 58, '#d95f4a', 'the robin'],
      ['mushroom', 498, 278, 54, '#e08a3c', 'the amber mushroom'],
      ['chair', 110, 390, 90, '#3d8560', 'the garden chair'],
      ['umbrella', 238, 384, 80, '#f2c14e', 'the yellow parasol'],
      ['hat', 356, 394, 70, '#d9c28a', 'the straw hat'],
      ['flower', 472, 388, 72, '#d95f7a', 'the peony'],
      ['kite', 300, 96, 58, '#b3372a', 'the red kite'],
      ['balloon', 512, 210, 52, '#8a5fa5', 'the violet balloon'],
    ],
  },
  {
    id: 'night-train', title: 'Case 3 · The Night Train', seed: 3311,
    wall: ['#2c3a5e', '#1c2745'], floor: ['#4a3a28', '#332614'], trim: '#141d33', rug: '#5e2c3a',
    blurb: '“Platform Nine at Midnight”. Someone repainted the departure board.',
    items: [
      ['moon', 92, 84, 76, '#f2e3ac', 'the crescent moon'],
      ['star', 196, 70, 44, '#ffe9a8', 'the bright star'],
      ['sign', 322, 92, 104, '#b3372a', 'the station sign'],
      ['clock', 478, 92, 88, '#33566b', 'the platform clock'],
      ['lantern', 84, 162, 62, '#e08a3c', 'the signal lantern'],
      ['hat', 182, 160, 64, '#2c3a5e', 'the conductor’s cap'],
      ['book', 278, 158, 56, '#5e2c3a', 'the timetable book'],
      ['cup', 374, 158, 54, '#e8e0cc', 'the enamel mug'],
      ['key', 472, 160, 60, '#c9973f', 'the carriage key'],
      ['picture', 104, 268, 88, '#87a8b8', 'the route map picture'],
      ['lamp', 222, 268, 72, '#b3372a', 'the red signal lamp'],
      ['bottle', 316, 266, 62, '#2e5d6b', 'the water bottle'],
      ['bell', 408, 262, 60, '#d9a83f', 'the brass bell'],
      ['umbrella', 500, 272, 70, '#33566b', 'the navy umbrella'],
      ['chair', 104, 390, 90, '#5e2c3a', 'the waiting-room chair'],
      ['globe', 236, 386, 82, '#4a7fa5', 'the route globe'],
      ['violin', 352, 388, 76, '#9a5a28', 'the busker’s violin'],
      ['lantern', 478, 384, 74, '#d95f4a', 'the platform lantern'],
      ['star', 420, 140, 32, '#ffe9a8', 'the small star'],
      ['balloon', 540, 196, 46, '#b3372a', 'the red balloon'],
    ],
  },
  {
    id: 'bakery', title: 'Case 4 · The Bakery Window', seed: 4417,
    wall: ['#a8724a', '#7d4f2c'], floor: ['#7a5a34', '#573d1f'], trim: '#5d3a1c', rug: '#b3372a',
    blurb: '“Morning at the Bakery”. The cherries are not where they should be.',
    items: [
      ['sign', 120, 92, 104, '#2e6b4f', 'the bakery sign'],
      ['cake', 282, 100, 104, '#d95f7a', 'the pink layer cake'],
      ['window', 452, 100, 100, '#f7e3b0', 'the shop window'],
      ['cup', 76, 160, 54, '#b3372a', 'the red cup'],
      ['teapot', 172, 158, 66, '#33566b', 'the blue teapot'],
      ['flower', 272, 156, 60, '#f2c14e', 'the counter daisy'],
      ['bottle', 368, 156, 60, '#d95f4a', 'the jam bottle'],
      ['bell', 468, 154, 58, '#c9973f', 'the service bell'],
      ['cake', 104, 272, 84, '#8a5a33', 'the chocolate cake'],
      ['plant', 216, 272, 64, '#3d8560', 'the herb pot'],
      ['book', 310, 268, 58, '#7e2f26', 'the recipe book'],
      ['candle', 402, 264, 60, '#f3e2c2', 'the birthday candle'],
      ['cup', 498, 270, 56, '#2e6b4f', 'the green cup'],
      ['chair', 104, 392, 90, '#a8542f', 'the café chair'],
      ['hat', 232, 392, 70, '#f3e2c2', 'the chef’s hat'],
      ['umbrella', 352, 384, 78, '#d95f7a', 'the pink umbrella'],
      ['lantern', 478, 386, 72, '#e08a3c', 'the warm lantern'],
      ['mushroom', 392, 150, 40, '#b3372a', 'the marzipan mushroom'],
      ['star', 196, 84, 36, '#f2c14e', 'the gold star'],
      ['bird', 512, 196, 52, '#4a7fa5', 'the window bird'],
    ],
  },
  {
    id: 'observatory', title: 'Case 5 · The Observatory', seed: 5521,
    wall: ['#3a2c5e', '#271d45'], floor: ['#4a3a5e', '#332647'], trim: '#1d1533', rug: '#2c3a6b',
    blurb: '“The Astronomer’s Desk”. A whole constellation may be forged.',
    items: [
      ['moon', 96, 88, 82, '#f2e3ac', 'the crescent moon'],
      ['star', 210, 72, 48, '#ffe9a8', 'the morning star'],
      ['picture', 340, 92, 96, '#2c3a6b', 'the star-chart picture'],
      ['telescope', 482, 108, 104, '#8a6420', 'the brass telescope'],
      ['globe', 82, 158, 66, '#4a7fa5', 'the celestial globe'],
      ['book', 182, 158, 58, '#3a2c5e', 'the star atlas'],
      ['candle', 278, 156, 60, '#f3e2c2', 'the reading candle'],
      ['key', 374, 160, 60, '#d9a83f', 'the dome key'],
      ['lamp', 476, 162, 66, '#5e4a8a', 'the violet lamp'],
      ['telescope', 110, 276, 88, '#33566b', 'the small telescope'],
      ['star', 224, 258, 52, '#f2c14e', 'the gold star'],
      ['bottle', 316, 266, 62, '#5e2c3a', 'the potion bottle'],
      ['clock', 410, 264, 70, '#8a6420', 'the sidereal clock'],
      ['plant', 502, 274, 62, '#3d8560', 'the night fern'],
      ['chair', 104, 392, 90, '#3a2c5e', 'the astronomer’s chair'],
      ['hat', 232, 390, 72, '#271d45', 'the pointed hat'],
      ['kite', 352, 372, 76, '#5e4a8a', 'the comet kite'],
      ['lantern', 482, 386, 74, '#e08a3c', 'the amber lantern'],
      ['moon', 300, 120, 40, '#e8dcc0', 'the small moon'],
      ['balloon', 540, 210, 46, '#33566b', 'the blue balloon'],
    ],
  },
];

// The forger's toolbox: how one object gets altered in the suspect copy.
const MUTATIONS = [
  { id: 'recolour', label: 'repainted in another colour' },
  { id: 'vanish', label: 'painted out entirely' },
  { id: 'grow', label: 'painted far too large' },
  { id: 'shrink', label: 'painted far too small' },
  { id: 'shift', label: 'moved from its place' },
  { id: 'mark', label: 'given an extra mark' },
];
const FORGER_COLOURS = ['#b3372a', '#2e6b4f', '#33566b', '#f2c14e', '#8a5fa5', '#d95f7a', '#e08a3c', '#57a773'];
