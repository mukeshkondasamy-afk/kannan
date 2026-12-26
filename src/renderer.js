import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants.js";

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function drawStars(context) {
  let seed = 71621;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 145; i += 1) {
    const x = 70 + random() * 1300;
    const y = 55 + random() * 420;
    const radius = random() * 1.35 + 0.25;
    context.globalAlpha = random() * 0.58 + 0.12;
    context.fillStyle = i % 9 === 0 ? "#d9c99e" : "#c8d7e7";
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawDome(context) {
  const sky = context.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, "#111a2b");
  sky.addColorStop(0.5, "#27364a");
  sky.addColorStop(1, "#526174");
  context.fillStyle = sky;
  context.fillRect(0, 0, CANVAS_WIDTH, 585);

  const glow = context.createRadialGradient(715, 417, 10, 715, 417, 430);
  glow.addColorStop(0, "rgba(224, 194, 139, .25)");
  glow.addColorStop(0.48, "rgba(117, 136, 155, .11)");
  glow.addColorStop(1, "rgba(30, 43, 61, 0)");
  context.fillStyle = glow;
  context.fillRect(150, 100, 1140, 460);

  drawStars(context);

  context.save();
  context.beginPath();
  context.ellipse(720, -87, 690, 548, 0, 0, Math.PI * 2);
  context.clip();
  context.strokeStyle = "rgba(205, 214, 218, .13)";
  context.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    context.beginPath();
    context.ellipse(720, -87, 204 + i * 58, 158 + i * 43, 0, 0, Math.PI * 2);
    context.stroke();
  }
  for (let x = 180; x <= 1260; x += 135) {
    context.beginPath();
    context.moveTo(720, -87);
    context.quadraticCurveTo(x, 245, x, 450);
    context.stroke();
  }
  context.restore();

  const horizon = context.createLinearGradient(0, 420, 0, 620);
  horizon.addColorStop(0, "rgba(214, 197, 164, 0)");
  horizon.addColorStop(1, "rgba(212, 193, 157, .24)");
  context.fillStyle = horizon;
  context.fillRect(0, 390, CANVAS_WIDTH, 220);

  context.fillStyle = "#182331";
  context.beginPath();
  context.moveTo(0, 546);
  context.lineTo(120, 487);
  context.lineTo(233, 527);
  context.lineTo(364, 469);
  context.lineTo(487, 521);
  context.lineTo(620, 480);
  context.lineTo(775, 527);
  context.lineTo(925, 463);
  context.lineTo(1070, 519);
  context.lineTo(1210, 474);
  context.lineTo(1440, 530);
  context.lineTo(1440, 610);
  context.lineTo(0, 610);
  context.closePath();
  context.fill();
  context.fillStyle = "rgba(12, 20, 31, .62)";
  context.fillRect(0, 554, CANVAS_WIDTH, 70);
}

