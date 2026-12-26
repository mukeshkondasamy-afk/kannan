import { moveReticle, placeReticle, takeReading } from "./state.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants.js";

const MOVEMENT_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"]);

export function createInput(canvas, state, onPauseChange) {
  const heldKeys = new Set();
  const moveSpeed = 0.34;

  function onKeyDown(event) {
    if (MOVEMENT_KEYS.has(event.key)) {
      event.preventDefault();
      heldKeys.add(event.key.toLowerCase());
      return;
    }

    if (event.repeat) return;
    if (event.code === "Space") {
      event.preventDefault();
      if (!state.paused) takeReading(state);
    } else if (event.key === "Escape") {
      state.paused = !state.paused;
      heldKeys.clear();
      onPauseChange(state.paused);
    }
  }

  function onKeyUp(event) {
    heldKeys.delete(event.key.toLowerCase());
  }

  function onBlur() {
    heldKeys.clear();
  }

  function onPointerDown(event) {
    if (state.paused) return;
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(bounds.width / CANVAS_WIDTH, bounds.height / CANVAS_HEIGHT);
    const contentWidth = CANVAS_WIDTH * scale;
    const contentHeight = CANVAS_HEIGHT * scale;
    const offsetX = (bounds.width - contentWidth) / 2;
    const offsetY = (bounds.height - contentHeight) / 2;
    placeReticle(
      state,
      (event.clientX - bounds.left - offsetX) / contentWidth,
      (event.clientY - bounds.top - offsetY) / contentHeight,
    );
    canvas.focus({ preventScroll: true });
  }

  function update(deltaSeconds) {
    if (state.paused || heldKeys.size === 0) return;
    let dx = 0;
    let dy = 0;
    if (heldKeys.has("a") || heldKeys.has("arrowleft")) dx -= 1;
    if (heldKeys.has("d") || heldKeys.has("arrowright")) dx += 1;
    if (heldKeys.has("w") || heldKeys.has("arrowup")) dy -= 1;
    if (heldKeys.has("s") || heldKeys.has("arrowdown")) dy += 1;
    const magnitude = Math.hypot(dx, dy) || 1;
    moveReticle(state, (dx / magnitude) * moveSpeed * deltaSeconds, (dy / magnitude) * moveSpeed * deltaSeconds);
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  canvas.addEventListener("pointerdown", onPointerDown);

  return {
    update,
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      canvas.removeEventListener("pointerdown", onPointerDown);
    },
  };
}
