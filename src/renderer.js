import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants.js";
import { ALIGNMENT_PAIRS, SCENE_OBJECTS } from "./sceneObjects.js";
import { drawSolarShadows, getInstrumentIllumination, getSolarShadow } from "./lighting.js";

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

function drawSolarSource(context, state) {
  const { progress } = getSolarShadow(state);
  const x = 170 + progress * 1100;
  const y = 394;
  const corona = context.createRadialGradient(x, y, 4, x, y, 125);
  corona.addColorStop(0, "rgba(235, 206, 151, .35)");
  corona.addColorStop(0.28, "rgba(214, 185, 139, .14)");
  corona.addColorStop(1, "rgba(195, 176, 147, 0)");
  context.fillStyle = corona;
  context.fillRect(x - 125, y - 125, 250, 250);

  context.strokeStyle = "rgba(226, 200, 150, .35)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y, 33, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "rgba(226, 210, 178, .78)";
  context.beginPath();
  context.arc(x, y, 25, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#182331";
  context.beginPath();
  context.arc(x + 13, y - 4, 22, 0, Math.PI * 2);
  context.fill();
}

function drawDome(context, state) {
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
  drawSolarSource(context, state);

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

function drawBackgroundStructures(context) {
  const building = (x, scale, mirrored) => {
    context.save();
    context.translate(x, 0);
    context.scale(mirrored ? -scale : scale, scale);
    context.fillStyle = "#101923";
    context.fillRect(-75, 499, 150, 54);
    context.fillStyle = "#202d39";
    context.fillRect(-68, 505, 136, 43);
    context.fillStyle = "#111a25";
    context.beginPath();
    context.ellipse(0, 505, 48, 28, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(192, 204, 204, .24)";
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(0, 505, 48, 28, 0, Math.PI, Math.PI * 2);
    context.stroke();
    context.fillStyle = "rgba(211, 183, 127, .8)";
    for (const windowX of [-49, -19, 19, 49]) {
      context.fillRect(windowX, 524, 8, 3);
    }

    context.strokeStyle = "#45515b";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(81, 546);
    context.lineTo(99, 514);
    context.lineTo(132, 498);
    context.moveTo(99, 514);
    context.lineTo(112, 548);
    context.moveTo(88, 532);
    context.lineTo(130, 501);
    context.stroke();
    context.strokeStyle = "rgba(220, 199, 157, .76)";
    context.lineWidth = 9;
    context.beginPath();
    context.moveTo(110, 510);
    context.lineTo(153, 480);
    context.stroke();
    context.strokeStyle = "#101923";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(108, 509);
    context.lineTo(155, 476);
    context.stroke();
    context.restore();
  };

  building(210, 0.75, false);
  building(1230, 0.75, true);

  const haze = context.createLinearGradient(0, 475, 0, 590);
  haze.addColorStop(0, "rgba(157, 170, 179, 0)");
  haze.addColorStop(0.55, "rgba(157, 170, 179, .08)");
  haze.addColorStop(1, "rgba(15, 23, 33, .3)");
  context.fillStyle = haze;
  context.fillRect(0, 465, CANVAS_WIDTH, 125);
}

function drawShaftDial(context, x, y, value, reference, active, illumination) {
  const angleFor = (degrees) => -Math.PI / 2 + (degrees / 12) * Math.PI * 0.35;
  const referenceAngle = angleFor(reference);
  const settingAngle = angleFor(value);
  const inUmbra = illumination === "umbra";
  const inPenumbra = illumination === "penumbra";

  context.fillStyle = "#0a1420";
  context.beginPath();
  context.arc(x, y, 13, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = inUmbra
    ? "rgba(133, 145, 153, .38)"
    : active ? "rgba(151, 210, 178, .78)" : "rgba(194, 179, 147, .65)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, 13, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = inUmbra ? "rgba(191, 170, 127, .46)" : "#e0bd79";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x + Math.cos(referenceAngle) * 9, y + Math.sin(referenceAngle) * 9);
  context.lineTo(x + Math.cos(referenceAngle) * 12, y + Math.sin(referenceAngle) * 12);
  context.stroke();

  context.strokeStyle = inUmbra
    ? "rgba(177, 190, 195, .46)"
    : active ? "#a8d7ba" : "#e4d7ba";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + Math.cos(settingAngle) * 9, y + Math.sin(settingAngle) * 9);
  context.stroke();
  context.fillStyle = inUmbra
    ? "rgba(177, 190, 195, .46)"
    : active ? "#a8d7ba" : "#e4d7ba";
  context.beginPath();
  context.arc(x, y, 2, 0, Math.PI * 2);
  context.fill();
}

function drawMeasurementBay(context, x, y, width, height, label, device, reference, illumination) {
  context.save();
  const depth = width * 0.16;
  const progress = (device.value - device.min) / (device.max - device.min);
  const frame = context.createLinearGradient(x, y, x + width, y + height);
  frame.addColorStop(0, "#35424c");
  frame.addColorStop(0.5, "#69727a");
  frame.addColorStop(1, "#222e38");

  context.fillStyle = frame;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + width, y + 4);
  context.lineTo(x + width + depth, y + height);
  context.lineTo(x + depth, y + height);
  context.closePath();
  context.fill();

  context.fillStyle = "#0c1520";
  context.beginPath();
  context.moveTo(x + 9, y + 13);
  context.lineTo(x + width - 8, y + 15);
  context.lineTo(x + width + depth - 13, y + height - 12);
  context.lineTo(x + depth + 12, y + height - 12);
  context.closePath();
  context.fill();

  const interior = context.createLinearGradient(x, y, x, y + height);
  interior.addColorStop(0, "rgba(19, 34, 48, .8)");
  interior.addColorStop(0.56, "rgba(91, 112, 123, .16)");
  interior.addColorStop(1, "rgba(213, 176, 112, .42)");
  context.fillStyle = interior;
  context.fill();

  context.strokeStyle = "rgba(215, 191, 145, .82)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x + 15, y + 17);
  context.lineTo(x + 15 + depth, y + height - 20);
  context.moveTo(x + width - 13, y + 18);
  context.lineTo(x + width + depth - 17, y + height - 20);
  context.stroke();

  context.strokeStyle = "rgba(211, 219, 217, .68)";
  context.lineWidth = 1.5;
  for (let i = 0; i < 9; i += 1) {
    const progress = (i + 1) / 10;
    const tickY = y + 21 + progress * (height - 43);
    const tickX = x + 24 + depth * progress;
    context.beginPath();
    context.moveTo(tickX, tickY);
    context.lineTo(tickX + (i % 3 === 0 ? 20 : 10), tickY);
    context.stroke();
  }

  context.shadowColor = illumination === "umbra"
    ? "rgba(130, 143, 152, .18)"
    : device.active ? "rgba(151, 210, 178, .8)" : "rgba(241, 199, 121, .8)";
  context.shadowBlur = 12;
  context.fillStyle = illumination === "umbra"
    ? "rgba(152, 165, 171, .45)"
    : device.active ? "#a8d7ba" : "#e0bd79";
  context.beginPath();
  context.arc(
    x + width * 0.57 + depth * 0.5,
    y + 18 + (1 - progress) * (height - 36),
    4,
    0,
    Math.PI * 2,
  );
  context.fill();
  context.shadowBlur = 0;
  drawShaftDial(
    context,
    x + width * 0.51 + depth * 0.5,
    y + 34,
    device.value,
    reference,
    device.active,
    illumination,
  );

  const plateWidth = width + 15;
  context.fillStyle = "#111c27";
  roundedRect(context, x - 5, y - 28, plateWidth, 24, 3);
  context.fill();
  context.strokeStyle = "rgba(204, 184, 145, .62)";
  context.lineWidth = 1;
  context.stroke();
  context.fillStyle = "#e0d1ad";
  context.font = "500 18px Consolas, monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, x + plateWidth / 2 - 5, y - 16);
  context.restore();
}

function drawMeasurementBanks(context, state) {
  const outerReference = ALIGNMENT_PAIRS[0].reference;
  const innerReference = ALIGNMENT_PAIRS[1].reference;
  drawMeasurementBay(
    context, 315, 405, 86, 204, "S-01", state.devices["shaft-01"], outerReference,
    getInstrumentIllumination(state, "shaft-01"),
  );
  drawMeasurementBay(
    context, 437, 444, 68, 158, "S-02", state.devices["shaft-02"], innerReference,
    getInstrumentIllumination(state, "shaft-02"),
  );
  drawMeasurementBay(
    context, 1039, 405, 86, 204, "S-03", state.devices["shaft-03"], outerReference,
    getInstrumentIllumination(state, "shaft-03"),
  );
  drawMeasurementBay(
    context, 935, 444, 68, 158, "S-04", state.devices["shaft-04"], innerReference,
    getInstrumentIllumination(state, "shaft-04"),
  );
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

function drawWalkway(context, state) {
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
  context.moveTo(702, 535);
  context.lineTo(738, 535);
  context.lineTo(770, 900);
  context.lineTo(670, 900);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(217, 193, 143, .66)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(580, 532);
  context.lineTo(165, 900);
  context.moveTo(860, 532);
  context.lineTo(1275, 900);
  context.moveTo(695, 535);
  context.lineTo(520, 900);
  context.moveTo(745, 535);
  context.lineTo(920, 900);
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
  const balance = state.devices["hypsometer-core"].value;
  const needleAngle = -Math.PI / 2 + ((balance - 50) / 50) * Math.PI * 0.4;
  context.lineTo(720 + Math.cos(needleAngle) * 18, 490 + Math.sin(needleAngle) * 18);
  context.stroke();
  context.fillStyle = state.devices["hypsometer-core"].active ? "#a8d7ba" : "#d1b276";
  context.beginPath();
  context.arc(720, 490, 3, 0, Math.PI * 2);
  context.fill();
}

function drawLiftPlatform(context, x, y, label) {
  context.save();
  context.translate(x, y);

  context.fillStyle = "rgba(6, 12, 19, .58)";
  context.beginPath();
  context.ellipse(0, 9, 84, 27, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#26333e";
  context.beginPath();
  context.moveTo(-61, -9);
  context.lineTo(-45, -32);
  context.lineTo(45, -32);
  context.lineTo(61, -9);
  context.lineTo(47, 13);
  context.lineTo(-47, 13);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(193, 205, 206, .66)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-39, -18);
  context.lineTo(-33, -49);
  context.moveTo(39, -18);
  context.lineTo(33, -49);
  context.stroke();
  context.fillStyle = "#46545d";
  context.fillRect(-42, -50, 84, 7);
  context.fillStyle = "#111a24";
  context.fillRect(-34, -56, 68, 8);

  context.fillStyle = "#59636a";
  context.beginPath();
  context.ellipse(0, -57, 55, 17, 0, 0, Math.PI * 2);
  context.fill();
  const platformTop = context.createLinearGradient(0, -72, 0, -43);
  platformTop.addColorStop(0, "#84877e");
  platformTop.addColorStop(1, "#38434b");
  context.fillStyle = platformTop;
  context.beginPath();
  context.ellipse(0, -62, 49, 13, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(224, 194, 139, .83)";
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(0, -62, 37, 8, 0, 0, Math.PI * 2);
  context.stroke();

  context.fillStyle = "#111a24";
  roundedRect(context, -31, -15, 62, 20, 3);
  context.fill();
  context.fillStyle = "#ddbc7b";
  context.font = "500 13px Consolas, monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, 0, -5);
  context.fillStyle = "#e5c27b";
  context.shadowColor = "rgba(230, 190, 115, .8)";
  context.shadowBlur = 11;
  context.beginPath();
  context.arc(0, -62, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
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

function drawObjectSelection(context, state) {
  const object = SCENE_OBJECTS.find(({ id }) => id === state.selectedObject);
  if (!object) return;

  const { x, y, width, height } = object.bounds;
  const device = state.devices[object.id];
  const feedback = state.deviceFeedback?.objectId === object.id
    ? state.deviceFeedback.remaining / 1.1
    : 0;
  const color = device?.active ? "rgba(151, 210, 178, .95)" : "rgba(238, 210, 156, .95)";
  context.save();
  context.fillStyle = device?.active ? "rgba(125, 196, 158, .07)" : "rgba(228, 194, 127, .08)";
  roundedRect(context, x, y, width, height, 7);
  context.fill();
  context.shadowColor = device?.active ? "rgba(132, 210, 168, .85)" : "rgba(228, 194, 127, .8)";
  context.shadowBlur = 12 + feedback * 18;
  context.strokeStyle = color;
  context.lineWidth = 2 + feedback * 2;
  roundedRect(context, x, y, width, height, 7);
  context.stroke();
  if (device) {
    context.shadowBlur = 10 + feedback * 12;
    context.fillStyle = device.active ? "#9bd5b2" : "#e0bd79";
    context.beginPath();
    context.arc(x + width - 10, y + 10, 4 + feedback * 2, 0, Math.PI * 2);
    context.fill();
  }
  if (feedback > 0) {
    context.shadowBlur = 0;
    context.globalAlpha = feedback;
    context.strokeStyle = color;
    context.lineWidth = 1;
    context.setLineDash([5, 5]);
    roundedRect(context, x - 7, y - 7, width + 14, height + 14, 10);
    context.stroke();
  }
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

    drawDome(context, state);
    drawBackgroundStructures(context);
    drawMeasurementBanks(context, state);
    drawWalkway(context, state);
    drawLiftPlatform(context, 478, 685, "LIFT A");
    drawLiftPlatform(context, 962, 685, "LIFT B");
    drawBalcony(context);
    drawSolarShadows(context, state);
    drawObjectSelection(context, state);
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
