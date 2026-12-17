// Positions are in cm from the centre of the face, x to the right, y up.

export const mean = values => values.reduce((sum, v) => sum + v, 0) / values.length;

export function polar({ x, y }) {
  return { r: Math.hypot(x, y), angle: Math.atan2(x, y) }; // angle clockwise from 12
}

export function clockLabel(angle) {
  const hour = Math.round(((angle / (2 * Math.PI)) * 12 + 12) % 12) || 12;
  return `${hour} o'clock`;
}

export const fmtCm = r => `${r.toFixed(1)} cm`;
