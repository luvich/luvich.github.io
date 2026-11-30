import { createRequire as createStudioRequire } from 'node:module';
// This route is deliberately outside src/pages: never emit the hub in production.
export default function luvichDeveloperHub() {
  return {
    name: 'luvich-developer-hub',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command === 'dev') {
          injectRoute({ pattern: '/dev', entrypoint: new URL('./DeveloperHub.astro', import.meta.url) });
          injectRoute({ pattern: '/dev/studio', entrypoint: new URL('./Studio.astro', import.meta.url) });
          injectRoute({ pattern: '/dev/components', entrypoint: new URL('./ComponentLibrary.astro', import.meta.url) });
          for (const kind of ['math', 'literature', 'interactive']) {
            injectRoute({ pattern: `/garden/${kind}-preview`, entrypoint: new URL(`./previews/${kind}-preview.astro`, import.meta.url) });
          }
        }
      },
      'astro:server:setup': ({server}) => {
        const require = createStudioRequire(import.meta.url);
        const { studioPreviewBridge } = require('./studio-preview-loader.cjs');
        server.middlewares.use(studioPreviewBridge);
        const { createMediaMiddleware } = require('./studio-media.cjs');
        server.middlewares.use(createMediaMiddleware());
        const { studioPublishBridge } = require('./studio-publish-loader.cjs');
        server.middlewares.use(studioPublishBridge);
      },
    },
  };
}
