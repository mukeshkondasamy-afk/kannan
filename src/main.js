import { createGame } from "./game.js";

const elements = {
  canvas: document.querySelector("#game-canvas"),
  clock: document.querySelector("#clock-readout"),
  reticle: document.querySelector("#reticle-readout"),
  status: document.querySelector("#game-status"),
  pauseCover: document.querySelector("#pause-cover"),
  scanFlash: document.querySelector("#scan-flash"),
  observationState: document.querySelector("#observation-state"),
  objectReadout: document.querySelector("#object-readout"),
  objectType: document.querySelector("#object-type"),
  objectName: document.querySelector("#object-name"),
  objectDetail: document.querySelector("#object-detail"),
  deviceControls: document.querySelector("#device-controls"),
  deviceParameter: document.querySelector("#device-parameter"),
  deviceValue: document.querySelector("#device-value"),
  deviceActivate: document.querySelector("#device-activate"),
  deviceAdjustDown: document.querySelector("#device-adjust-down"),
  deviceAdjustUp: document.querySelector("#device-adjust-up"),
  deviceFeedback: document.querySelector("#device-feedback"),
  deviceLightStatus: document.querySelector("#device-light-status"),
  deviceTarget: document.querySelector("#device-target"),
  deviceRange: document.querySelector("#device-range"),
  alignmentPanel: document.querySelector("#alignment-panel"),
  outerAlignmentStatus: document.querySelector("#outer-alignment-status"),
  outerAlignmentBar: document.querySelector("#outer-alignment-bar"),
  outerAlignmentValues: document.querySelector("#outer-alignment-values"),
  innerAlignmentStatus: document.querySelector("#inner-alignment-status"),
  innerAlignmentBar: document.querySelector("#inner-alignment-bar"),
  innerAlignmentValues: document.querySelector("#inner-alignment-values"),
  alignmentBanner: document.querySelector("#alignment-banner"),
  alignmentBannerText: document.querySelector("#alignment-banner-text"),
  elevationProgress: document.querySelector("#elevation-progress"),
  currentStepTitle: document.querySelector("#current-step-title"),
  currentStepRoute: document.querySelector("#current-step-route"),
  elevationProgressBar: document.querySelector("#elevation-progress-bar"),
  elevationStepList: document.querySelector("#elevation-step-list"),
  measurementFeedback: document.querySelector("#measurement-feedback"),
  solarMotion: document.querySelector("#solar-motion"),
};

if (Object.values(elements).some((element) => !element)) {
  throw new Error("The game interface is missing a required element.");
}

const game = createGame(elements);
game.start();
