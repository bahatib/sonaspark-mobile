const http = require('node:http');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Import .svg files as React components (icons exported from the Figma design).
config.transformer.babelTransformerPath = require.resolve('./svg-transformer.js');
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

// Development only: forward /api/v1/* from the Expo dev server to the SonaPark API on this
// computer. The phone then needs to reach only the dev server, so the app works the same
// over LAN, `--tunnel` and USB, without knowing this computer's IP address.
const API_PREFIX = '/api/v1';
const API_TARGET = { host: '127.0.0.1', port: Number(process.env.SONAPARK_API_PORT ?? 4000) };

config.server.enhanceMiddleware = (metroMiddleware) => (req, res, next) => {
  if (!req.url.startsWith(`${API_PREFIX}/`)) return metroMiddleware(req, res, next);

  const headers = { ...req.headers, host: `${API_TARGET.host}:${API_TARGET.port}` };
  const upstream = http.request({ ...API_TARGET, path: req.url, method: req.method, headers }, (response) => {
    res.writeHead(response.statusCode ?? 502, response.headers);
    response.pipe(res);
  });
  upstream.on('error', () => {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: `The SonaPark API is not running on port ${API_TARGET.port}. Start it with: cd api && npm start` }));
  });
  req.pipe(upstream);
};

module.exports = config;
