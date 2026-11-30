// Loaded by native Node, outside Astro's temporary config module runner.
let loading;
exports.studioPreviewBridge = function (req, res, next) {
  if (!/^\/dev\/studio-preview\/?(?:\?|$)/.test(req.url ?? '')) return next();
  loading ??= import('./studio-preview.mjs').catch(error => {
    loading = undefined;
    throw error;
  });
  loading.then(({ studioPreviewMiddleware }) => {
    if (!res.destroyed) studioPreviewMiddleware(req, res, next);
  }).catch(error => {
    console.error('[luvich-studio] Preview initialization failed:', error);
    if (res.destroyed || res.writableEnded) return;
    if (res.headersSent) return next(error);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({error: 'Studio preview unavailable; see Terminal.'}));
  });
};
