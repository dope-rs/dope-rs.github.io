import measured from './data/cycles.json';

export type Side = keyof typeof measured.columns;
export type Whose = 'library' | 'sqlite';

export interface Step {
  key: string;
  whose: Whose;
  /** on SQLite's thread */
  away: boolean;
  cycles: number;
}

export const { processor, kernel, versions } = measured.about;
export const count = (n: number) => n.toLocaleString('en');
export const sum = (steps: Step[]) => steps.reduce((all, { cycles }) => all + cycles, 0);

const steps = Object.fromEntries(
  Object.entries(measured.columns).map(([side, { whole, user, kernel, lines }]) => {
    const all = lines.map((line) => ({ ...line, whose: line.whose as Whose }));
    if (user + kernel !== whole || sum(all) !== whole || lines.some((line) => line.user + line.kernel !== line.cycles)) {
      throw new Error(`cycles.json: ${side}: its parts are not its whole, ${whole}`);
    }
    return [side, all];
  }),
) as Record<Side, Step[]>;

export const spent = (side: Side, whose?: Whose) => sum(steps[side].filter((step) => !whose || step.whose === whose));

/** the steps of a side by their keys; `done` asks that a drawing took every step once, and no other */
export function taker(side: Side) {
  const used: string[] = [];
  return {
    take(key: string) {
      const found = steps[side].find((step) => step.key === key);
      if (!found) throw new Error(`cycles.json: ${side}: no "${key}"`);
      used.push(key);
      return found;
    },
    done() {
      const all = steps[side].map(({ key }) => key);
      if (used.sort().join() !== all.sort().join()) throw new Error(`${side}: the page has the steps ${used}, not ${all}`);
    },
  };
}
