const crypto = require('crypto');
const env = require('../config/env');
const logger = require('../utils/logger');
const { toDataUri } = require('./imageService');

/**
 * Abstract storage for input images.
 *
 * - STORAGE_DRIVER=memory  → return a data: URI (base64). Zero infra, but
 *   the payload travels through your server and through Replicate's HTTP
 *   request. Fine for small images and solo dev.
 *
 * - STORAGE_DRIVER=s3      → upload the resized buffer to S3 and return a
 *   public URL. More scalable and cheaper for large volumes. Requires the
 *   optional `@aws-sdk/client-s3` package.
 */

let s3Client = null;

function getS3() {
  if (env.STORAGE_DRIVER !== 's3') return null;
  if (s3Client) return s3Client;

  let S3Client;
  try {
    ({ S3Client } = require('@aws-sdk/client-s3'));
  } catch (_e) {
    throw new Error(
      'STORAGE_DRIVER=s3 requires @aws-sdk/client-s3. Install it: npm i @aws-sdk/client-s3'
    );
  }

  s3Client = new S3Client({
    region: env.S3_REGION || undefined,
    credentials:
      env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY
        ? {
            accessKeyId: env.S3_ACCESS_KEY_ID,
            secretAccessKey: env.S3_SECRET_ACCESS_KEY,
          }
        : undefined,
  });
  return s3Client;
}

/**
 * Store the (already resized) image buffer and return a URL Replicate can fetch.
 *
 * @param {Buffer} buffer
 * @param {string} mimeType
 * @returns {Promise<{ url: string, driver: 'memory' | 's3', key?: string }>}
 */
async function putImage(buffer, mimeType) {
  if (env.STORAGE_DRIVER !== 's3') {
    return { url: toDataUri(buffer, mimeType), driver: 'memory' };
  }

  if (!env.S3_BUCKET) {
    throw new Error('STORAGE_DRIVER=s3 but S3_BUCKET is not configured.');
  }

  const { PutObjectCommand } = require('@aws-sdk/client-s3');
  const ext = (mimeType.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
  const key = `roomai/inputs/${Date.now()}-${crypto
    .randomBytes(8)
    .toString('hex')}.${ext}`;

  const client = getS3();
  await client.send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
      ACL: 'public-read',
      CacheControl: 'public, max-age=604800, immutable',
    })
  );

  const base =
    env.S3_PUBLIC_BASE_URL ||
    `https://${env.S3_BUCKET}.s3.${env.S3_REGION}.amazonaws.com`;
  const url = `${base.replace(/\/+$/, '')}/${key}`;

  logger.info('Uploaded input image to S3', { key, bytes: buffer.length });
  return { url, driver: 's3', key };
}

module.exports = { putImage };
