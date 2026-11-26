// Keep each icon's ids unique: several icons render on one screen, and on web
// duplicate clip-path/mask ids across inline SVGs would clip the wrong icon.
module.exports = {
  native: true,
  svgoConfig: {
    plugins: [
      { name: 'preset-default', params: { overrides: { removeViewBox: false, cleanupIds: false, inlineStyles: { onlyMatchedOnce: false } } } },
      'prefixIds',
    ],
  },
};
