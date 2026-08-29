export function getAvatarDimensions(width: number, height: number, rotation: number): { width: number, height: number } {
  return Math.abs(rotation % 180) === 90 ? { width: height, height: width } : { width, height }
}

export function getAvatarCropBounds(width: number, height: number, rotation: number, zoom: number, previewSize: number): { maxX: number, maxY: number } {
  const dimensions = getAvatarDimensions(width, height, rotation)
  const scale = Math.max(previewSize / dimensions.width, previewSize / dimensions.height) * zoom
  return {
    maxX: Math.max(0, (dimensions.width * scale - previewSize) / 2),
    maxY: Math.max(0, (dimensions.height * scale - previewSize) / 2)
  }
}
