// painter.js — hand-drawn reef primitives shared by every scene.
// Everything is vector shapes on canvas: no images, no network, crisp at any size.

export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

export function roundedBar(ctx, x, y, w, h, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();
}

export function drawFish(ctx, x, y, size, body, stripe, flip = 1, wobble = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(wobble) * 2);
  ctx.scale(flip, 1);
  // tail fin
  ctx.fillStyle = stripe;
  ctx.beginPath();
  ctx.moveTo(-size * 0.85, 0);
  ctx.lineTo(-size * 1.45, -size * 0.62);
  ctx.lineTo(-size * 1.3, 0);
  ctx.lineTo(-size * 1.45, size * 0.62);
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -size * 0.6, 0, size * 0.6);
  grad.addColorStop(0, body);
  grad.addColorStop(1, stripe);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  // belly shine + stripes
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(size * 0.1, -size * 0.22, size * 0.62, size * 0.2, -0.15, 0, Math.PI * 2);
  ctx.fill();
  if (stripe !== body) {
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = size * 0.14;
    for (const offset of [-0.35, 0.05]) {
      ctx.beginPath();
      ctx.moveTo(size * offset, -size * 0.5);
      ctx.quadraticCurveTo(size * (offset + 0.18), 0, size * offset, size * 0.5);
      ctx.stroke();
    }
  }
  // dorsal fin, eye, smile
  ctx.fillStyle = stripe;
  ctx.beginPath();
  ctx.moveTo(-size * 0.25, -size * 0.48);
  ctx.quadraticCurveTo(size * 0.1, -size * 0.95, size * 0.42, -size * 0.42);
  ctx.closePath();
  ctx.fill();
  circle(ctx, size * 0.58, -size * 0.12, size * 0.13, "#ffffff");
  circle(ctx, size * 0.62, -size * 0.12, size * 0.07, "#102a43");
  ctx.strokeStyle = "rgba(16,42,67,0.65)";
  ctx.lineWidth = Math.max(1.4, size * 0.05);
  ctx.beginPath();
  ctx.arc(size * 0.78, size * 0.08, size * 0.16, 0.25, 1.65);
  ctx.stroke();
  ctx.restore();
}

