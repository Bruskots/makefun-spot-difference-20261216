// reef-scenes.js — the three patrol reefs and every planted difference.
// drawScene paints one panel; `altered` holds the difference ids that the
// mirror reef changes, so both panels share one honest drawing routine.
import {
  circle, drawAnemone, drawBubble, drawCoralBranch, drawFish, drawJellyfish,
  drawRock, drawSeaweed, drawStar, drawStarfish, drawTurtle, ellipse,
  roundedBar, seededRandom, shade,
} from "./painter.js";

export const SCENE_W = 640;
export const SCENE_H = 480;

export const LEVELS = [
  {
    id: "shallows",
    name: "1 · Sunlit Shallows",
    shortName: "Sunlit Shallows",
    seconds: 150,
    blurb: "Warm water, bold colours, eight sneaky changes.",
    differences: [
      { id: "turtle-pattern", x: 452, y: 132, r: 56, label: "The turtle's shell pattern changed" },
      { id: "school-fish", x: 168, y: 112, r: 38, label: "One school fish changed colour" },
      { id: "big-bubble", x: 306, y: 78, r: 34, label: "The biggest bubble vanished" },
      { id: "coral-colour", x: 68, y: 316, r: 52, label: "The tall coral changed colour" },
      { id: "chest-lid", x: 534, y: 388, r: 50, label: "The treasure chest lid moved" },
      { id: "anchor-ring", x: 348, y: 404, r: 44, label: "The anchor lost its ring" },
      { id: "starfish-colour", x: 104, y: 424, r: 40, label: "The starfish changed colour" },
      { id: "clam-pearl", x: 452, y: 434, r: 40, label: "The clam's pearl disappeared" },
    ],
  },
  {
    id: "cathedral",
    name: "2 · Kelp Cathedral",
    shortName: "Kelp Cathedral",
    seconds: 180,
    blurb: "Sunken arches, taller kelp, nine quieter changes.",
    differences: [
      { id: "arch-flag", x: 320, y: 82, r: 40, label: "The arch banner changed colour" },
      { id: "jelly-colour", x: 502, y: 116, r: 54, label: "The jellyfish changed colour" },
      { id: "ray-spots", x: 206, y: 152, r: 66, label: "The ray lost its spots" },
      { id: "column-gem", x: 96, y: 314, r: 40, label: "The column gem changed colour" },
      { id: "circle-fish", x: 258, y: 262, r: 44, label: "A fish joined the circle school" },
      { id: "lantern-light", x: 392, y: 306, r: 42, label: "The lantern fish light went out" },
      { id: "kelp-leaf", x: 578, y: 292, r: 46, label: "The golden kelp leaf is missing" },
      { id: "eel-eyes", x: 152, y: 394, r: 42, label: "The eel is wearing shades" },
      { id: "shell-spiral", x: 442, y: 432, r: 36, label: "The spiral shell changed colour" },
    ],
  },
  {
    id: "trench",
    name: "3 · Midnight Trench",
    shortName: "Midnight Trench",
    seconds: 210,
    blurb: "Bioluminescent dark, a tiny submarine, ten changes.",
    differences: [
      { id: "sub-portholes", x: 468, y: 104, r: 62, label: "A submarine porthole went dark" },
      { id: "ghost-fish", x: 296, y: 138, r: 42, label: "The ghost fish lost its glow eye" },
      { id: "angler-lure", x: 178, y: 158, r: 66, label: "The anglerfish lure changed colour" },
      { id: "wheel-colour", x: 556, y: 226, r: 48, label: "The ship's wheel changed colour" },
      { id: "vent-plume", x: 332, y: 292, r: 48, label: "The vent plume changed colour" },
      { id: "crystal-count", x: 538, y: 368, r: 50, label: "An extra crystal grew" },
      { id: "octopus-hat", x: 218, y: 398, r: 54, label: "The octopus lost its party hat" },
      { id: "mushroom-glow", x: 78, y: 424, r: 42, label: "The mushroom coral stopped glowing" },
      { id: "coin-pile", x: 382, y: 438, r: 44, label: "The coin pile shrank" },
      { id: "crab-claw", x: 482, y: 442, r: 38, label: "The crab raised the other claw" },
    ],
  },
];

function waterBackground(ctx, top, middle, bottom, rayAlpha) {
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, top);
  grad.addColorStop(0.55, middle);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  // god rays slanting down from the surface
  ctx.save();
  ctx.globalAlpha = rayAlpha;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 6; i += 1) {
    const x = 30 + i * 112;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 42, 0);
    ctx.lineTo(x + 128, SCENE_H * 0.78);
    ctx.lineTo(x + 58, SCENE_H * 0.78);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function sandyFloor(ctx, sand, shadow, topY = 398) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, topY, 0, SCENE_H);
  grad.addColorStop(0, sand);
  grad.addColorStop(1, shadow);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, topY + 18);
  ctx.bezierCurveTo(140, topY - 12, 260, topY + 26, 390, topY + 4);
  ctx.bezierCurveTo(500, topY - 14, 580, topY + 16, SCENE_W, topY);
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // ripple speckles, identical on both panels (seeded)
  const rand = seededRandom(4242);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  for (let i = 0; i < 70; i += 1) {
    const x = rand() * SCENE_W;
    const y = topY + 18 + rand() * (SCENE_H - topY - 24);
    ellipse(ctx, x, y, 3 + rand() * 7, 1.4, "rgba(255,255,255,0.22)");
  }
  ctx.restore();
}

