const POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

// Turn degrees into a compass point
export function toCompassPoint(degrees) {
  return POINTS[Math.round(degrees / 45) % 8];
}

// Turn camera pitch into words
export function toTiltLabel(pitch) {
  if (pitch <= -30) return "pointing down";
  if (pitch >= 30) return "pointing up";
  return "level";
}
