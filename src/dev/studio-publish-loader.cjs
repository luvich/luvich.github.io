// Native lazy loading avoids using Vite's closed config module runner.
let loading;
exports.studioPublishBridge=(req,res,next)=>{
 if(!/^\/dev\/studio-publish\/?(?:\?|$)/.test(req.url??''))return next();
 loading??=import('./studio-publish.mjs').then(m=>m.createPublishingMiddleware()).catch(e=>{loading=undefined;throw e;});
 loading.then(fn=>fn(req,res,next)).catch(e=>{console.error('[luvich-publish]',e);if(!res.destroyed&&!res.writableEnded){res.statusCode=503;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'Publishing unavailable; see Terminal.'}));}});
};
