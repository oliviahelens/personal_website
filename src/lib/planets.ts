// Where the moon and the planets you can see without a telescope are at any
// moment, as seen from the earth. Everything here is in degrees, on the same
// map of the sky as the stars (J2000).
//
// The moon is near enough that where you stand shifts it, by up to a degree, so
// it also needs the point on that map straight over your head.

import returns from '../data/halley.json';

const rad = Math.PI / 180;
const cos = (d: number) => Math.cos(d * rad);
const sin = (d: number) => Math.sin(d * rad);

type Vector = [number, number, number];

// Orbits from JPL's "Approximate Positions of the Planets", good from 3000 BC to
// 3000 AD: size, eccentricity, tilt, mean longitude, perihelion and node, each
// followed by its change per century, then Jupiter's and Saturn's pull on each other.
const orbits: Record<string, number[]> = {
  Mercury: [0.38709843, 0, 0.20563661, 0.00002123, 7.00559432, -0.00590158, 252.25166724, 149472.67486623, 77.45771895, 0.15940013, 48.33961819, -0.12214182],
  Venus: [0.72332102, -0.00000026, 0.00676399, -0.00005107, 3.39777545, 0.00043494, 181.9797085, 58517.8156026, 131.76755713, 0.05679648, 76.67261496, -0.27274174],
  Earth: [1.00000018, -0.00000003, 0.01673163, -0.00003661, -0.00054346, -0.01337178, 100.46691572, 35999.37306329, 102.93005885, 0.3179526, -5.11260389, -0.24123856],
  Mars: [1.52371243, 0.00000097, 0.09336511, 0.00009149, 1.85181869, -0.00724757, -4.56813164, 19140.29934243, -23.91744784, 0.45223625, 49.71320984, -0.26852431],
  Jupiter: [5.20248019, -0.00002864, 0.0485359, 0.00018026, 1.29861416, -0.00322699, 34.33479152, 3034.90371757, 14.27495244, 0.18199196, 100.29282654, 0.13024619, -0.00012452, 0.0606406, -0.35635438, 38.35125],
  Saturn: [9.54149883, -0.00003065, 0.05550825, -0.00032044, 2.49424102, 0.00451969, 50.07571329, 1222.11494724, 92.86136063, 0.54179478, 113.63998702, -0.25015002, 0.00025899, -0.13434469, 0.87320147, 38.35125],
};

function around(name: string, t: number): Vector {
  const o = orbits[name];
  const [a, e, tilt, long, peri, node] = [0, 2, 4, 6, 8, 10].map((i) => o[i] + o[i + 1] * t);
  const [b, c, s, f] = o.length > 12 ? o.slice(12) : [0, 0, 0, 0];
  const mean = (((long - peri + b * t * t + c * cos(f * t) + s * sin(f * t)) % 360) + 360) % 360;
  let E = mean * rad; // Kepler's equation, by Newton's method
  for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - mean * rad) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e);
  const y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  return tilted(x, y, peri - node, node, tilt);
}

// From the plane of an orbit, with the perihelion along x, to that of the earth's.
function tilted(x: number, y: number, w: number, node: number, tilt: number): Vector {
  return [
    (cos(w) * cos(node) - sin(w) * sin(node) * cos(tilt)) * x + (-sin(w) * cos(node) - cos(w) * sin(node) * cos(tilt)) * y,
    (cos(w) * sin(node) + sin(w) * cos(node) * cos(tilt)) * x + (-sin(w) * sin(node) + cos(w) * cos(node) * cos(tilt)) * y,
    sin(w) * sin(tilt) * x + cos(w) * sin(tilt) * y,
  ];
}

// From the plane of the earth's orbit to right ascension and declination.
function onSky([x, y, z]: Vector): [number, number] {
  const Y = y * cos(23.43928) - z * sin(23.43928);
  const Z = y * sin(23.43928) + z * cos(23.43928);
  return [(Math.atan2(Y, x) / rad + 360) % 360, Math.atan2(Z, Math.hypot(x, Y)) / rad];
}

const arrow = ([ra, dec]: [number, number]): Vector => [cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec)];

// Centuries since 2000. The orbits keep perfect time and the turning earth does
// not, so clocks drift from them: a minute now, hours in antiquity.
function centuries(time: number) {
  const clock = (time / 86_400_000 - 10_957.5) / 36_525;
  return clock + (32 * (clock + 1.8) ** 2 - 20) / 86_400 / 36_525;
}