function drawShaft(context, x, side) {
  context.save();
  context.translate(x, 0);
  context.scale(side, 1);
  const wall = context.createLinearGradient(0, 0, 330, 0);
  wall.addColorStop(0, "#090f19");
  wall.addColorStop(0.68, "#1a2735");
  wall.addColorStop(1, "#3d4953");
  context.fillStyle = wall;
  context.beginPath();
  context.moveTo(0, 178);
  context.lineTo(272, 245);
  context.lineTo(325, 713);
  context.lineTo(0, 835);
  context.closePath();
  context.fill();

  context.fillStyle = "#101923";
  context.beginPath();
  context.moveTo(87, 325);
  context.lineTo(242, 365);
  context.lineTo(265, 601);
  context.lineTo(90, 660);
  context.closePath();
  context.fill();
  const shaftLight = context.createLinearGradient(105, 360, 248, 575);
  shaftLight.addColorStop(0, "rgba(13, 26, 38, .3)");
  shaftLight.addColorStop(0.48, "rgba(181, 154, 105, .13)");
  shaftLight.addColorStop(1, "rgba(211, 183, 127, .42)");
  context.fillStyle = shaftLight;
  context.fill();

  context.strokeStyle = "rgba(203, 184, 145, .54)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(104, 344);
  context.lineTo(260, 385);
  context.moveTo(90, 652);
  context.lineTo(264, 593);
  context.stroke();

  context.strokeStyle = "rgba(192, 203, 208, .15)";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(57, 282);
  context.lineTo(103, 730);
  context.moveTo(287, 312);
  context.lineTo(314, 707);
  context.stroke();
  for (let i = 0; i < 8; i += 1) {
    const y = 382 + i * 31;
    context.fillStyle = i % 2 ? "rgba(197, 182, 149, .65)" : "rgba(126, 145, 153, .52)";
    context.fillRect(140 + i * 4, y, 55, 2);
  }
  context.fillStyle = "rgba(225, 194, 132, .65)";
  context.beginPath();
  context.arc(203, 557, 4, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawWalkway(context) {
  const deck = context.createLinearGradient(0, 527, 0, 900);
  deck.addColorStop(0, "#47505a");
  deck.addColorStop(0.08, "#333d48");
  deck.addColorStop(1, "#171f29");
  context.fillStyle = deck;
  context.beginPath();
  context.moveTo(572, 521);
  context.lineTo(868, 521);
  context.lineTo(1293, 900);
  context.lineTo(145, 900);
  context.closePath();
  context.fill();

  context.fillStyle = "rgba(11, 17, 26, .55)";
  context.beginPath();
  context.moveTo(679, 535);
  context.lineTo(761, 535);
  context.lineTo(924, 900);
  context.lineTo(516, 900);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(217, 193, 143, .66)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(580, 532);
  context.lineTo(165, 900);
  context.moveTo(860, 532);
  context.lineTo(1275, 900);
  context.stroke();

  context.strokeStyle = "rgba(200, 209, 211, .13)";
  context.lineWidth = 1;
  for (let i = 0; i < 8; i += 1) {
    const progress = (i + 1) / 9;
    const y = 535 + progress * progress * 350;
    const halfWidth = 140 + progress * 425;
    context.beginPath();
    context.moveTo(720 - halfWidth, y);
    context.lineTo(720 + halfWidth, y);
    context.stroke();
  }

  for (const x of [608, 832]) {
    context.fillStyle = "#c7a86f";
    context.shadowColor = "rgba(222, 188, 120, .72)";
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(x, 535, 4, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  }

  const instrument = context.createLinearGradient(620, 0, 820, 0);
  instrument.addColorStop(0, "#252f3a");
  instrument.addColorStop(0.5, "#81837e");
  instrument.addColorStop(1, "#29323c");
  context.fillStyle = instrument;
  roundedRect(context, 661, 475, 118, 82, 9);
  context.fill();
  context.strokeStyle = "rgba(232, 210, 165, .7)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(720, 493, 33, Math.PI, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#111a24";
  context.beginPath();
  context.arc(720, 493, 23, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(226, 200, 150, .62)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(720, 490);
  context.lineTo(733, 478);
  context.stroke();
  context.fillStyle = "#d1b276";
  context.beginPath();
  context.arc(720, 490, 3, 0, Math.PI * 2);
  context.fill();
}

function drawBalcony(context) {
  const sideShade = context.createLinearGradient(0, 0, 340, 0);
  sideShade.addColorStop(0, "#111a24");
  sideShade.addColorStop(1, "rgba(22, 32, 43, .2)");
  context.fillStyle = sideShade;
  context.beginPath();
  context.moveTo(0, 574);
  context.lineTo(503, 521);
  context.lineTo(641, 590);
  context.lineTo(0, 744);
  context.closePath();
  context.fill();
  context.save();
  context.translate(CANVAS_WIDTH, 0);
  context.scale(-1, 1);
  context.fillStyle = sideShade;
  context.beginPath();
  context.moveTo(0, 574);
  context.lineTo(503, 521);
  context.lineTo(641, 590);
  context.lineTo(0, 744);
  context.closePath();
  context.fill();
  context.restore();

  drawShaft(context, 0, 1);
  drawShaft(context, CANVAS_WIDTH, -1);

  context.fillStyle = "#222e3a";
  context.beginPath();
  context.moveTo(0, 691);
  context.lineTo(561, 550);
  context.lineTo(610, 581);
  context.lineTo(0, 790);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(CANVAS_WIDTH, 691);
  context.lineTo(879, 550);
  context.lineTo(830, 581);
  context.lineTo(CANVAS_WIDTH, 790);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(216, 193, 150, .72)";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(0, 694);
  context.lineTo(557, 547);
  context.moveTo(CANVAS_WIDTH, 694);
  context.lineTo(883, 547);
  context.stroke();

  context.strokeStyle = "rgba(189, 201, 204, .5)";
  context.lineWidth = 2;
  for (const side of [0, CANVAS_WIDTH]) {
    const direction = side === 0 ? 1 : -1;
    for (let i = 0; i < 7; i += 1) {
      const t = i / 6;
      const x = side + direction * (22 + t * 485);
      const y = 685 - t * 131;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y + 71 - t * 34);
      context.stroke();
    }
  }
}

function drawReticle(context, state) {
  const x = state.reticle.x * CANVAS_WIDTH;
  const y = state.reticle.y * CANVAS_HEIGHT;
  const pulse = state.scanPulse > 0 ? (0.75 - state.scanPulse) / 0.75 : 0;
  const radius = 15 + pulse * 90;

  context.save();
  context.strokeStyle = state.scanPulse > 0 ? "rgba(237, 214, 165, .78)" : "rgba(229, 220, 193, .9)";
  context.lineWidth = 1;
  context.setLineDash(state.scanPulse > 0 ? [] : [4, 5]);
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  context.beginPath();
  context.moveTo(x - 24, y);
  context.lineTo(x - 7, y);
  context.moveTo(x + 7, y);
  context.lineTo(x + 24, y);
  context.moveTo(x, y - 24);
  context.lineTo(x, y - 7);
  context.moveTo(x, y + 7);
  context.lineTo(x, y + 24);
  context.stroke();
  context.fillStyle = "#e5d7b1";
  context.beginPath();
  context.arc(x, y, 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export function createRenderer(canvas) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Unable to initialize the 2D canvas renderer.");

  let pixelRatio = 1;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
    scale = Math.min(canvas.width / CANVAS_WIDTH, canvas.height / CANVAS_HEIGHT);
    offsetX = (canvas.width - CANVAS_WIDTH * scale) / 2;
    offsetY = (canvas.height - CANVAS_HEIGHT * scale) / 2;
  }

  function render(state) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = "#0b111c";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(scale, 0, 0, scale, offsetX, offsetY);

    drawDome(context);
    drawWalkway(context);
    drawBalcony(context);
    drawReticle(context, state);

    context.setTransform(1, 0, 0, 1, 0, 0);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  return {
    render,
    destroy() {
      resizeObserver.disconnect();
    },
  };
}