function plankton(ctx, seed, count, color, time) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i += 1) {
    const x = (rand() * SCENE_W + Math.sin(time * 0.4 + i) * 4 + SCENE_W) % SCENE_W;
    const y = rand() * 380;
    circle(ctx, x, y, 1 + rand() * 2.2, color);
  }
}

function bubbleColumn(ctx, x, baseY, count, time, skipBiggest = false) {
  for (let i = 0; i < count; i += 1) {
    const rise = (time * 22 + i * 47) % 300;
    const y = baseY - rise;
    const r = 4 + ((i * 13) % 9);
    if (skipBiggest && i === 3) continue;
    drawBubble(ctx, x + Math.sin(time * 1.6 + i * 2.1) * 7, y, r, 0.8);
  }
}

function drawChest(ctx, x, y, open) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 34, 58, 10, "rgba(0,0,0,0.22)");
  roundedBar(ctx, -48, -6, 96, 42, 8, "#8a5a2b");
  roundedBar(ctx, -48, -6, 96, 12, 6, "#a06a33");
  ctx.fillStyle = "#6e4520";
  for (const bandX of [-34, 26]) ctx.fillRect(bandX, -6, 9, 42);
  if (open) {
    // lid thrown back, gold heaped inside
    ctx.save();
    ctx.translate(-48, -8);
    ctx.rotate(-0.92);
    roundedBar(ctx, 0, -26, 96, 28, 13, "#a06a33");
    ctx.fillStyle = "#6e4520";
    ctx.fillRect(14, -26, 9, 28);
    ctx.fillRect(74, -26, 9, 28);
    ctx.restore();
    for (let i = 0; i < 14; i += 1) {
      const gx = -38 + ((i * 29) % 76);
      const gy = -12 - ((i * 17) % 14);
      circle(ctx, gx, gy, 7, i % 3 ? "#ffd166" : "#fff3b0");
    }
    drawStar(ctx, 6, -30, 11, "#ffe89a");
  } else {
    roundedBar(ctx, -48, -34, 96, 30, 14, "#a06a33");
    ctx.fillStyle = "#6e4520";
    for (const bandX of [-34, 26]) ctx.fillRect(bandX, -34, 9, 30);
  }
  roundedBar(ctx, -9, -12, 18, 22, 4, "#ffd166");
  circle(ctx, 0, -3, 4, "#7a5210");
  ctx.restore();
}

function drawAnchor(ctx, x, y, withRing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.32);
  ctx.strokeStyle = "#546e7a";
  ctx.lineCap = "round";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 30);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.lineTo(24, -18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 6, 30, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
  // flukes
  ctx.fillStyle = "#546e7a";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 30, 12);
    ctx.lineTo(side * 44, 2);
    ctx.lineTo(side * 40, 24);
    ctx.closePath();
    ctx.fill();
  }
  if (withRing) {
    ctx.strokeStyle = "#90a4ae";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -46, 11, 0, Math.PI * 2);
    ctx.stroke();
  }
  // rope
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.quadraticCurveTo(26, -58, 52, -50);
  ctx.stroke();
  ctx.restore();
}

function drawClam(ctx, x, y, withPearl) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 18, 46, 8, "rgba(0,0,0,0.2)");
  // lower shell
  ctx.fillStyle = "#7b61ff";
  ctx.beginPath();
  ctx.ellipse(0, 4, 44, 22, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2.5;
  for (const a of [0.35, 0.75, 1.15, 1.55, 1.95, 2.35, 2.75]) {
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(Math.cos(a) * 42, 4 + Math.sin(a) * 20);
    ctx.stroke();
  }
  // upper shell, propped open
  ctx.save();
  ctx.translate(-40, 2);
  ctx.rotate(-0.62);
  ctx.fillStyle = "#9d8bff";
  ctx.beginPath();
  ctx.ellipse(40, 0, 44, 20, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ellipse(ctx, 0, 2, 34, 11, "#e6dcff");
  if (withPearl) {
    const grad = ctx.createRadialGradient(-5, -12, 2, 0, -6, 15);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(1, "#ffc7dd");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -6, 13, 0, Math.PI * 2);
    ctx.fill();
    drawStar(ctx, 16, -20, 7, "#ffffff");
  }
  ctx.restore();
}

