import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants.js";
import { SCENE_OBJECTS } from "./sceneObjects.js";

export const SOLAR_CYCLE_SECONDS = 96;
export const SHADOW_SLOPE = 0.28;
export const PENUMBRA_HALF_WIDTH = 355;
export const UMBRA_HALF_WIDTH = 155;

const SHADOW_START = -700;
const SHADOW_END = CANVAS_WIDTH + 700;

export function getSolarShadow(state) {
  const cycleProgress = (state.elapsed % SOLAR_CYCLE_SECONDS) / SOLAR_CYCLE_SECONDS;
  const direction = cycleProgress < 0.5 ? 1 : -1;
  const progress = direction > 0 ? cycleProgress * 2 : (1 - cycleProgress) * 2;
  return {
    center: SHADOW_START + (SHADOW_END - SHADOW_START) * progress,
    progress,
    direction: direction > 0 ? "EASTWARD" : "WESTWARD",
  };
}

export function getInstrumentIllumination(state, objectId) {
  const object = SCENE_OBJECTS.find(({ id }) => id === objectId);
  if (!object?.device) return "sunlit";

  const { center } = getSolarShadow(state);
  const instrumentX = object.bounds.x + object.bounds.width / 2;
  const instrumentY = object.bounds.y + object.bounds.height / 2;
  const shadowDistance = Math.abs(instrumentX - SHADOW_SLOPE * instrumentY - center);

  if (shadowDistance <= UMBRA_HALF_WIDTH) return "umbra";
  if (shadowDistance <= PENUMBRA_HALF_WIDTH) return "penumbra";
  return "sunlit";
}

export function canAdjustInstrument(state, objectId) {
  return getInstrumentIllumination(state, objectId) !== "umbra";
}

function traceShadowBand(context, center, halfWidth) {
  const verticalOffset = SHADOW_SLOPE * CANVAS_HEIGHT;
  context.beginPath();
  context.moveTo(center - halfWidth, 0);
  context.lineTo(center + halfWidth, 0);
  context.lineTo(center + halfWidth + verticalOffset, CANVAS_HEIGHT);
  context.lineTo(center - halfWidth + verticalOffset, CANVAS_HEIGHT);
  context.closePath();
}

export function drawSolarShadows(context, state) {
  const { center } = getSolarShadow(state);
  context.save();

  traceShadowBand(context, center, PENUMBRA_HALF_WIDTH + 38);
  context.fillStyle = "rgba(8, 14, 25, .10)";
  context.fill();

  traceShadowBand(context, center, PENUMBRA_HALF_WIDTH);
  context.fillStyle = "rgba(8, 14, 25, .20)";
  context.fill();

  traceShadowBand(context, center, UMBRA_HALF_WIDTH);
  context.fillStyle = "rgba(3, 7, 15, .55)";
  context.fill();

  context.restore();
}
