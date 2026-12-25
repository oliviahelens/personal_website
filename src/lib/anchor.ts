// An anchor drawn in pen, as if by the clumsy hand of a child: the one picture in
// Borges's story that the narrator is told to look at well. It stands in a square
// from -1 to 1.
type Point = [x: number, y: number];

export function anchor(pen: CanvasRenderingContext2D, x: number, y: number, half: number, ink: string, chance: () => number) {
  // Every stroke wavers, and none goes quite where it was meant to.
  const stroke = (points: Point[], heavy = 1) => {
    const [p, q] = [chance() * 7, chance() * 7];
    const slip = [(chance() - 0.5) * 0.035, (chance() - 0.5) * 0.035];
    let far = 0;
    pen.lineWidth = Math.max(0.9, half * 0.034) * heavy;
    pen.beginPath();
    points.forEach(([u, v], i) => {
      if (i) far += Math.hypot(u - points[i - 1][0], v - points[i - 1][1]);
      const waver = 0.013;
      pen.lineTo(
        x + (u + slip[0] + waver * (Math.sin(far * 9 + p) + 0.6 * Math.sin(far * 23 + q))) * half,
        y + (v + slip[1] + waver * (Math.cos(far * 8 + q) + 0.6 * Math.sin(far * 21 + p))) * half,
      );
    });
    pen.stroke();
  };
  const along = (at: (t: number) => Point, n = 40) => Array.from({ length: n + 1 }, (_, i) => at(i / n));
  const straight = ([a, b]: Point, [c, d]: Point, bow = 0) => along((t) => [a + (c - a) * t + bow * Math.sin(t * Math.PI), b + (d - b) * t]);
  const bend = ([a, b]: Point, [m, n]: Point, [c, d]: Point) =>
    along((t) => [(1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * c, (1 - t) ** 2 * b + 2 * t * (1 - t) * n + t * t * d]);

  pen.save();
  pen.lineCap = pen.lineJoin = 'round';
  pen.strokeStyle = ink;
  // The ring overshoots where it began.
  stroke(along((t) => [0.03 + Math.cos(t * 6.9 - 2) * (0.135 + t * 0.03), -0.78 + Math.sin(t * 6.9 - 2) * (0.14 + t * 0.012)]));
  // The shank, gone over a second time.
  stroke(straight([0.02, -0.62], [-0.03, 0.83], 0.035), 1.15);
  stroke(straight([0.05, -0.55], [0, 0.5], 0.01), 0.8);
  stroke(straight([-0.4, -0.37], [0.44, -0.47]), 1.1);
  // The arms were done one at a time, and do not match.
  stroke(bend([-0.72, 0.24], [-0.6, 0.86], [0.01, 0.84]), 1.1);
  stroke(bend([-0.06, 0.88], [0.56, 0.84], [0.68, 0.3]), 1.1);
  stroke([...straight([-0.88, 0.42], [-0.73, 0.14]), ...straight([-0.73, 0.14], [-0.5, 0.36])]);
  stroke([...straight([0.46, 0.37], [0.71, 0.16]), ...straight([0.71, 0.16], [0.82, 0.5])]);
  pen.restore();
}
