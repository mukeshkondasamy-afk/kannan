import { ALIGNMENT_PAIRS, ELEVATION_STEPS, SCENE_OBJECTS } from "./sceneObjects.js";
import { canAdjustInstrument } from "./lighting.js";

const DEVICES = SCENE_OBJECTS.filter(({ device }) => device);

export function createInitialState() {
  const devices = {};
  for (const { id, device } of DEVICES) {
    devices[id] = {
      active: false,
      value: device.initial,
      min: device.min,
      max: device.max,
      step: device.step,
    };
  }

  return {
    elapsed: 0,
    paused: false,
    reticle: { x: 0.5, y: 0.58 },
    scanPulse: 0,
    selectedObject: null,
    devices,
    deviceFeedback: null,
    alignmentComplete: false,
    alignmentNotice: null,
    currentElevationStep: 0,
    completedElevationSteps: [],
    measurementFeedback: null,
  };
}

export function updateState(state, deltaSeconds) {
  if (state.paused) return;
  state.elapsed += deltaSeconds;
  state.scanPulse = Math.max(0, state.scanPulse - deltaSeconds);
  if (state.deviceFeedback) {
    state.deviceFeedback.remaining -= deltaSeconds;
    if (state.deviceFeedback.remaining <= 0) state.deviceFeedback = null;
  }
  if (state.alignmentNotice) {
    state.alignmentNotice.remaining -= deltaSeconds;
    if (state.alignmentNotice.remaining <= 0) state.alignmentNotice = null;
  }
  if (state.measurementFeedback) {
    state.measurementFeedback.remaining -= deltaSeconds;
    if (state.measurementFeedback.remaining <= 0) state.measurementFeedback = null;
  }
}

function showDeviceFeedback(state, objectId, message) {
  state.deviceFeedback = { objectId, message, remaining: 1.1 };
}

function showAlignmentNotice(state, message, success) {
  state.alignmentNotice = { message, success, remaining: 4 };
}

function refreshAlignmentState(state) {
  const core = state.devices["hypsometer-core"];
  const coreDefinition = SCENE_OBJECTS.find(({ id }) => id === "hypsometer-core").device;
  const aligned = core.active &&
    Math.abs(core.value - coreDefinition.target) <= 0.5 &&
    ALIGNMENT_PAIRS.every((pair) => getPairAlignment(state, pair).aligned);

  if (aligned !== state.alignmentComplete) {
    state.alignmentComplete = aligned;
    showAlignmentNotice(
      state,
      aligned ? "REFERENCE LOCK ACHIEVED" : "ALIGNMENT LOCK RELEASED",
      aligned,
    );
  }
}

export function selectSceneObject(state, object) {
  state.selectedObject = object?.id ?? null;
  state.deviceFeedback = object?.device
    ? { objectId: object.id, message: "DEVICE SELECTED", remaining: 1.1 }
    : null;
}

export function getSelectedObject(state) {
  return SCENE_OBJECTS.find(({ id }) => id === state.selectedObject) ?? null;
}

export function getPairAlignment(state, pair) {
  const firstDevice = state.devices[pair.first];
  const secondDevice = state.devices[pair.second];
  const firstValue = firstDevice.value;
  const secondValue = secondDevice.value;
  const error = Math.max(
    Math.abs(firstValue - pair.reference),
    Math.abs(secondValue - pair.reference),
  );
  const online = firstDevice.active && secondDevice.active;

  return {
    firstValue,
    secondValue,
    error,
    online,
    progress: online ? Math.max(0, Math.round((1 - error / pair.range) * 100)) : 0,
    aligned: online && error <= pair.tolerance,
  };
}

export function getAlignmentComplete(state) {
  return state.alignmentComplete;
}

export function selectNextDevice(state, direction = 1) {
  const currentIndex = DEVICES.findIndex(({ id }) => id === state.selectedObject);
  const nextIndex = currentIndex < 0
    ? (direction < 0 ? DEVICES.length - 1 : 0)
    : (currentIndex + direction + DEVICES.length) % DEVICES.length;
  const object = DEVICES[nextIndex];
  selectSceneObject(state, object);
  return object;
}

export function activateSelectedDevice(state) {
  const object = getSelectedObject(state);
  if (!object?.device) return false;

  const device = state.devices[object.id];
  device.active = !device.active;
  showDeviceFeedback(state, object.id, device.active ? "DEVICE ACTIVE" : "DEVICE STANDBY");
  refreshAlignmentState(state);
  return true;
}

export function adjustSelectedDevice(state, direction) {
  const object = getSelectedObject(state);
  if (!object?.device) return false;
  if (!canAdjustInstrument(state, object.id)) {
    showDeviceFeedback(state, object.id, "UMBRA · ADJUSTMENT LOCKED");
    return false;
  }

  const device = state.devices[object.id];
  const { min, max, step } = object.device;
  const nextValue = Math.min(max, Math.max(min, device.value + direction * step));
  if (nextValue === device.value) {
    showDeviceFeedback(state, object.id, direction > 0 ? "UPPER LIMIT" : "LOWER LIMIT");
    return false;
  }

  device.value = Number(nextValue.toFixed(2));
  showDeviceFeedback(state, object.id, "SETTING ADJUSTED");
  refreshAlignmentState(state);
  return true;
}

function showMeasurementFeedback(state, message, success) {
  state.measurementFeedback = { message, success, remaining: 2.5 };
}

export function measureElevationStep(state) {
  if (!state.alignmentComplete) {
    state.scanPulse = 0;
    showMeasurementFeedback(state, "ALIGNMENT REQUIRED · MEASUREMENT BLOCKED", false);
    return false;
  }

  const step = ELEVATION_STEPS[state.currentElevationStep];
  if (!step) {
    showMeasurementFeedback(state, "SURVEY COMPLETE · ALL ELEVATION STEPS RECORDED", true);
    return false;
  }

  const from = SCENE_OBJECTS.find(({ id }) => id === step.from);
  const to = SCENE_OBJECTS.find(({ id }) => id === step.to);
  if (from?.elevationMeters === undefined || to?.elevationMeters === undefined) {
    throw new Error(`Elevation step "${step.id}" references an undefined datum.`);
  }

  const difference = Number((to.elevationMeters - from.elevationMeters).toFixed(2));
  state.completedElevationSteps.push({
    id: step.id,
    from: step.from,
    to: step.to,
    difference,
    recordedAt: state.elapsed,
  });
  state.currentElevationStep += 1;
  state.scanPulse = 0.75;
  showMeasurementFeedback(
    state,
    `STEP ${state.completedElevationSteps.length.toString().padStart(2, "0")} RECORDED · Δ ${difference >= 0 ? "+" : ""}${difference.toFixed(1)} M`,
    true,
  );
  return true;
}

export function moveReticle(state, dx, dy) {
  state.reticle.x = Math.min(0.94, Math.max(0.06, state.reticle.x + dx));
  state.reticle.y = Math.min(0.88, Math.max(0.22, state.reticle.y + dy));
}

export function placeReticle(state, x, y) {
  state.reticle.x = Math.min(0.94, Math.max(0.06, x));
  state.reticle.y = Math.min(0.88, Math.max(0.22, y));
}

