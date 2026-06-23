import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** labels and titles that end with a full stop; paragraphs and code aside */
export function stops(html) {
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<head>.*?<\/head>|<(script|style|pre)\b.*?<\/\1>/gs, '');
  return [...main.matchAll(/>([^<>]*[\p{L}\p{N})])\.\s*<\/(?:h\d|li|td|th|span|text|a|b|i|strong|figcaption|div)>/gu)].map(([, text]) => text.trim());
}

export default {
  name: 'no full stops',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const root = fileURLToPath(dir);
      const found = readdirSync(root, { recursive: true })
        .filter((file) => file.endsWith('.html'))
        .flatMap((file) => stops(readFileSync(root + file, 'utf8')).map((text) => `${file}: "${text}."`));
      if (found.length) throw new Error(`a full stop behind a label:\n${found.join('\n')}`);
    },
  },
};
