export const SCENE_OBJECTS = [
  {
    id: "hypsometer-core",
    name: "Umbra-Penumbra Hypsometer",
    type: "PRIMARY OPTICAL INSTRUMENT",
    detail: "Dual-shadow comparator · Central mount",
    bounds: { x: 650, y: 465, width: 140, height: 100 },
    device: { parameter: "SHADOW BALANCE", initial: 50, target: 50, min: 0, max: 100, step: 1, unit: "%" },
  },
  {
    id: "shaft-01",
    name: "Measurement Shaft 01",
    type: "NORTH ELEVATION WELL",
    detail: "North elevation datum · +32 m",
    elevationMeters: 32,
    bounds: { x: 305, y: 374, width: 130, height: 242 },
    device: { parameter: "ELEVATION OFFSET", initial: -4, min: -12, max: 12, step: 0.5, unit: "°" },
  },
  {
    id: "shaft-02",
    name: "Measurement Shaft 02",
    type: "INNER ELEVATION WELL",
    detail: "Inner elevation datum · +24 m",
    elevationMeters: 24,
    bounds: { x: 427, y: 413, width: 100, height: 196 },
    device: { parameter: "ELEVATION OFFSET", initial: 5, min: -12, max: 12, step: 0.5, unit: "°" },
  },
  {
    id: "shaft-03",
    name: "Measurement Shaft 03",
    type: "SOUTH ELEVATION WELL",
    detail: "South elevation datum · +20 m",
    elevationMeters: 20,
    bounds: { x: 1029, y: 374, width: 130, height: 242 },
    device: { parameter: "ELEVATION OFFSET", initial: 6, min: -12, max: 12, step: 0.5, unit: "°" },
  },
  {
    id: "shaft-04",
    name: "Measurement Shaft 04",
    type: "INNER ELEVATION WELL",
    detail: "Inner elevation datum · +28 m",
    elevationMeters: 28,
    bounds: { x: 925, y: 413, width: 100, height: 196 },
    device: { parameter: "ELEVATION OFFSET", initial: -8, min: -12, max: 12, step: 0.5, unit: "°" },
  },
  {
    id: "lift-a",
    name: "Lift Platform A",
    type: "WEST OBSERVATION LANE",
    detail: "Mechanical deck · Ready",
    bounds: { x: 418, y: 610, width: 120, height: 94 },
  },
  {
    id: "lift-b",
    name: "Lift Platform B",
    type: "EAST OBSERVATION LANE",
    detail: "Mechanical deck · Ready",
    bounds: { x: 902, y: 610, width: 120, height: 94 },
  },
];

export const ALIGNMENT_PAIRS = [
  {
    id: "outer-axis",
    label: "OUTER ELEVATION AXIS",
    first: "shaft-01",
    second: "shaft-03",
    reference: 2,
    tolerance: 0.25,
    range: 8,
  },
  {
    id: "inner-axis",
    label: "INNER ELEVATION AXIS",
    first: "shaft-02",
    second: "shaft-04",
    reference: -1.5,
    tolerance: 0.25,
    range: 8,
  },
];

export const ELEVATION_STEPS = [
  {
    id: "outer-traverse",
    title: "OUTER TRAVERSE",
    from: "shaft-01",
    to: "shaft-03",
  },
  {
    id: "inner-traverse",
    title: "INNER TRAVERSE",
    from: "shaft-02",
    to: "shaft-04",
  },
  {
    id: "north-cross-check",
    title: "NORTH CROSS-CHECK",
    from: "shaft-01",
    to: "shaft-02",
  },
  {
    id: "south-cross-check",
    title: "SOUTH CROSS-CHECK",
    from: "shaft-03",
    to: "shaft-04",
  },
];