function drawCrab(ctx, x, y, raisedSide, body = "#ff5964") {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 16, 40, 7, "rgba(0,0,0,0.2)");
  ctx.strokeStyle = shade(body, -28);
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg += 1) {
      ctx.beginPath();
      ctx.moveTo(side * 24, 6 + leg * 3);
      ctx.quadraticCurveTo(side * 44, 2 + leg * 6, side * 50, 16 + leg * 2);
      ctx.stroke();
    }
  }
  ellipse(ctx, 0, 0, 34, 21, body);
  ellipse(ctx, 0, -6, 26, 13, shade(body, 26));
  for (const side of [-1, 1]) {
    const raised = side === raisedSide;
    const clawY = raised ? -34 : -8;
    ctx.strokeStyle = shade(body, -18);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(side * 28, -4);
    ctx.quadraticCurveTo(side * 44, clawY + 12, side * 46, clawY);
    ctx.stroke();
    circle(ctx, side * 47, clawY - 4, 12, body);
    ctx.fillStyle = shade(body, 34);
    ctx.beginPath();
    ctx.moveTo(side * 47, clawY - 16);
    ctx.lineTo(side * 58, clawY - 22);
    ctx.lineTo(side * 54, clawY - 8);
    ctx.closePath();
    ctx.fill();
  }
  for (const side of [-1, 1]) {
    ctx.strokeStyle = shade(body, -30);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(side * 9, -16);
    ctx.lineTo(side * 11, -28);
    ctx.stroke();
    circle(ctx, side * 11, -31, 6, "#ffffff");
    circle(ctx, side * 11, -31, 3, "#17304a");
  }
  ctx.strokeStyle = "#7a1f2b";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 2, 10, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.restore();
}

function drawShallows(ctx, altered, time) {
  waterBackground(ctx, "#7fe7f2", "#1b9bc4", "#0b6e99", 0.13);
  // distant reef silhouettes
  ctx.fillStyle = "rgba(8,90,130,0.45)";
  for (const [x, w, h] of [[40, 190, 120], [300, 230, 92], [540, 180, 132]]) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, 420);
    ctx.quadraticCurveTo(x, 420 - h, x + w / 2, 420);
    ctx.closePath();
    ctx.fill();
  }
  plankton(ctx, 11, 46, "rgba(255,255,255,0.5)", time);
  sandyFloor(ctx, "#f6dca8", "#d9b878");

  drawRock(ctx, 120, 428, 150, 54, "#5b8a99");
  drawRock(ctx, 540, 438, 170, 62, "#4f7f92");
  drawSeaweed(ctx, 210, 452, 118, "#1f9d74", time * 1.4);
  drawSeaweed(ctx, 612, 458, 132, "#178a68", time * 1.2 + 2);
  drawAnemone(ctx, 262, 446, 34, "#ff8fab", "#ffe5ec", time * 2);
  drawAnemone(ctx, 596, 416, 26, "#c77dff", "#f3e8ff", time * 2 + 1);

  // the tall coral whose colour flips on the mirror reef
  if (altered.has("coral-colour")) drawCoralBranch(ctx, 68, 402, 150, "#ff4d8d", "#ffd6e7", -0.08);
  else drawCoralBranch(ctx, 68, 402, 150, "#00b8a9", "#b8fff4", -0.08);
  drawCoralBranch(ctx, 150, 440, 84, "#ff9e5e", "#ffe8c9", 0.14);
  drawCoralBranch(ctx, 472, 452, 66, "#ff6b8a", "#ffd6e0", -0.12);

  // school of fish, one of them recoloured on the mirror reef
  const school = [
    [112, 92, 21], [150, 72, 18], [196, 88, 20], [132, 140, 17],
    [214, 132, 16], [86, 128, 15], [238, 96, 14],
  ];
  school.forEach(([x, y, s], i) => {
    const isTarget = x === 196 && y === 88;
    if (isTarget && altered.has("school-fish")) drawFish(ctx, x - 28, y + 24, s + 4, "#9b5de5", "#5a189a", 1, time * 3 + i);
    else drawFish(ctx, x, y, s, i % 2 ? "#ffb703" : "#fb8500", "#e36414", 1, time * 3 + i);
  });
  drawFish(ctx, 330, 196, 17, "#4cc9f0", "#4361ee", -1, time * 2.6);
  drawFish(ctx, 96, 238, 15, "#f15bb5", "#9b5de5", 1, time * 3.2 + 2);
  drawFish(ctx, 572, 238, 19, "#fee440", "#f15bb5", -1, time * 2.8 + 1);

  // bubble column; the mirror reef loses its biggest bubble
  bubbleColumn(ctx, 306, 330, 8, time, false);
  if (!altered.has("big-bubble")) drawBubble(ctx, 306, 78, 21, 0.95);
  else drawBubble(ctx, 306, 78, 7, 0.5);

  drawTurtle(ctx, 452, 140, 62, "#2a9d8f", altered.has("turtle-pattern") ? "rings" : "stars", -1);
  drawJellyfish(ctx, 86, 196, 25, "#ffb3d9", "#ff6b8a", time * 1.8);

  // mid-water dressing so the hunt has somewhere to hide: a drifting
  // silhouette school, extra weed and shells scattered on the sand
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 9; i += 1) {
    const sx = 250 + (i % 5) * 34 + Math.sin(time * 0.7 + i) * 5;
    const sy = 250 + Math.floor(i / 5) * 30 + (i % 3) * 7;
    drawFish(ctx, sx, sy, 10, "#0b5e7e", "#0b5e7e", 1, time * 3 + i);
  }
  ctx.restore();
  drawSeaweed(ctx, 392, 458, 86, "#1f9d74", time * 1.5 + 4, 4);
  drawFish(ctx, 512, 318, 16, "#06d6a0", "#118ab2", -1, time * 2.7 + 2);
  drawFish(ctx, 168, 316, 14, "#ffd166", "#ef476f", 1, time * 3.1);
  drawCoralBranch(ctx, 316, 452, 58, "#c77dff", "#f3e8ff", 0.16);
  for (const [shellX, shellColor] of [[238, "#ffc7dd"], [420, "#caf0f8"], [560, "#ffe5b4"]]) {
    ellipse(ctx, shellX, 462, 13, 8, shellColor);
    ellipse(ctx, shellX - 3, 459, 7, 4, "rgba(255,255,255,0.75)");
  }

  drawChest(ctx, 534, 388, !altered.has("chest-lid"));
  drawAnchor(ctx, 348, 414, !altered.has("anchor-ring"));
  if (altered.has("starfish-colour")) drawStarfish(ctx, 104, 424, 34, "#c77dff", "#7b2cbf");
  else drawStarfish(ctx, 104, 424, 34, "#ff8500", "#ffb703");
  drawStarfish(ctx, 286, 456, 20, "#ff6b8a", "#ffc2d1");
  drawClam(ctx, 452, 436, !altered.has("clam-pearl"));
  drawCrab(ctx, 196, 448, 1);
}

