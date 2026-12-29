// The rules, in both versions. You pick a door, and all the others but one are opened:
// either by Monty, who knows where the car is and steers clear of it, or by you, who
// don't and can't.
export type Opener = 'monty' | 'you';

const any = (n: number) => Math.floor(Math.random() * n);
const besides = (door: number, n: number) => {
  const d = any(n - 1);
  return d < door ? d : d + 1;
};

export const hide = any;
// The one door left shut beside yours. To open all but one at random is to leave one at
// random, so a million games needn't open 98 million doors.
export const left = (by: Opener, n: number, car: number, pick: number) =>
  by === 'monty' && car !== pick ? car : besides(pick, n);

// Every game that counts answers for both players at once: when one wins the other loses.
export class Tally {
  tried = 0;
  games = 0; // that count: the car wasn't found too soon
  switched = 0; // of those, won by switching
  line: [games: number, share: number][] = [];
  #next = 1;

  // `won` is whether switching would have, or null if the car had already turned up.
  add(won: boolean | null) {
    this.tried++;
    if (won === null) return;
    this.games++;
    if (won) this.switched++;
    // Close enough together to look unbroken when each tenfold is as wide as the last.
    if (this.games < this.#next) return;
    this.line.push([this.games, this.switched / this.games]);
    this.#next = Math.max(this.games + 1, Math.ceil(this.games * 1.02));
  }

  play(by: Opener, n: number, times: number) {
    for (let i = 0; i < times; i++) {
      const [car, pick] = [any(n), any(n)];
      const other = left(by, n, car, pick);
      this.add(car === other ? true : car === pick ? false : null);
    }
  }
}
