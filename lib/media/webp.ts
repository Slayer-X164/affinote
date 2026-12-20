// Check the RIFF container and intrinsic dimensions, including lossless WebP
// and transparent WebP (VP8X + ALPH). Never accept animations or extra frames.
export function validWebP(bytes: ArrayBuffer, thumbnail: boolean) {
  const b = Buffer.from(bytes);
  if (
    b.length < 30 ||
    b.toString("latin1", 0, 4) !== "RIFF" ||
    b.readUInt32LE(4) + 8 !== b.length ||
    b.toString("latin1", 8, 12) !== "WEBP"
  )
    return false;
  let width = 0,
    height = 0,
    canvasWidth = 0,
    canvasHeight = 0;
  for (let pos = 12; pos < b.length;) {
    if (pos + 8 > b.length) return false;
    const kind = b.toString("latin1", pos, pos + 4),
      size = b.readUInt32LE(pos + 4),
      start = pos + 8;
    if (!size || start + size + (size % 2) > b.length) return false;
    if (kind === "VP8X" && pos === 12 && size === 10 && !(b[start] & 2)) {
      canvasWidth = b.readUIntLE(start + 4, 3) + 1;
      canvasHeight = b.readUIntLE(start + 7, 3) + 1;
    } else if (
      kind === "VP8 " &&
      !width &&
      size > 10 &&
      b.readUIntLE(start + 3, 3) === 0x2a019d
    ) {
      width = b.readUInt16LE(start + 6) & 0x3fff;
      height = b.readUInt16LE(start + 8) & 0x3fff;
    } else if (kind === "VP8L" && !width && size > 5 && b[start] === 0x2f) {
      const d = b.readUInt32LE(start + 1);
      width = (d & 0x3fff) + 1;
      height = ((d >>> 14) & 0x3fff) + 1;
    } else if (!["ALPH", "ICCP", "EXIF", "XMP "].includes(kind)) return false;
    pos = start + size + (size % 2);
  }
  if (canvasWidth && (canvasWidth !== width || canvasHeight !== height))
    return false;
  return thumbnail
    ? width === 126 && height === 81
    : width > 0 && height > 0 && width <= 1920 && height <= 1920;
}