export function drawTurtle(ctx, x, y, size, shellColor, pattern, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // flippers
  ctx.fillStyle = "#2a9d8f";
  for (const [fx, fy, rot] of [[-0.62, 0.42, 0.7], [0.55, 0.48, -0.6], [-0.7, -0.35, -0.5]]) {
    ctx.save();
    ctx.translate(fx * size, fy * size);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.34, size * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // neck + head, poking well clear of the shell so she reads as a turtle
  ctx.strokeStyle = "#43c6a5";
  ctx.lineWidth = size * 0.3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(size * 0.78, size * 0.05);
  ctx.lineTo(size * 1.08, -size * 0.1);
  ctx.stroke();
  circle(ctx, size * 1.14, -size * 0.14, size * 0.32, "#43c6a5");
  ellipse(ctx, size * 1.2, size * 0.02, size * 0.11, size * 0.07, "rgba(255,140,180,0.8)");
  circle(ctx, size * 1.24, -size * 0.22, size * 0.075, "#102a43");
  circle(ctx, size * 1.27, -size * 0.25, size * 0.028, "#ffffff");
  ctx.strokeStyle = "#14665a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(size * 1.14, size * 0.02, size * 0.12, 0.2, 1.7);
  ctx.stroke();
  // shell dome
  const grad = ctx.createRadialGradient(-size * 0.25, -size * 0.4, size * 0.15, 0, 0, size * 1.05);
  grad.addColorStop(0, "#8be9c9");
  grad.addColorStop(0.55, shellColor);
  grad.addColorStop(1, "#16697a");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.72, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(size * 0.95, size * 0.34, 0, size * 0.38);
  ctx.quadraticCurveTo(-size * 0.95, size * 0.34, -size, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,70,80,0.55)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // shell pattern: stars on the original, rings on the mirror (a difference)
  ctx.fillStyle = "rgba(255,240,170,0.95)";
  ctx.strokeStyle = "rgba(255,240,170,0.95)";
  const spots = [[-0.45, -0.28], [0, -0.48], [0.45, -0.26], [-0.2, -0.05], [0.28, -0.02]];
  for (const [sx, sy] of spots) {
    if (pattern === "stars") drawStar(ctx, sx * size, sy * size, size * 0.14, "#ffe89a");
    else {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx * size, sy * size, size * 0.1, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawStar(ctx, x, y, r, color, points = 5, rotation = -Math.PI / 2) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.48;
    const angle = rotation + (i * Math.PI) / points;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawStarfish(ctx, x, y, size, color, dotColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.35);
  for (let arm = 0; arm < 5; arm += 1) {
    ctx.save();
    ctx.rotate((arm * Math.PI * 2) / 5);
    const grad = ctx.createLinearGradient(0, 0, 0, -size);
    grad.addColorStop(0, color);
    grad.addColorStop(1, dotColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-size * 0.24, 0);
    ctx.quadraticCurveTo(-size * 0.16, -size * 0.75, 0, -size);
    ctx.quadraticCurveTo(size * 0.16, -size * 0.75, size * 0.24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  circle(ctx, 0, 0, size * 0.3, color);
  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2;
    circle(ctx, Math.cos(angle) * size * 0.42, Math.sin(angle) * size * 0.42, size * 0.07, "rgba(255,255,255,0.8)");
  }
  circle(ctx, 0, 0, size * 0.09, "rgba(255,255,255,0.9)");
  ctx.restore();
}

export function drawCoralBranch(ctx, x, y, height, color, tipColor, lean = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  const branch = (bx, by, len, angle, width, depth) => {
    const ex = bx + Math.sin(angle) * len;
    const ey = by - Math.cos(angle) * len;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + Math.sin(angle) * len * 0.4, by - len * 0.55, ex, ey);
    ctx.stroke();
    circle(ctx, ex, ey, width * 0.62, tipColor);
    if (depth <= 0) return;
    branch(ex, ey, len * 0.68, angle - 0.48, width * 0.72, depth - 1);
    branch(ex, ey, len * 0.62, angle + 0.52, width * 0.68, depth - 1);
  };
  branch(0, 0, height * 0.52, lean, Math.max(6, height * 0.11), 3);
  ctx.restore();
}

export function drawSeaweed(ctx, x, y, height, color, sway = 0, blades = 5) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < blades; i += 1) {
    const offset = (i - (blades - 1) / 2) * 11;
    const bladeHeight = height * (0.72 + ((i * 37) % 10) / 28);
    const bend = Math.sin(sway + i * 1.3) * 13 + offset * 0.55;
    ctx.fillStyle = i % 2 ? color : shade(color, 18);
    ctx.beginPath();
    ctx.moveTo(offset - 6, 0);
    ctx.quadraticCurveTo(offset - 8 + bend * 0.4, -bladeHeight * 0.55, offset + bend, -bladeHeight);
    ctx.quadraticCurveTo(offset + 9 + bend * 0.4, -bladeHeight * 0.5, offset + 6, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawAnemone(ctx, x, y, size, color, tipColor, sway = 0) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 0, size * 0.85, size * 0.34, shade(color, -22));
  ctx.lineCap = "round";
  for (let i = 0; i < 15; i += 1) {
    const angle = Math.PI + (i / 14) * Math.PI;
    const len = size * (0.75 + ((i * 29) % 7) / 18);
    const ex = Math.cos(angle) * len + Math.sin(sway + i) * 3;
    const ey = Math.sin(angle) * len * 0.78;
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.13;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(ex * 0.45, ey * 0.7 - 4, ex, ey);
    ctx.stroke();
    circle(ctx, ex, ey, size * 0.1, tipColor);
  }
  ctx.restore();
}

export function drawBubble(ctx, x, y, r, alpha = 0.75) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "rgba(220,250,255,0.9)";
  ctx.lineWidth = 1.6;
  ctx.fillStyle = "rgba(190,240,255,0.16)";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(x - r * 0.34, y - r * 0.36, Math.max(1.4, r * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawJellyfish(ctx, x, y, size, color, glowColor, pulse = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(pulse) * 4);
  const squash = 1 + Math.sin(pulse * 1.6) * 0.05;
  ctx.scale(squash, 2 - squash > 1.08 ? 0.94 : 1);
  // tentacles first, behind the bell
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i += 1) {
    const offset = (i - 3) * size * 0.2;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = size * 0.09;
    ctx.beginPath();
    ctx.moveTo(offset, size * 0.22);
    ctx.bezierCurveTo(offset - 9, size * 0.75, offset + 11, size * 1.05, offset + Math.sin(pulse + i) * 7, size * 1.55);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const grad = ctx.createRadialGradient(-size * 0.25, -size * 0.35, size * 0.1, 0, 0, size);
  grad.addColorStop(0, "rgba(255,255,255,0.95)");
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, glowColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.82, size * 0.68, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(size * 0.55, size * 0.42, 0, size * 0.3);
  ctx.quadraticCurveTo(-size * 0.55, size * 0.42, -size * 0.82, 0);
  ctx.fill();
  ellipse(ctx, 0, -size * 0.18, size * 0.34, size * 0.24, "rgba(255,255,255,0.5)");
  circle(ctx, -size * 0.24, -size * 0.02, size * 0.07, "#17304a");
  circle(ctx, size * 0.24, -size * 0.02, size * 0.07, "#17304a");
  ctx.strokeStyle = "#17304a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, size * 0.08, size * 0.16, 0.3, Math.PI - 0.3);
  ctx.stroke();
  ctx.restore();
}

export function drawRock(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createLinearGradient(0, -h, 0, 0);
  grad.addColorStop(0, shade(color, 26));
  grad.addColorStop(1, shade(color, -24));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(-w * 0.34, -h * 0.72);
  ctx.lineTo(-w * 0.05, -h);
  ctx.lineTo(w * 0.3, -h * 0.82);
  ctx.lineTo(w / 2, -h * 0.3);
  ctx.lineTo(w * 0.42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.66);
  ctx.lineTo(-w * 0.02, -h * 0.9);
  ctx.lineTo(w * 0.26, -h * 0.74);
  ctx.stroke();
  ctx.restore();
}

export function shade(hex, amount) {
  const value = parseInt(hex.slice(1), 16);
  const clamp = (n) => Math.max(0, Math.min(255, n));
  const r = clamp((value >> 16) + amount);
  const g = clamp(((value >> 8) & 0xff) + amount);
  const b = clamp((value & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}
