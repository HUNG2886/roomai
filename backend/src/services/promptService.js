const SUPPORTED_STYLES = ['modern', 'minimalist', 'japanese', 'luxury'];

function buildPrompt(style) {
  const safeStyle = String(style || '').trim().toLowerCase();
  return (
    `Redesign this room to be more spacious and aesthetic, ` +
    `${safeStyle} interior design, improve furniture layout, ` +
    `realistic proportions, high quality, natural lighting`
  );
}

function buildNegativePrompt() {
  return [
    'lowres',
    'blurry',
    'bad anatomy',
    'bad proportions',
    'distorted',
    'deformed furniture',
    'watermark',
    'text',
    'logo',
    'extra windows',
    'cluttered',
  ].join(', ');
}

function isSupportedStyle(style) {
  return SUPPORTED_STYLES.includes(String(style || '').toLowerCase());
}

module.exports = {
  SUPPORTED_STYLES,
  buildPrompt,
  buildNegativePrompt,
  isSupportedStyle,
};
