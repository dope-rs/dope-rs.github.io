import { InlineStyleAnnotation } from '@expressive-code/core';
import paper from './src/code.json' with { type: 'json' };

/** `async` and `.await` are the strongest words of a snippet */
const wait = {
  name: 'async and await',
  hooks: {
    postprocessAnalyzedCode({ codeBlock }) {
      if (codeBlock.language !== 'rust') return;
      for (const line of codeBlock.getLines()) {
        for (const { index, 0: word } of line.text.matchAll(/\basync\b(?= fn| move| \{)|(?<=\.)await\b/g)) {
          const inlineRange = { columnStart: index, columnEnd: index + word.length };
          line.addAnnotation(new InlineStyleAnnotation({ inlineRange, color: '#16110f', bold: true, renderPhase: 'latest' }));
        }
      }
    },
  },
};

export default {
  themes: [paper],
  plugins: [wait],
  // an error points with its columns
  defaultProps: { wrap: true, overridesByLang: { text: { wrap: false } } },
  styleOverrides: {
    borderColor: 'var(--sl-color-gray-5)',
    borderRadius: '0px',
    codeBackground: 'var(--sl-color-gray-7)',
    frames: { shadowColor: 'transparent' },
  },
};
