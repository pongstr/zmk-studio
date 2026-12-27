export interface LayoutKeyGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  r?: number;
  rx?: number;
  ry?: number;
}

export interface LayoutBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

function rotatePoint(
  x: number,
  y: number,
  originX: number,
  originY: number,
  degrees: number,
) {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const dx = x - originX;
  const dy = y - originY;

  return {
    x: originX + dx * cos - dy * sin,
    y: originY + dx * sin + dy * cos,
  };
}

export function rotatedKeyCorners(key: LayoutKeyGeometry) {
  const originX = key.rx ?? key.x;
  const originY = key.ry ?? key.y;
  const rotation = key.r || 0;
  const corners = [
    { x: key.x, y: key.y },
    { x: key.x + key.width, y: key.y },
    { x: key.x, y: key.y + key.height },
    { x: key.x + key.width, y: key.y + key.height },
  ];

  if (!rotation) {
    return corners;
  }

  return corners.map((corner) =>
    rotatePoint(corner.x, corner.y, originX, originY, rotation),
  );
}

export function layoutBounds(positions: LayoutKeyGeometry[]): LayoutBounds {
  if (positions.length === 0) {
    return {
      minX: 0,
      minY: 0,
      maxX: 1,
      maxY: 1,
      width: 1,
      height: 1,
      centerX: 0.5,
      centerY: 0.5,
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const position of positions) {
    for (const corner of rotatedKeyCorners(position)) {
      minX = Math.min(minX, corner.x);
      minY = Math.min(minY, corner.y);
      maxX = Math.max(maxX, corner.x);
      maxY = Math.max(maxY, corner.y);
    }
  }

  const width = Math.max(maxX - minX, 0.01);
  const height = Math.max(maxY - minY, 0.01);

  return {
    minX,
    minY,
    maxX,
    maxY,
    width,
    height,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
  };
}
