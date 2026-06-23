import { defineMiddleware } from 'astro:middleware';

/** Starlight writes its dark theme into every page; this site has the light one alone */
export const onRequest = defineMiddleware(async (_, next) => {
  const page = await next();
  if (!page.headers.get('content-type')?.startsWith('text/html')) return page;
  const text = await page.text();
  return new Response(text.replace(/(<html[^>]*?) data-theme="dark"/, '$1 data-theme="light"'), page);
});
