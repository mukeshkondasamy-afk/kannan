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
};

if (Object.values(elements).some((element) => !element)) {
  throw new Error("The game interface is missing a required element.");
}

const game = createGame(elements);
game.start();
