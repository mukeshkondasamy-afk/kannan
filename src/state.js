export function createInitialState() {
  return {
    elapsed: 0,
    paused: false,
    reticle: { x: 0.5, y: 0.58 },
    scanPulse: 0,
    lastReading: null,
    selectedObject: null,
  };
}

export function updateState(state, deltaSeconds) {
  if (state.paused) return;
  state.elapsed += deltaSeconds;
  state.scanPulse = Math.max(0, state.scanPulse - deltaSeconds);
}

export function moveReticle(state, dx, dy) {
  state.reticle.x = Math.min(0.94, Math.max(0.06, state.reticle.x + dx));
  state.reticle.y = Math.min(0.88, Math.max(0.22, state.reticle.y + dy));
}

export function placeReticle(state, x, y) {
  state.reticle.x = Math.min(0.94, Math.max(0.06, x));
  state.reticle.y = Math.min(0.88, Math.max(0.22, y));
}

export function takeReading(state) {
  state.scanPulse = 0.75;
  state.lastReading = {
    latitude: 50 + (0.5 - state.reticle.y) * 24,
    recordedAt: state.elapsed,
  };
}
