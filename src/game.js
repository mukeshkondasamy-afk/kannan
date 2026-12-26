import { createInput } from "./input.js";
import { createRenderer } from "./renderer.js";
import {
  createInitialState,
  getPairAlignment,
  getSelectedObject,
  updateState,
} from "./state.js";
import { ALIGNMENT_PAIRS, ELEVATION_STEPS, SCENE_OBJECTS } from "./sceneObjects.js";
import { canAdjustInstrument, getInstrumentIllumination, getSolarShadow } from "./lighting.js";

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

function formatElevation(value) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)} m`;
}

function createElevationStepElements(list) {
  const elements = new Map();
  for (const [index, step] of ELEVATION_STEPS.entries()) {
    const from = SCENE_OBJECTS.find(({ id }) => id === step.from);
    const to = SCENE_OBJECTS.find(({ id }) => id === step.to);
    const item = document.createElement("li");
    const number = document.createElement("span");
    const description = document.createElement("span");
    const title = document.createElement("strong");
    const route = document.createElement("small");
    const result = document.createElement("span");

    number.className = "step-number";
    number.textContent = (index + 1).toString().padStart(2, "0");
    description.className = "step-description";
    title.textContent = step.title;
    route.textContent =
      `S-${step.from.slice(-2)} ${from.type.replace(" ELEVATION WELL", "")} → ` +
      `S-${step.to.slice(-2)} ${to.type.replace(" ELEVATION WELL", "")}`;
    result.className = "step-result";

    description.append(title, route);
    item.append(number, description, result);
    list.append(item);
    elements.set(step.id, { item, result });
  }
  return elements;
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
  const elevationStepElements = createElevationStepElements(elements.elevationStepList);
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
      const illumination = getInstrumentIllumination(state, selectedObject.id);
      const lightStatus = illumination === "umbra"
        ? "UMBRA · ADJUSTMENT LOCKED"
        : illumination === "penumbra"
          ? "PENUMBRA · ADJUSTMENT AVAILABLE"
          : "DIRECT SUN · ADJUSTMENT AVAILABLE";
      if (elements.deviceLightStatus.textContent !== lightStatus) {
        elements.deviceLightStatus.textContent = lightStatus;
      }
      elements.deviceLightStatus.className = `device-light-status is-${illumination}`;
      elements.deviceActivate.textContent = selectedDevice.active ? "DEACTIVATE" : "ACTIVATE";
      elements.deviceActivate.setAttribute("aria-pressed", String(selectedDevice.active));
      elements.deviceActivate.disabled = state.paused;
      const adjustmentLocked = state.paused || !canAdjustInstrument(state, selectedObject.id);
      elements.deviceAdjustDown.disabled = adjustmentLocked;
      elements.deviceAdjustUp.disabled = adjustmentLocked;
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
    elements.solarMotion.textContent = `${getSolarShadow(state).direction} SOLAR PASS`;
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
    const completedById = new Map(
      state.completedElevationSteps.map((step) => [step.id, step]),
    );
    elements.elevationProgress.textContent =
      `${state.completedElevationSteps.length} / ${ELEVATION_STEPS.length} COMPLETE`;
    elements.elevationProgressBar.style.width =
      `${(state.completedElevationSteps.length / ELEVATION_STEPS.length) * 100}%`;
    elements.elevationProgressBar.classList.toggle(
      "is-complete",
      state.completedElevationSteps.length === ELEVATION_STEPS.length,
    );
    const currentStep = ELEVATION_STEPS[state.currentElevationStep];
    elements.currentStepTitle.textContent = currentStep?.title ?? "SURVEY COMPLETE";
    elements.currentStepRoute.textContent = currentStep
      ? `S-${currentStep.from.slice(-2)} → S-${currentStep.to.slice(-2)}`
      : `${state.completedElevationSteps.length} / ${ELEVATION_STEPS.length} RECORDED`;

    for (const [index, step] of ELEVATION_STEPS.entries()) {
      const stepElements = elevationStepElements.get(step.id);
      const completed = completedById.get(step.id);
      const isCurrent = !completed && step.id === currentStep?.id;
      stepElements.item.classList.toggle("is-complete", Boolean(completed));
      stepElements.item.classList.toggle("is-current", isCurrent);
      stepElements.result.textContent = completed
        ? formatElevation(completed.difference)
        : isCurrent
          ? state.alignmentComplete ? "READY" : "LOCK REQUIRED"
          : `STEP ${index + 1}`;
    }

    const measurementMessage = state.measurementFeedback?.message ??
      (state.completedElevationSteps.length === ELEVATION_STEPS.length
        ? "SURVEY COMPLETE · ALL ELEVATION STEPS RECORDED"
        : state.alignmentComplete
          ? "REFERENCE LOCK VERIFIED · PRESS SPACE TO MEASURE"
          : "ALIGNMENT REQUIRED TO MEASURE");
    if (elements.measurementFeedback.textContent !== measurementMessage) {
      elements.measurementFeedback.textContent = measurementMessage;
    }
    elements.measurementFeedback.classList.toggle(
      "is-success",
      Boolean(state.measurementFeedback?.success || state.alignmentComplete),
    );
    elements.measurementFeedback.classList.toggle(
      "is-blocked",
      Boolean(state.measurementFeedback && !state.measurementFeedback.success),
    );
    elements.status.textContent = state.paused
      ? "OBSERVATION PAUSED"
      : state.measurementFeedback && !state.measurementFeedback.success
        ? "ALIGNMENT REQUIRED"
      : state.scanPulse > 0
        ? "MEASURING ELEVATION..."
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
