import { createInput } from "./input.js";
import { createRenderer } from "./renderer.js";
import {
  createInitialState,
  getPairAlignment,
  getSelectedObject,
  updateState,
} from "./state.js";
import { ALIGNMENT_PAIRS } from "./sceneObjects.js";

function formatClock(seconds) {
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const remainder = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function formatLatitude(y) {
  const latitude = 50 + (0.5 - y) * 24;
  return `${latitude.toFixed(1)}° N`;
}

function formatDegrees(value) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}°`;
}

function formatDeviceValue(value, object) {
  const precision = object.device.step < 1 ? 1 : 0;
  const sign = object.device.unit === "°" && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(precision)}${object.device.unit}`;
}

function updateAlignmentRow(state, pair, elements) {
  const alignment = getPairAlignment(state, pair);
  const status = alignment.aligned
    ? "LOCKED 100%"
    : `${alignment.online ? "ALIGNING" : "OFFLINE"} ${alignment.progress}%`;
  const statusClass = alignment.aligned ? "is-aligned" : alignment.online ? "is-aligning" : "";
  const firstNumber = pair.first.slice(-2);
  const secondNumber = pair.second.slice(-2);

  elements.status.textContent = status;
  elements.status.className = statusClass;
  elements.bar.style.width = `${alignment.progress}%`;
  elements.bar.classList.toggle("is-aligned", alignment.aligned);
  elements.values.textContent =
    `S-${firstNumber} ${formatDegrees(alignment.firstValue)} / ` +
    `S-${secondNumber} ${formatDegrees(alignment.secondValue)} · REF ${formatDegrees(pair.reference)}`;

  return alignment.aligned;
}

export function createGame(elements) {
  const state = createInitialState();
  const renderer = createRenderer(elements.canvas);
  const input = createInput(elements.canvas, state, (paused) => {
    elements.pauseCover.hidden = !paused;
    elements.observationState.textContent = paused ? "OBSERVATION PAUSED" : "OBSERVATION ACTIVE";
  }, {
    activate: elements.deviceActivate,
    adjustDown: elements.deviceAdjustDown,
    adjustUp: elements.deviceAdjustUp,
  });

  let previousTime = 0;
  let animationFrame = 0;
  let running = false;
  let scanWasActive = false;
  let lastAlignmentNotice = "";

  function frame(timestamp) {
    if (!running) return;
    const deltaSeconds = previousTime === 0 ? 0 : Math.min((timestamp - previousTime) / 1000, 0.05);
    previousTime = timestamp;

    updateState(state, deltaSeconds);
    input.update(deltaSeconds);
    renderer.render(state);
    elements.clock.textContent = formatClock(state.elapsed);
    elements.reticle.textContent = formatLatitude(state.reticle.y);
    const selectedObject = getSelectedObject(state);
    const selectedDevice = selectedObject?.device
      ? state.devices[selectedObject.id]
      : null;
    elements.objectReadout.hidden = !selectedObject;
    elements.deviceControls.hidden = !selectedDevice;
    if (selectedObject) {
      elements.objectType.textContent = selectedObject.type;
      elements.objectName.textContent = selectedObject.name;
      elements.objectDetail.textContent = selectedObject.detail;
    }
    if (selectedDevice) {
      const pair = ALIGNMENT_PAIRS.find(({ first, second }) =>
        first === selectedObject.id || second === selectedObject.id
      );
      const target = selectedObject.device.target ?? pair?.reference;
      elements.deviceParameter.textContent = selectedObject.device.parameter;
      elements.deviceValue.textContent = formatDeviceValue(selectedDevice.value, selectedObject);
      elements.deviceTarget.textContent = target === undefined
        ? ""
        : `REFERENCE ${formatDeviceValue(target, selectedObject)}`;
      elements.deviceRange.textContent =
        `LIMITS ${formatDeviceValue(selectedDevice.min, selectedObject)} TO ${formatDeviceValue(selectedDevice.max, selectedObject)}`;
      elements.deviceActivate.textContent = selectedDevice.active ? "DEACTIVATE" : "ACTIVATE";
      elements.deviceActivate.setAttribute("aria-pressed", String(selectedDevice.active));
      elements.deviceActivate.disabled = state.paused;
      elements.deviceAdjustDown.disabled = state.paused;
      elements.deviceAdjustUp.disabled = state.paused;
      const feedback = state.deviceFeedback?.objectId === selectedObject.id
        ? state.deviceFeedback.message
        : selectedDevice.active ? "DEVICE ACTIVE" : "STANDBY";
      if (elements.deviceFeedback.textContent !== feedback) {
        elements.deviceFeedback.textContent = feedback;
      }
      elements.objectReadout.classList.toggle(
        "device-feedback-active",
        Boolean(state.deviceFeedback?.objectId === selectedObject.id),
      );
    } else {
      elements.objectReadout.classList.remove("device-feedback-active");
    }
    updateAlignmentRow(state, ALIGNMENT_PAIRS[0], {
      status: elements.outerAlignmentStatus,
      bar: elements.outerAlignmentBar,
      values: elements.outerAlignmentValues,
    });
    updateAlignmentRow(state, ALIGNMENT_PAIRS[1], {
      status: elements.innerAlignmentStatus,
      bar: elements.innerAlignmentBar,
      values: elements.innerAlignmentValues,
    });
    elements.alignmentPanel.classList.toggle("is-complete", state.alignmentComplete);
    elements.alignmentBanner.hidden = !state.alignmentNotice;
    if (state.alignmentNotice) {
      if (lastAlignmentNotice !== state.alignmentNotice.message) {
        elements.alignmentBannerText.textContent = state.alignmentNotice.message;
        lastAlignmentNotice = state.alignmentNotice.message;
      }
      elements.alignmentBanner.classList.toggle("is-released", !state.alignmentNotice.success);
    } else {
      lastAlignmentNotice = "";
      elements.alignmentBanner.classList.remove("is-released");
    }
    elements.status.textContent = state.paused
      ? "OBSERVATION PAUSED"
      : state.scanPulse > 0
        ? "READING..."
        : state.alignmentComplete
          ? "ALIGNMENT LOCKED"
          : "SYSTEMS NOMINAL";

    if (state.scanPulse > 0 && !scanWasActive) {
      elements.scanFlash.classList.remove("active");
      void elements.scanFlash.offsetWidth;
      elements.scanFlash.classList.add("active");
    }
    scanWasActive = state.scanPulse > 0;

    animationFrame = window.requestAnimationFrame(frame);
  }

  return {
    start() {
      if (running) return;
      running = true;
      previousTime = 0;
      animationFrame = window.requestAnimationFrame(frame);
    },
    destroy() {
      running = false;
      window.cancelAnimationFrame(animationFrame);
      input.destroy();
      renderer.destroy();
    },
  };
}
