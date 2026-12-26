import { createInput } from "./input.js";
import { createRenderer } from "./renderer.js";
import { createInitialState, updateState } from "./state.js";
import { SCENE_OBJECTS } from "./sceneObjects.js";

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
  }, (objectId) => {
    const object = objectId ? SCENE_OBJECTS.find(({ id }) => id === objectId) : null;
    elements.objectReadout.hidden = !object;
    if (object) {
      elements.objectType.textContent = object.type;
      elements.objectName.textContent = object.name;
      elements.objectDetail.textContent = object.detail;
    }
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