function drawColumn(ctx, x, baseY, height, gemColor) {
  ctx.save();
  ctx.translate(x, baseY);
  roundedBar(ctx, -34, -height, 68, height, 7, "#8d99ae");
  roundedBar(ctx, -42, -height - 16, 84, 20, 6, "#a8b6c4");
  roundedBar(ctx, -42, -14, 84, 16, 6, "#77879c");
  ctx.strokeStyle = "rgba(60,80,100,0.5)";
  ctx.lineWidth = 3;
  for (const gx of [-18, 0, 18]) {
    ctx.beginPath();
    ctx.moveTo(gx, -height + 12);
    ctx.lineTo(gx, -26);
    ctx.stroke();
  }
  // cracks + vines
  ctx.strokeStyle = "rgba(40,60,80,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, -height * 0.72);
  ctx.lineTo(-8, -height * 0.55);
  ctx.lineTo(-20, -height * 0.38);
  ctx.stroke();
  if (gemColor) {
    ctx.save();
    ctx.translate(0, -height * 0.58);
    ctx.rotate(Math.PI / 4);
    roundedBar(ctx, -15, -15, 30, 30, 5, gemColor);
    roundedBar(ctx, -8, -8, 16, 16, 3, "rgba(255,255,255,0.55)");
    ctx.restore();
  }
  ctx.restore();
}

function drawRay(ctx, x, y, size, spotted, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.5) * 5);
  const flap = Math.sin(time * 2.4) * 0.1;
  ctx.fillStyle = "#5e60ce";
  ctx.beginPath();
  ctx.moveTo(-size, 8);
  ctx.quadraticCurveTo(-size * 0.45, -size * (0.52 + flap), 0, -size * 0.34);
  ctx.quadraticCurveTo(size * 0.5, -size * (0.52 - flap), size, 10);
  ctx.quadraticCurveTo(size * 0.45, size * 0.4, 0, size * 0.34);
  ctx.quadraticCurveTo(-size * 0.5, size * 0.38, -size, 8);
  ctx.fill();
  ellipse(ctx, 0, -4, size * 0.42, size * 0.26, "#7b7fe0");
  if (spotted) {
    for (const [sx, sy, sr] of [[-0.55, -0.08, 0.09], [-0.28, 0.08, 0.07], [0.05, -0.14, 0.08], [0.36, 0.02, 0.1], [0.62, -0.05, 0.07], [-0.05, 0.12, 0.06]]) {
      circle(ctx, sx * size, sy * size, sr * size, "#e0e7ff");
    }
  }
  circle(ctx, -size * 0.16, -size * 0.14, 4.5, "#ffffff");
  circle(ctx, size * 0.16, -size * 0.14, 4.5, "#ffffff");
  circle(ctx, -size * 0.16, -size * 0.14, 2.4, "#1b1b4b");
  circle(ctx, size * 0.16, -size * 0.14, 2.4, "#1b1b4b");
  ctx.strokeStyle = "#3a3ca8";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, size * 0.3);
  ctx.quadraticCurveTo(-size * 0.5, size * 0.62, -size * 1.15, size * 0.55 + Math.sin(time * 3) * 6);
  ctx.stroke();
  ctx.restore();
}

