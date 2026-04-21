const sharp = require('sharp');

const MAX_DIMENSION = 1024;

/**
 * Resize an image buffer so the longest edge is at most MAX_DIMENSION px,
 * auto-rotate via EXIF, and re-encode as JPEG. Preserves aspect ratio and
 * never upscales.
 *
 * @param {Buffer} buffer
 * @returns {Promise<{buffer: Buffer, mimeType: string, width: number, height: number, bytes: number}>}
 */
async function resizeImage(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new Error('resizeImage: a Buffer is required.');
  }

  const { data, info } = await sharp(buffer, { failOn: 'none' })
    .rotate()
    .resize({
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    mimeType: 'image/jpeg',
    width: info.width,
    height: info.height,
    bytes: data.length,
  };
}

function toDataUri(buffer, mimeType = 'image/jpeg') {
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
}

module.exports = { resizeImage, toDataUri, MAX_DIMENSION };
