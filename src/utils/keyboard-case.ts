import * as THREE from 'three'
import {
  layoutBounds,
  rotatedKeyCorners,
  type LayoutBounds,
  type LayoutKeyGeometry,
} from '@/utils/layout-bounds'

export const CASE_CLUSTER_GAP = 1.05
export const CASE_MARGIN = 0.42
export const CASE_PLATE_MARGIN = 0.2
export const CASE_HEIGHT = 0.5
export const CASE_PLATE_HEIGHT = 0.05
export const CASE_LIP = 0.11
export const CASE_CORNER_RADIUS = 0.2
export const CASE_KEY_BASE_Y = CASE_PLATE_HEIGHT

interface Point {
  x: number
  y: number
}

export interface KeyboardCaseCluster {
  keys: LayoutKeyGeometry[]
  hull: Point[]
  plateHull: Point[]
  bounds: LayoutBounds
}

function keyAabb(key: LayoutKeyGeometry) {
  const corners = rotatedKeyCorners(key)
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const corner of corners) {
    minX = Math.min(minX, corner.x)
    minY = Math.min(minY, corner.y)
    maxX = Math.max(maxX, corner.x)
    maxY = Math.max(maxY, corner.y)
  }

  return { minX, minY, maxX, maxY }
}

function keysAreNeighbors(
  a: LayoutKeyGeometry,
  b: LayoutKeyGeometry,
  gap: number,
) {
  const aa = keyAabb(a)
  const bb = keyAabb(b)
  const separatedX = aa.maxX + gap < bb.minX || bb.maxX + gap < aa.minX
  const separatedY = aa.maxY + gap < bb.minY || bb.maxY + gap < aa.minY
  return !separatedX && !separatedY
}

export function clusterLayoutKeys(
  positions: LayoutKeyGeometry[],
  gap = CASE_CLUSTER_GAP,
): LayoutKeyGeometry[][] {
  const parent = positions.map((_, index) => index)

  const find = (index: number): number => {
    if (parent[index] !== index) {
      parent[index] = find(parent[index])
    }
    return parent[index]
  }

  const union = (a: number, b: number) => {
    const rootA = find(a)
    const rootB = find(b)
    if (rootA !== rootB) {
      parent[rootB] = rootA
    }
  }

  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      if (keysAreNeighbors(positions[i], positions[j], gap)) {
        union(i, j)
      }
    }
  }

  const clusters = new Map<number, LayoutKeyGeometry[]>()
  for (let i = 0; i < positions.length; i++) {
    const root = find(i)
    const cluster = clusters.get(root)
    if (cluster) {
      cluster.push(positions[i])
    } else {
      clusters.set(root, [positions[i]])
    }
  }

  return [...clusters.values()]
}

function rectFromBounds(bounds: LayoutBounds, margin: number): Point[] {
  return [
    { x: bounds.minX - margin, y: bounds.minY - margin },
    { x: bounds.maxX + margin, y: bounds.minY - margin },
    { x: bounds.maxX + margin, y: bounds.maxY + margin },
    { x: bounds.minX - margin, y: bounds.maxY + margin },
  ]
}

export function buildKeyboardCases(
  positions: LayoutKeyGeometry[],
): KeyboardCaseCluster[] {
  return clusterLayoutKeys(positions).map((keys) => {
    const bounds = layoutBounds(keys)
    return {
      keys,
      hull: rectFromBounds(bounds, CASE_MARGIN),
      plateHull: rectFromBounds(bounds, CASE_PLATE_MARGIN),
      bounds,
    }
  })
}

function distance(a: Point, b: Point) {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

function normalize(x: number, y: number): Point {
  const length = Math.hypot(x, y) || 1
  return { x: x / length, y: y / length }
}

export function createRoundedHullShape(
  points: Point[],
  radius: number,
  centerX: number,
  centerY: number,
) {
  const shape = new THREE.Shape()

  if (points.length < 3) {
    shape.moveTo(-0.5, -0.5)
    shape.lineTo(0.5, -0.5)
    shape.lineTo(0.5, 0.5)
    shape.lineTo(-0.5, 0.5)
    shape.closePath()
    return shape
  }

  const corners = points.map((point, index) => {
    const prev = points[(index - 1 + points.length) % points.length]
    const next = points[(index + 1) % points.length]
    const toPrev = normalize(prev.x - point.x, prev.y - point.y)
    const toNext = normalize(next.x - point.x, next.y - point.y)
    const cornerRadius = Math.min(
      radius,
      distance(prev, point) / 2.2,
      distance(next, point) / 2.2,
    )

    return {
      start: {
        x: point.x + toPrev.x * cornerRadius,
        y: point.y + toPrev.y * cornerRadius,
      },
      corner: point,
      end: {
        x: point.x + toNext.x * cornerRadius,
        y: point.y + toNext.y * cornerRadius,
      },
    }
  })

  const sx = (point: Point) => point.x - centerX
  const sy = (point: Point) => point.y - centerY

  shape.moveTo(sx(corners[0].end), sy(corners[0].end))
  for (let i = 1; i <= corners.length; i++) {
    const corner = corners[i % corners.length]
    shape.lineTo(sx(corner.start), sy(corner.start))
    shape.quadraticCurveTo(
      sx(corner.corner),
      sy(corner.corner),
      sx(corner.end),
      sy(corner.end),
    )
  }
  shape.closePath()
  return shape
}

export function createCaseGeometry(
  points: Point[],
  depth: number,
  radius: number,
  centerX: number,
  centerY: number,
) {
  const shape = createRoundedHullShape(points, radius, centerX, centerY)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 8,
  })
  geometry.rotateX(Math.PI / 2)
  geometry.computeVertexNormals()
  return geometry
}