function drawCathedral(ctx, altered, time) {
  waterBackground(ctx, "#3ec6c6", "#147d9e", "#0a4d73", 0.09);
  // cathedral arch silhouettes behind everything
  ctx.save();
  ctx.strokeStyle = "rgba(10,70,105,0.55)";
  ctx.lineWidth = 26;
  for (const cx of [150, 320, 490]) {
    ctx.beginPath();
    ctx.arc(cx, 300, 118, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  plankton(ctx, 23, 60, "rgba(210,255,240,0.55)", time);
  sandyFloor(ctx, "#e8d3a2", "#b99c66", 406);

  // banner strung across the middle arch
  ctx.save();
  ctx.strokeStyle = "#e8dcc0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(238, 58);
  ctx.quadraticCurveTo(320, 84, 402, 58);
  ctx.stroke();
  const bannerColors = altered.has("arch-flag")
    ? ["#4cc9f0", "#4361ee", "#7209b7", "#4361ee", "#4cc9f0"]
    : ["#ff6b8a", "#ffd166", "#3ef2c5", "#ffd166", "#ff6b8a"];
  bannerColors.forEach((color, i) => {
    const bx = 256 + i * 32;
    const by = 66 + Math.sin((i / 4) * Math.PI) * 9;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 26, by);
    ctx.lineTo(bx + 13, by + 34);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();

  drawColumn(ctx, 96, 428, 196, altered.has("column-gem") ? "#ff4d6d" : "#2ee6a8");
  drawColumn(ctx, 548, 434, 150, null);
  drawRock(ctx, 300, 452, 210, 52, "#4a6b7c");
  drawRock(ctx, 130, 458, 150, 44, "#54798c");

  // towering kelp on both edges; one golden leaf is a difference
  drawSeaweed(ctx, 34, 470, 300, "#0f766e", time * 1.1, 6);
  drawSeaweed(ctx, 606, 470, 330, "#0d6e63", time + 1.5, 6);
  if (!altered.has("kelp-leaf")) {
    // one golden leaf on a stem, sprouting from the right-hand kelp
    ctx.save();
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(606, 318);
    ctx.quadraticCurveTo(592, 304, 578, 294);
    ctx.stroke();
    ctx.translate(566, 288);
    ctx.rotate(-0.55);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.quadraticCurveTo(-8, -17, 30, 0);
    ctx.quadraticCurveTo(-8, 15, -30, 0);
    ctx.fill();
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(28, 0);
    ctx.stroke();
    ctx.restore();
  }
  drawSeaweed(ctx, 470, 462, 150, "#14957c", time * 1.3 + 3);
  drawAnemone(ctx, 356, 450, 30, "#4cc9f0", "#caf0f8", time * 2);
  drawCoralBranch(ctx, 210, 452, 76, "#f15bb5", "#ffd6f2", 0.1);

  drawRay(ctx, 206, 152, 92, !altered.has("ray-spots"), time);
  if (altered.has("jelly-colour")) drawJellyfish(ctx, 502, 116, 42, "#4cc9f0", "#4361ee", time * 1.7);
  else drawJellyfish(ctx, 502, 116, 42, "#ff9ecb", "#c9184a", time * 1.7);
  drawJellyfish(ctx, 404, 84, 24, "#b8f1ff", "#48cae4", time * 2 + 2);

  // circle school; the mirror reef sneaks in one extra fish
  const ringCount = altered.has("circle-fish") ? 8 : 7;
  for (let i = 0; i < ringCount; i += 1) {
    const angle = (i / ringCount) * Math.PI * 2 + time * 0.12;
    const fx = 258 + Math.cos(angle) * 42;
    const fy = 262 + Math.sin(angle) * 34;
    drawFish(ctx, fx, fy, 13, "#ffd166", "#fb8500", Math.cos(angle) > 0 ? -1 : 1, time * 3 + i);
  }

  // lantern fish with a glowing lure
  ctx.save();
  ctx.translate(392, 316);
  drawFish(ctx, 0, 0, 30, "#4361ee", "#7209b7", -1, time * 2.4);
  ctx.strokeStyle = "#2b2d6e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.quadraticCurveTo(-34, -38, -14, -44);
  ctx.stroke();
  if (!altered.has("lantern-light")) {
    const glow = ctx.createRadialGradient(-12, -46, 2, -12, -46, 30);
    glow.addColorStop(0, "rgba(255,240,170,0.95)");
    glow.addColorStop(1, "rgba(255,240,170,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-12, -46, 30, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, -12, -46, 8, "#fff3b0");
  } else {
    circle(ctx, -12, -46, 7, "#5a5a72");
  }
  ctx.restore();

  // eel peeking from its rock; mirror eel wears shades
  ctx.save();
  ctx.translate(152, 404);
  ctx.strokeStyle = "#2ec4b6";
  ctx.lineWidth = 21;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, 34);
  ctx.quadraticCurveTo(4, -8, 26, -22);
  ctx.stroke();
  ellipse(ctx, 32, -24, 21, 15, "#2ec4b6", -0.35);
  ellipse(ctx, 38, -18, 12, 8, "#b8fff4", -0.35);
  if (altered.has("eel-eyes")) {
    roundedBar(ctx, 14, -38, 38, 13, 6, "#14213d");
    circle(ctx, 24, -31, 3, "rgba(255,255,255,0.7)");
    circle(ctx, 42, -31, 3, "rgba(255,255,255,0.7)");
  } else {
    circle(ctx, 26, -32, 5, "#ffffff");
    circle(ctx, 42, -30, 5, "#ffffff");
    circle(ctx, 27, -32, 2.6, "#102a43");
    circle(ctx, 43, -30, 2.6, "#102a43");
  }
  ctx.strokeStyle = "#0b6e63";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(44, -16, 7, 0.3, 1.9);
  ctx.stroke();
  ctx.restore();

  // spiral shell
  ctx.save();
  ctx.translate(442, 432);
  const shellMain = altered.has("shell-spiral") ? "#4cc9f0" : "#ff9e5e";
  const shellDark = altered.has("shell-spiral") ? "#4361ee" : "#e36414";
  for (let ring = 4; ring >= 0; ring -= 1) {
    circle(ctx, ring * 6 - 12, ring * 2 - 4, 9 + ring * 6, ring % 2 ? shellMain : shellDark);
  }
  circle(ctx, -14, -6, 7, "#fff7e6");
  ctx.restore();

  drawStarfish(ctx, 520, 452, 22, "#ffd166", "#fb8500");
  bubbleColumn(ctx, 452, 420, 6, time, false);
}

function drawSubmarine(ctx, x, y, darkPorthole, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.3) * 4);
  // headlamp beam
  const beam = ctx.createLinearGradient(86, 6, 190, 44);
  beam.addColorStop(0, "rgba(255,243,176,0.5)");
  beam.addColorStop(1, "rgba(255,243,176,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(84, -2);
  ctx.lineTo(196, 26);
  ctx.lineTo(196, 74);
  ctx.lineTo(84, 16);
  ctx.closePath();
  ctx.fill();
  // hull
  const hull = ctx.createLinearGradient(0, -34, 0, 36);
  hull.addColorStop(0, "#ffe066");
  hull.addColorStop(0.6, "#ffb703");
  hull.addColorStop(1, "#e07b00");
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.ellipse(0, 0, 88, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  roundedBar(ctx, -26, -52, 52, 24, 10, "#ffb703");
  ctx.strokeStyle = "#9a6200";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(0, -70);
  ctx.lineTo(20, -70);
  ctx.stroke();
  circle(ctx, 24, -70, 5, "#ff5964");
  // tail + propeller
  ctx.fillStyle = "#e07b00";
  ctx.beginPath();
  ctx.moveTo(-82, 0);
  ctx.lineTo(-112, -26);
  ctx.lineTo(-108, 4);
  ctx.lineTo(-112, 28);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(-116, 0);
  ctx.rotate(time * 9);
  ellipse(ctx, 0, -17, 6, 18, "#caf0f8");
  ellipse(ctx, 0, 17, 6, 18, "#caf0f8");
  ctx.restore();
  // portholes; one goes dark on the mirror reef
  [-44, -6, 32].forEach((px, i) => {
    circle(ctx, px, -2, 14, "#8a5a00");
    const lit = !(darkPorthole && i === 1);
    circle(ctx, px, -2, 11, lit ? "#caf0f8" : "#22344a");
    if (lit) circle(ctx, px - 3, -6, 3.4, "#ffffff");
  });
  circle(ctx, 84, 6, 8, "#fff3b0");
  ctx.fillStyle = "#9a6200";
  ctx.font = "bold 13px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PRISM-1", 2, 27);
  ctx.restore();
}

function drawAngler(ctx, x, y, lureColor, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.6) * 4);
  // tail + body
  ctx.fillStyle = "#3a506b";
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(-92, -30);
  ctx.lineTo(-84, 0);
  ctx.lineTo(-92, 32);
  ctx.closePath();
  ctx.fill();
  const grad = ctx.createRadialGradient(-8, -18, 8, 0, 0, 72);
  grad.addColorStop(0, "#5c7c99");
  grad.addColorStop(1, "#24344d");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  // spots + fin
  for (const [sx, sy] of [[-34, -16], [-16, 14], [8, -26], [-40, 12]]) {
    circle(ctx, sx, sy, 5, "rgba(140,220,255,0.5)");
  }
  ctx.fillStyle = "#3a506b";
  ctx.beginPath();
  ctx.moveTo(-6, 26);
  ctx.quadraticCurveTo(16, 52, 36, 34);
  ctx.quadraticCurveTo(14, 22, -6, 26);
  ctx.fill();
  // toothy grin
  ctx.fillStyle = "#12233a";
  ctx.beginPath();
  ctx.ellipse(38, 12, 26, 17, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 6; i += 1) {
    const tx = 18 + i * 8;
    ctx.beginPath();
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx + 4, 13);
    ctx.lineTo(tx + 8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx + 2, 26);
    ctx.lineTo(tx + 6, 15);
    ctx.lineTo(tx + 10, 26);
    ctx.closePath();
    ctx.fill();
  }
  circle(ctx, 26, -20, 8, "#ffffff");
  circle(ctx, 28, -20, 4.2, "#12233a");
  // lure stalk + glowing bulb (the difference)
  ctx.strokeStyle = "#24344d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(6, -42);
  ctx.quadraticCurveTo(30, -78, 58, -66);
  ctx.stroke();
  const glow = ctx.createRadialGradient(60, -64, 2, 60, -64, 34);
  glow.addColorStop(0, lureColor);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(60, -64, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  circle(ctx, 60, -64, 10, lureColor);
  circle(ctx, 57, -68, 3.4, "#ffffff");
  ctx.restore();
}

