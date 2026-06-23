import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface Place {
  file: string;
  item?: string | string[];
  from?: string;
  to?: string;
}

type Range = [number, number];

const depth = (line: string) => line.length - line.trimStart().length;
const count = (line: string, mark: string) => line.split(mark).length - 1;
const open = (line: string, text: string) =>
  [line.trimStart(), line.trimStart().replace(/^pub(\([^)]*\))? /, '')].some(
    (start) => start.startsWith(text) && !/^\w\w/.test(text.slice(-1) + (start[text.length] ?? '')),
  );

function hits(lines: string[], text: string, [low, high]: Range) {
  const found = [];
  for (let at = low; at <= high; at++) if (open(lines[at], text)) found.push(at);
  return found;
}

function one(lines: string[], text: string, range: Range) {
  const found = hits(lines, text, range);
  if (found.length !== 1) throw new Error(`"${text}": ${found.length} places, not one`);
  return found[0];
}

function last(lines: string[], start: number) {
  const base = depth(lines[start]);
  let raw = 0;
  for (let at = start; at < lines.length; at++) {
    raw += count(lines[at], 'r#"') - count(lines[at], '"#');
    if (raw > 0 || /^\s*(#\[.*|\)?)\]$/.test(lines[at])) continue;
    let next = at + 1;
    while (next < lines.length && !lines[next].trim()) next++;
    if (next === lines.length || depth(lines[next]) < base) return at;
    if (depth(lines[next]) === base && !/^\s*([)}\]{>|]|where\b)/.test(lines[next])) return at;
  }
  return lines.length - 1;
}

function first(lines: string[], start: number) {
  const base = depth(lines[start]);
  let at = start;
  while (at > 0 && depth(lines[at - 1]) === base && /\]$/.test(lines[at - 1])) {
    let top = at - 1;
    while (top > 0 && !(depth(lines[top]) === base && open(lines[top], '#['))) top--;
    if (!open(lines[top], '#[')) break;
    at = top;
  }
  return at;
}

function item(lines: string[], path: string): Range {
  let range: Range = [0, lines.length - 1];
  for (const step of path.split(' > ')) {
    const at = one(lines, step, range);
    range = [at, last(lines, at)];
  }
  return [first(lines, range[0]), range[1]];
}

function text(lines: string[], [low, high]: Range) {
  const part = lines.slice(low, high + 1);
  const base = Math.min(...part.filter((line) => line.trim()).map(depth));
  return part.map((line) => line.slice(base)).join('\n').trim();
}

export function read({ file, item: path, from, to }: Place) {
  try {
    const lines = readFileSync(resolve(file.startsWith('data/') ? 'src' : 'sources', file), 'utf8').trimEnd().split('\n');
    const whole: Range = [0, lines.length - 1];
    if (!from) {
      const paths = path ? [path].flat() : [];
      return paths.length ? paths.map((one) => text(lines, item(lines, one))).join('\n\n') : text(lines, whole);
    }
    const range = path ? item(lines, [path].flat()[0]) : whole;
    const start = one(lines, from, range);
    const end = to ? hits(lines, to, [start, range[1]])[0] : start;
    if (end === undefined) throw new Error(`"${to}": not behind "${from}"`);
    return text(lines, [start, last(lines, end)]);
  } catch (cause) {
    throw new Error(`${file}: ${(cause as Error).message}`);
  }
}