// Halley's comet, for the few months of each return when the eye can see it.
// The planets pull it about, so every return from the year 66 to 2134 has an orbit
// of its own: the Julian day it rounds the sun, how near, eccentricity, tilt,
// perihelion and node. They are the orbit of 1986 carried back and forward under
// that pull, with each return set to its recorded or predicted date.
export function halley(time: number) {
  const t = centuries(time);
  const day = t * 36_525 + 2_451_545;
  const n = returns.findIndex(([when]) => Math.abs(day - when) < 200);
  if (n < 0) return;
  const [when, q, e, tilt, w, node] = returns[n];
  const a = q / (1 - e);
  const mean = ((day - when) * 0.9856077 * rad) / a ** 1.5;
  let E = Math.cbrt(6 * mean);
  for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - mean) / (1 - e * Math.cos(E));
  const p = tilted(a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E), w, node, tilt);
  const earth = around('Earth', t);
  const far = Math.hypot(...p);
  const seen = (k: number) => onSky([p[0] * k - earth[0], p[1] * k - earth[1], p[2] * k - earth[2]]);
  // Brighter once the sun has warmed it than on the way in.
  const warmed = Math.max(0, Math.min(1, (day - when) / 20 + 0.5));
  const magnitude = 4.6 - 1.3 * warmed + 5 * Math.log10(Math.hypot(...p.map((v, i) => v - earth[i]))) + 10 * Math.log10(far);
  if (magnitude > 5.5) return;
  // The tail streams straight away from the sun, longest when nearest to it.
  const tail = Math.min(0.35, 0.22 / far ** 2) / far;
  const next = returns[n + 1];
  return {
    magnitude,
    tail: Array.from({ length: 61 }, (_, i) => seen(1 + (tail * i) / 60)),
    back: next && new Date((next[0] - 2_440_587.5) * 86_400_000).getUTCFullYear(),
  };
}

export function wanderers(time: number, overhead: [number, number]) {
  const t = centuries(time);
  const earth = around('Earth', t);
  const planets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].map((name) => {
    const p = around(name, t);
    return { name, at: onSky([p[0] - earth[0], p[1] - earth[1], p[2] - earth[2]]) };
  });

  // The moon, from the largest terms in Meeus's Astronomical Algorithms.
  const mean = 218.3164477 + (481267.88123421 - 0.0015786 * t) * t;
  const D = 297.8501921 + (445267.1114034 - 0.0018819 * t) * t;
  const M = 357.5291092 + (35999.0502909 - 0.0001536 * t) * t;
  const m = 134.9633964 + (477198.8675055 + 0.0087414 * t) * t;
  const F = 93.272095 + (483202.0175233 - 0.0036539 * t) * t;
  const long =
    mean + 6.289 * sin(m) + 1.274 * sin(2 * D - m) + 0.658 * sin(2 * D) + 0.214 * sin(2 * m) - 0.185 * sin(M) - 0.114 * sin(2 * F) +
    0.059 * sin(2 * D - 2 * m) + 0.057 * sin(2 * D - M - m) + 0.053 * sin(2 * D + m) + 0.046 * sin(2 * D - M) - 0.041 * sin(M - m);
  const lat = 5.128 * sin(F) + 0.281 * sin(m + F) + 0.278 * sin(m - F) + 0.173 * sin(2 * D - F) + 0.055 * sin(2 * D - m + F) + 0.046 * sin(2 * D - m - F);
  const long2000 = long - (1.396971 + 0.0003086 * t) * t;
  // How far away it is, in earth radii, and then the step from the earth's
  // middle to where you stand.
  const far = (385_001 - 20_905 * cos(m) - 3_699 * cos(2 * D - m) - 2_956 * cos(2 * D) - 570 * cos(2 * m)) / 6_378;
  const middle = onSky([cos(lat) * cos(long2000), cos(lat) * sin(long2000), sin(lat)]);
  const [x, y, z] = arrow(middle).map((v, i) => v * far - arrow(overhead)[i]);
  const sunLong = Math.atan2(-earth[1], -earth[0]) / rad;
  return {
    planets,
    sun: onSky([-earth[0], -earth[1], -earth[2]]),
    moon: [(Math.atan2(y, x) / rad + 360) % 360, Math.atan2(z, Math.hypot(x, y)) / rad] as [number, number],
    // How far the moon has gone around since it was new: 90 is first quarter, 180 full.
    phase: (((long2000 - sunLong) % 360) + 360) % 360,
  };
}

export function phaseName(phase: number) {
  const names = ['new', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full', 'waning gibbous', 'last quarter', 'waning crescent'];
  // The four exact phases last about a day; the others fill the week between.
  const quarter = Math.round(phase / 90);
  return Math.abs(phase - quarter * 90) < 7 ? names[(quarter * 2) % 8] : names[Math.floor(phase / 90) * 2 + 1];
}
