const upstream = require('react-native-svg-transformer/expo');

// Figma exports carry a web-only inline style that React Native rejects; drop it at build time
// so the .svg files in assets/ stay exactly as exported.
module.exports.transform = ({ src, filename, ...rest }) => {
  const source = filename.endsWith('.svg') ? src.replace(/\sstyle="display:\s*block;?"/g, '') : src;
  return upstream.transform({ src: source, filename, ...rest });
};
