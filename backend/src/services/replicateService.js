const axios = require('axios');
const env = require('../config/env');
const logger = require('../utils/logger');
const { resolveModel } = require('../config/modelRegistry');

const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 180_000;

function getToken() {
  if (!env.REPLICATE_API_TOKEN) {
    const err = new Error('REPLICATE_API_TOKEN is not configured.');
    err.status = 500;
    throw err;
  }
  return env.REPLICATE_API_TOKEN;
}

async function createPrediction({ imageUrl, prompt, negativePrompt }) {
  const model = resolveModel(env.REPLICATE_MODEL_VERSION);
  const input = model.buildInput({
    image: imageUrl,
    prompt,
    negativePrompt,
  });

  const payload = { version: model.version, input };
  logger.debug('Replicate: creating prediction', {
    model: env.REPLICATE_MODEL_VERSION,
    version: model.version,
  });

  const { data } = await axios.post(REPLICATE_API_URL, payload, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      'Content-Type': 'application/json',
    },
    timeout: 30_000,
  });
  return data;
}

async function pollPrediction(getUrl) {
  const token = getToken();
  const start = Date.now();

  // eslint-disable-next-line no-constant-condition
  while (true) {
    if (Date.now() - start > POLL_TIMEOUT_MS) {
      const err = new Error('Replicate prediction timed out');
      err.status = 504;
      throw err;
    }

    const { data } = await axios.get(getUrl, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15_000,
    });

    if (data.status === 'succeeded') return data;
    if (data.status === 'failed' || data.status === 'canceled') {
      const err = new Error(
        `Replicate prediction ${data.status}: ${data.error || 'unknown error'}`
      );
      err.status = 502;
      throw err;
    }

    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }
}

function extractImageUrl(output) {
  if (!output) return null;
  if (typeof output === 'string') return output;
  if (Array.isArray(output)) {
    for (let i = output.length - 1; i >= 0; i -= 1) {
      if (typeof output[i] === 'string') return output[i];
    }
    return null;
  }
  if (typeof output === 'object') {
    if (typeof output.image === 'string') return output.image;
    if (Array.isArray(output.images) && output.images.length) {
      return output.images[output.images.length - 1];
    }
  }
  return null;
}

function wrapApiError(err, fallback) {
  if (err.response) {
    const { status, data } = err.response;
    const msg =
      (data && (data.detail || data.error || data.title)) ||
      err.message ||
      fallback;
    logger.error('Replicate API error', { status, msg });
    const e = new Error(`${fallback}: ${msg}`);
    e.status = status >= 400 && status < 600 ? status : 502;
    return e;
  }
  if (err.code === 'ECONNABORTED') {
    const e = new Error(`${fallback}: request timed out`);
    e.status = 504;
    return e;
  }
  const e = new Error(`${fallback}: ${err.message}`);
  e.status = err.status || 502;
  return e;
}

async function generateRoomImage({ imageUrl, prompt, negativePrompt }) {
  let initial;
  try {
    initial = await createPrediction({ imageUrl, prompt, negativePrompt });
  } catch (err) {
    throw wrapApiError(err, 'Failed to create Replicate prediction');
  }

  const getUrl = initial?.urls?.get;
  if (!getUrl) {
    const err = new Error(
      'Replicate did not return a prediction URL. Check REPLICATE_MODEL_VERSION.'
    );
    err.status = 502;
    throw err;
  }

  let final;
  try {
    final =
      initial.status === 'succeeded' ? initial : await pollPrediction(getUrl);
  } catch (err) {
    throw wrapApiError(err, 'Failed to poll Replicate prediction');
  }

  const outUrl = extractImageUrl(final.output);
  if (!outUrl) {
    const err = new Error('Replicate returned no image output.');
    err.status = 502;
    throw err;
  }

  return {
    imageUrl: outUrl,
    predictionId: final.id,
    model: final.model,
    version: final.version,
  };
}

module.exports = { generateRoomImage, extractImageUrl };