function drawOctopus(ctx, x, y, withHat, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#b565d8";
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i += 1) {
    const baseX = -38 + i * 15;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(baseX, 18);
    ctx.quadraticCurveTo(baseX + Math.sin(time * 2.4 + i * 1.4) * 9, 42, baseX + (i - 2.5) * 7, 52);
    ctx.stroke();
    circle(ctx, baseX + (i - 2.5) * 7, 52, 5, "#e0aaff");
  }
  const grad = ctx.createRadialGradient(-14, -34, 8, 0, -8, 62);
  grad.addColorStop(0, "#e0aaff");
  grad.addColorStop(1, "#7b2cbf");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, -8, 46, 42, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(44, 26, 0, 28);
  ctx.quadraticCurveTo(-44, 26, -46, -8);
  ctx.fill();
  for (const [sx, sy] of [[-26, -30], [18, -38], [30, -14]]) circle(ctx, sx, sy, 5, "rgba(255,255,255,0.4)");
  circle(ctx, -15, -6, 8, "#ffffff");
  circle(ctx, 15, -6, 8, "#ffffff");
  circle(ctx, -14, -5, 4.2, "#2b1055");
  circle(ctx, 16, -5, 4.2, "#2b1055");
  ellipse(ctx, -28, 8, 8, 5, "rgba(255,140,180,0.75)");
  ellipse(ctx, 28, 8, 8, 5, "rgba(255,140,180,0.75)");
  ctx.strokeStyle = "#3c096c";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 8, 9, 0.25, Math.PI - 0.25);
  ctx.stroke();
  if (withHat) {
    ctx.save();
    ctx.translate(8, -48);
    ctx.rotate(0.24);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(-16, 6);
    ctx.lineTo(0, -34);
    ctx.lineTo(16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff6b8a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(10, -8);
    ctx.stroke();
    circle(ctx, 0, -36, 7, "#ff6b8a");
    ctx.restore();
  }
  ctx.restore();
}

