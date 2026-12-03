const POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

// Turn degrees into a compass point
export function toCompassPoint(degrees) {
  return POINTS[Math.round(degrees / 45) % 8];
}
