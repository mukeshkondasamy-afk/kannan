import { createInput } from "./input.js";
import { createRenderer } from "./renderer.js";
import { createInitialState, getSelectedObject, updateState } from "./state.js";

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
      const precision = selectedObject.device.step < 1 ? 1 : 0;
      elements.deviceParameter.textContent = selectedObject.device.parameter;
      elements.deviceValue.textContent =
        `${selectedDevice.value.toFixed(precision)}${selectedObject.device.unit}`;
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
    elements.status.textContent = state.paused
      ? "OBSERVATION PAUSED"
      : state.scanPulse > 0
        ? "READING..."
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
