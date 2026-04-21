/**
 * Replicate model registry.
 *
 * Each entry maps a human-readable model key (e.g. "adirik/interior-design")
 * to a concrete version hash + a `buildInput` function that transforms a
 * generic { image, prompt, negativePrompt } payload into the specific
 * `input` object that model expects.
 *
 * Add new models here — no other code needs to change.
 *
 * You can also pass a raw 64-char hex version hash directly via
 * REPLICATE_MODEL_VERSION; it will be used with a generic builder.
 */

const models = {
  'adirik/interior-design': {
    version:
      '76604baddc85b1b4616e1c6475eca080da339c8875bd4996705440484a6eac38',
    buildInput: ({ image, prompt, negativePrompt }) => ({
      image,
      prompt,
      negative_prompt: negativePrompt,
      num_inference_steps: 30,
      guidance_scale: 9,
      prompt_strength: 0.8,
    }),
  },

  'stability-ai/stable-diffusion-img2img': {
    version:
      '15a3689ee13b0d2616e98820eca31d4c3abcd36672df6afce5cb6feb1d66087d',
    buildInput: ({ image, prompt, negativePrompt }) => ({
      image,
      prompt,
      negative_prompt: negativePrompt,
      prompt_strength: 0.65,
      num_inference_steps: 30,
      guidance_scale: 7.5,
    }),
  },

  'jagilley/controlnet-hough': {
    version:
      '854e8727697a057c525cdb45ab037f64ecca770a1769cc52287c2e56472a247b',
    buildInput: ({ image, prompt, negativePrompt }) => ({
      image,
      prompt,
      a_prompt: 'best quality, extremely detailed, photo-realistic',
      n_prompt: negativePrompt,
      num_samples: '1',
      image_resolution: '768',
      ddim_steps: 30,
      scale: 9,
    }),
  },
};

const VERSION_HASH_RE = /^[a-f0-9]{64}$/i;

function genericBuildInput({ image, prompt, negativePrompt }) {
  return { image, prompt, negative_prompt: negativePrompt };
}

function resolveModel(identifier) {
  if (!identifier) {
    throw new Error('REPLICATE_MODEL_VERSION is empty.');
  }
  if (VERSION_HASH_RE.test(identifier)) {
    return { version: identifier, buildInput: genericBuildInput };
  }
  const cfg = models[identifier];
  if (!cfg) {
    throw new Error(
      `Unknown Replicate model "${identifier}". Add it to modelRegistry.js ` +
        'or set REPLICATE_MODEL_VERSION to a 64-char version hash.'
    );
  }
  return cfg;
}

module.exports = { models, resolveModel };