function drawCrystalCluster(ctx, x, y, extra) {
  ctx.save();
  ctx.translate(x, y);
  const crystal = (cx, h, w, color, lean) => {
    ctx.save();
    ctx.translate(cx, 0);
    ctx.rotate(lean);
    const grad = ctx.createLinearGradient(0, -h, 0, 0);
    grad.addColorStop(0, "#e0fbff");
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, shade(color, -50));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.lineTo(-w * 0.55, -h * 0.72);
    ctx.lineTo(0, -h);
    ctx.lineTo(w * 0.55, -h * 0.72);
    ctx.lineTo(w, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.restore();
  };
  crystal(-30, 62, 15, "#4cc9f0", -0.16);
  crystal(2, 92, 19, "#7209b7", 0.04);
  crystal(32, 54, 13, "#3ef2c5", 0.2);
  if (extra) crystal(56, 48, 12, "#ff6b8a", 0.34);
  ellipse(ctx, 0, 4, 58, 9, "rgba(0,0,0,0.3)");
  ctx.restore();
}

function drawTrench(ctx, altered, time) {
  waterBackground(ctx, "#123a6e", "#0a2450", "#04122e", 0.03);
  plankton(ctx, 37, 110, "rgba(140,240,255,0.75)", time);
  // trench walls
  ctx.fillStyle = "#0d2247";
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(86, 0); ctx.lineTo(52, 300); ctx.lineTo(0, 480);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(SCENE_W, 0); ctx.lineTo(562, 0); ctx.lineTo(596, 320); ctx.lineTo(SCENE_W, 480);
  ctx.closePath(); ctx.fill();
  sandyFloor(ctx, "#33507e", "#1b2f52", 414);

  drawRock(ctx, 120, 466, 190, 58, "#27436e");
  drawRock(ctx, 520, 470, 210, 64, "#223c64");
  drawSeaweed(ctx, 44, 478, 150, "#14665a", time * 1.2);
  drawSeaweed(ctx, 612, 478, 170, "#12584f", time + 2);

  drawSubmarine(ctx, 452, 104, altered.has("sub-portholes"), time);

  // translucent ghost fish
  ctx.save();
  ctx.globalAlpha = 0.88;
  drawFish(ctx, 296, 138, 30, "#b8f1ff", "#48cae4", 1, time * 2.2);
  ctx.restore();
  if (!altered.has("ghost-fish")) {
    circle(ctx, 314, 134, 6, "#fff3b0");
    drawStar(ctx, 330, 118, 8, "#fff3b0");
  }

  drawAngler(ctx, 146, 196, altered.has("angler-lure") ? "#ff6b8a" : "#ffe066", time);

  // ship's wheel half-buried in the wall shadow
  ctx.save();
  ctx.translate(556, 226);
  ctx.rotate(0.4);
  const wheelColor = altered.has("wheel-colour") ? "#3ef2c5" : "#b07d4f";
  ctx.strokeStyle = wheelColor;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 8, Math.sin(angle) * 8);
    ctx.lineTo(Math.cos(angle) * 46, Math.sin(angle) * 46);
    ctx.stroke();
    circle(ctx, Math.cos(angle) * 48, Math.sin(angle) * 48, 5, wheelColor);
  }
  circle(ctx, 0, 0, 11, shade(wheelColor, -30));
  ctx.restore();

  // hydrothermal vent with a coloured plume
  ctx.save();
  ctx.translate(332, 404);
  const plume = altered.has("vent-plume") ? "rgba(255,107,138,0.5)" : "rgba(140,240,255,0.45)";
  for (let i = 0; i < 7; i += 1) {
    const py = -34 - i * 17 - ((time * 26 + i * 19) % 17);
    ellipse(ctx, Math.sin(time * 2 + i * 1.7) * 8, py, 13 + i * 3.4, 10 + i * 2.4, plume);
  }
  ctx.fillStyle = "#3d348b";
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-13, -52);
  ctx.lineTo(10, -58);
  ctx.lineTo(32, 0);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, -2, -56, 13, 5, altered.has("vent-plume") ? "#ff6b8a" : "#8cefff");
  ctx.restore();

  drawCrystalCluster(ctx, 538, 414, altered.has("crystal-count"));
  drawOctopus(ctx, 218, 398, !altered.has("octopus-hat"), time);

  // mushroom coral, glowing or dull
  ctx.save();
  ctx.translate(78, 438);
  const glowing = !altered.has("mushroom-glow");
  if (glowing) {
    const glow = ctx.createRadialGradient(0, -22, 4, 0, -22, 52);
    glow.addColorStop(0, "rgba(62,242,197,0.55)");
    glow.addColorStop(1, "rgba(62,242,197,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -22, 52, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [mx, ms] of [[-24, 0.8], [2, 1.15], [26, 0.7]]) {
    roundedBar(ctx, mx - 5 * ms, -20 * ms, 10 * ms, 22 * ms, 4, "#d8f3dc");
    ctx.fillStyle = glowing ? "#3ef2c5" : "#5a7a72";
    ctx.beginPath();
    ctx.ellipse(mx, -20 * ms, 19 * ms, 12 * ms, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    circle(ctx, mx - 6 * ms, -27 * ms, 3 * ms, "rgba(255,255,255,0.85)");
    circle(ctx, mx + 7 * ms, -24 * ms, 2.4 * ms, "rgba(255,255,255,0.85)");
  }
  ctx.restore();

  // coin pile that shrinks on the mirror reef
  ctx.save();
  ctx.translate(382, 452);
  const coinRows = altered.has("coin-pile") ? 2 : 4;
  for (let row = 0; row < coinRows; row += 1) {
    const count = 5 - row;
    for (let i = 0; i < count; i += 1) {
      const cx = (i - (count - 1) / 2) * 17;
      ellipse(ctx, cx, -row * 9, 11, 6, row % 2 ? "#ffd166" : "#f4b942");
      ellipse(ctx, cx, -row * 9 - 2, 8, 4, "#ffe89a");
    }
  }
  if (!altered.has("coin-pile")) drawStar(ctx, 26, -34, 9, "#fff3b0");
  ctx.restore();

  drawCrab(ctx, 482, 448, altered.has("crab-claw") ? -1 : 1, "#ff8c42");
  drawJellyfish(ctx, 84, 96, 27, "#8cefff", "#4361ee", time * 1.9);
  bubbleColumn(ctx, 250, 380, 5, time, false);
}

const PAINTERS = [drawShallows, drawCathedral, drawTrench];

export function drawScene(ctx, levelIndex, altered, time) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  PAINTERS[levelIndex](ctx, altered, time);
  // soft vignette so panels read as photographs of one reef
  const vignette = ctx.createRadialGradient(320, 220, 240, 320, 240, 470);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(2,16,34,0.28)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}
