export const REQUIRED_BANNER_WIDTH = 1200;
export const REQUIRED_BANNER_HEIGHT = 400;
export const MAX_BANNER_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_BANNER_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function parsePngDimensions(buffer) {
  if (buffer.length < 24) return null;
  const sig = buffer.subarray(0, 8);
  if (
    sig[0] !== 0x89 ||
    sig[1] !== 0x50 ||
    sig[2] !== 0x4e ||
    sig[3] !== 0x47 ||
    sig[4] !== 0x0d ||
    sig[5] !== 0x0a ||
    sig[6] !== 0x1a ||
    sig[7] !== 0x0a
  ) {
    return null;
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { width, height };
}

function parseJpegDimensions(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 3 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    // Skip padding FF bytes
    while (offset < buffer.length && buffer[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= buffer.length) break;

    const marker = buffer[offset];
    offset += 1;

    // Standalone markers without length
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      continue;
    }

    if (offset + 1 >= buffer.length) break;
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) {
      break;
    }

    // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isSof) {
      if (offset + 7 >= buffer.length) break;
      const height = buffer.readUInt16BE(offset + 3);
      const width = buffer.readUInt16BE(offset + 5);
      return { width, height };
    }

    offset += segmentLength;
  }

  return null;
}

function parseWebpDimensions(buffer) {
  if (buffer.length < 30) return null;
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }

  const chunkType = buffer.toString('ascii', 12, 16);

  if (chunkType === 'VP8X') {
    const width = 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16));
    const height = 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16));
    return { width, height };
  }

  if (chunkType === 'VP8L') {
    if (buffer.length < 25 || buffer[20] !== 0x2f) return null;
    const bits = buffer.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height };
  }

  if (chunkType === 'VP8 ') {
    if (buffer.length < 30) return null;
    if (buffer[23] !== 0x9d || buffer[24] !== 0x01 || buffer[25] !== 0x2a) return null;
    const width = buffer.readUInt16LE(26) & 0x3fff;
    const height = buffer.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }

  return null;
}

export function parseImageDimensions(buffer, mime) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return null;
  if (mime === 'image/png') return parsePngDimensions(buffer);
  if (mime === 'image/jpeg') return parseJpegDimensions(buffer);
  if (mime === 'image/webp') return parseWebpDimensions(buffer);
  return parsePngDimensions(buffer) || parseJpegDimensions(buffer) || parseWebpDimensions(buffer);
}

export function validateBannerDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.trim()) {
    return { ok: false, error: 'Banner image data is required.' };
  }

  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl.trim());
  if (!match) {
    return { ok: false, error: 'Unsupported image format. Allowed formats: JPG, PNG, WebP.' };
  }

  const rawMime = match[1].toLowerCase();
  const mime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  if (!ALLOWED_BANNER_MIMES.has(mime)) {
    return { ok: false, error: 'Unsupported image MIME type. Allowed: JPG, PNG, WebP.' };
  }

  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
  if (!buffer.length) {
    return { ok: false, error: 'Uploaded banner image is empty or corrupted.' };
  }

  if (buffer.length > MAX_BANNER_SIZE_BYTES) {
    const sizeMb = (buffer.length / (1024 * 1024)).toFixed(2);
    return {
      ok: false,
      error: `Banner image size is ${sizeMb} MB, which exceeds the 5 MB maximum limit.`,
    };
  }

  const dimensions = parseImageDimensions(buffer, mime);
  if (!dimensions || !dimensions.width || !dimensions.height) {
    return { ok: false, error: 'Unable to read image dimensions. Please upload a valid JPG, PNG, or WebP image.' };
  }

  if (dimensions.width !== REQUIRED_BANNER_WIDTH || dimensions.height !== REQUIRED_BANNER_HEIGHT) {
    return {
      ok: false,
      error: `Banner dimensions must be exactly ${REQUIRED_BANNER_WIDTH}×${REQUIRED_BANNER_HEIGHT} px (received ${dimensions.width}×${dimensions.height} px).`,
    };
  }

  return {
    ok: true,
    buffer,
    mime,
    width: dimensions.width,
    height: dimensions.height,
    sizeBytes: buffer.length,
  };
}
