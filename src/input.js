import { moveReticle, placeReticle, takeReading } from "./state.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants.js";
import { SCENE_OBJECTS } from "./sceneObjects.js";

const MOVEMENT_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"]);

export function createInput(canvas, state, onPauseChange, onObjectSelect) {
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

  function getScenePoint(event) {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(bounds.width / CANVAS_WIDTH, bounds.height / CANVAS_HEIGHT);
    const contentWidth = CANVAS_WIDTH * scale;
    const contentHeight = CANVAS_HEIGHT * scale;
    const offsetX = (bounds.width - contentWidth) / 2;
    const offsetY = (bounds.height - contentHeight) / 2;
    return {
      x: (event.clientX - bounds.left - offsetX) / contentWidth * CANVAS_WIDTH,
      y: (event.clientY - bounds.top - offsetY) / contentHeight * CANVAS_HEIGHT,
    };
  }

  function getObjectAt(point) {
    return SCENE_OBJECTS.find(({ bounds }) =>
      point.x >= bounds.x &&
      point.x <= bounds.x + bounds.width &&
      point.y >= bounds.y &&
      point.y <= bounds.y + bounds.height
    ) ?? null;
  }

  function onPointerDown(event) {
    if (state.paused) return;
    const point = getScenePoint(event);
    placeReticle(
      state,
      point.x / CANVAS_WIDTH,
      point.y / CANVAS_HEIGHT,
    );
    state.selectedObject = getObjectAt(point)?.id ?? null;
    onObjectSelect(state.selectedObject);
    canvas.focus({ preventScroll: true });
  }

  function onPointerMove(event) {
    canvas.style.cursor = getObjectAt(getScenePoint(event)) ? "pointer" : "crosshair";
  }

  function onPointerLeave() {
    canvas.style.cursor = "crosshair";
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
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);

  return {
    update,
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    },
  };
}
