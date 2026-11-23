import * as THREE from 'three';
import {
  boardBody,
  door,
  lanternPost,
  meadow,
  off,
  person,
  rand,
  reseed,
  shingleGable,
  shrub,
  stoneBody,
  tone,
  wbox,
  window4,
  wround,
} from './diorama';
import { boat, cropBed, dog, waterSheet } from './dioramaProps';
import { bench, flowerBed } from './civicDiorama';
import { signboard, timberDark } from './industryKit';
import { windows4 } from './miningDiorama';
import { type Lot, type Recipes } from './lot';

// Nature group expansion: fifteen gardens, groves and wild places drawn at the shared civic
// tile scale (0.77 units a tile).

const grass = '#79a24a';
const water = '#4f93b0';
const stone = '#a8a296';
const coats = ['#c84a3a', '#3a5a7a', '#5a6a4a', '#8a5a3a', '#6a3a5a', '#2f6f9a', '#d8a832'];
const blooms = ['#d84a6a', '#e8c84a', '#8a6ab8', '#f2efe6', '#e8843a', '#d86ab8'];

// ---------------------------------------------------------------------------------------------
// Local kit
// ---------------------------------------------------------------------------------------------

function lawn(l: Lot, seed: string, color = grass, tufts = 30): void {
  reseed(seed);
  meadow(l, color, tufts);
}

function visitors(l: Lot, pts: readonly (readonly [number, number])[]): void {
  pts.forEach(([x, z], i) =>
    person(l, x, z, 0.036, coats[i % coats.length]!, i % 2 ? '#2c2c2e' : '#8a6a3a'),
  );
}

/** Broadleaf tree: trunk and two overlapping crowns. */
function broadleaf(l: Lot, x: number, z: number, h: number, color = '#4f8a3a'): void {
  wround(l, x, z, h * 0.04, h * 0.055, 0.03, h * 0.45, '#5b4330', 6);
  l.shape(new THREE.SphereGeometry(h * 0.3, 10, 8), tone(color, 0.1), x, z, 0.03 + h * 0.68);
  l.shape(
    new THREE.SphereGeometry(h * 0.2, 8, 6),
    tone(color, 0.12),
    ...off(l, x, z, h * 0.12, h * 0.08),
    0.03 + h * 0.85,
  );
}

/** Conifer, optionally snow-tipped. */
function conifer(l: Lot, x: number, z: number, h: number, snowy = false): void {
  wround(l, x, z, h * 0.03, h * 0.045, 0.03, h * 0.25, '#5b4330', 6);
  for (let i = 0; i < 3; i++) {
    const r = h * (0.24 - i * 0.06);
    const y = 0.03 + h * (0.2 + i * 0.22);
    l.shape(new THREE.ConeGeometry(r, h * 0.36, 8), tone('#3f6a3a', 0.08), x, z, y + h * 0.18);
    if (snowy)
      l.shape(new THREE.ConeGeometry(r * 0.55, h * 0.16, 8), '#eef3f4', x, z, y + h * 0.29);
  }
}

/** A clump of bamboo culms with leaf tufts. */
function bamboo(l: Lot, x: number, z: number, h: number, n = 7): void {
  for (let i = 0; i < n; i++) {
    const [cx, cz] = off(l, x, z, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.06);
    const hh = h * (0.7 + rand() * 0.3);
    l.beam(
      [cx, 0.03, cz],
      [cx + (rand() - 0.5) * 0.02, 0.03 + hh, cz + (rand() - 0.5) * 0.02],
      0.006,
      tone('#8ab04a', 0.08),
    );
    for (let k = 1; k < 4; k++)
      wround(l, cx, cz, 0.0045, 0.0045, 0.03 + (hh * k) / 4, 0.002, '#5a7a2a', 6);
    l.shape(
      new THREE.SphereGeometry(0.02, 6, 4).scale(1.4, 0.5, 1.4),
      tone('#5f9a3a', 0.1),
      cx,
      cz,
      0.03 + hh,
    );
  }
}

/** Pond: stone rim, water, lily pads and blossoms. */
function pond(
  l: Lot,
  x: number,
  z: number,
  rx: number,
  rz: number,
  lilies = 8,
  lotus = false,
): void {
  const rim = new THREE.CylinderGeometry(1, 1, 0.012, 24).scale(rx + 0.01, 1, rz + 0.01);
  l.shape(rim, stone, x, z, 0.034);
  const sheet = new THREE.CylinderGeometry(1, 1, 0.004, 24).scale(rx, 1, rz);
  l.shape(sheet, water, x, z, 0.04, 0.15);
  for (let i = 0; i < lilies; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.3 + rand() * 0.6;
    const [px, pz] = off(l, x, z, Math.cos(a) * rx * r, Math.sin(a) * rz * r);
    wround(l, px, pz, 0.012, 0.012, 0.042, 0.002, '#4f8a3a', 8);
    if (lotus || i % 3 === 0)
      l.shape(
        new THREE.ConeGeometry(0.008, 0.014, 6).rotateX(Math.PI),
        lotus ? '#e98caa' : '#f2efe6',
        px,
        pz,
        0.054,
      );
  }
}

/** Arched timber footbridge along x. */
function footbridge(l: Lot, x: number, z: number, len: number, color = '#b4613f'): void {
  for (let i = 0; i < 8; i++) {
    const t = i / 7 - 0.5;
    const y = 0.05 + 0.03 * (1 - 4 * t * t);
    wbox(l, ...off(l, x, z, t * len, 0), y, len / 7.5, 0.006, 0.05, '#8a6a48');
    for (const s of [-1, 1])
      wbox(l, ...off(l, x, z, t * len, s * 0.024), y, 0.004, 0.03, 0.004, color);
  }
  for (const s of [-1, 1])
    l.beam(
      [x - len / 2 / l.spanX, 0.08, z + (s * 0.024) / l.spanZ],
      [x + len / 2 / l.spanX, 0.08, z + (s * 0.024) / l.spanZ],
      0.005,
      color,
    );
}

function rocks(l: Lot, x: number, z: number, n: number, size: number, color = stone): void {
  for (let i = 0; i < n; i++) {
    const g = new THREE.DodecahedronGeometry(size * (0.6 + rand() * 0.6), 0).scale(1, 0.7, 1);
    l.shape(
      g,
      tone(color, 0.12),
      ...off(l, x, z, (rand() - 0.5) * size * 4, (rand() - 0.5) * size * 4),
      0.03 + size * 0.3,
    );
  }
}

function gravelPath(
  l: Lot,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  w = 0.05,
  color = '#c9bfa6',
): void {
  const len = Math.hypot((x1 - x0) * l.spanX, (z1 - z0) * l.spanZ);
  const ry = -Math.atan2((z1 - z0) * l.spanZ, (x1 - x0) * l.spanX);
  wbox(l, (x0 + x1) / 2, (z0 + z1) / 2, 0.03, len, 0.006, w, color, ry);
}

function flowers(
  l: Lot,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  n: number,
  palette = blooms,
): void {
  for (let i = 0; i < n; i++)
    shrub(
      l,
      x0 + rand() * (x1 - x0),
      z0 + rand() * (z1 - z0),
      0.008 + rand() * 0.006,
      palette[i % palette.length],
    );
}

function butterfly(l: Lot, x: number, z: number, y: number, color: string): void {
  for (const s of [-1, 1]) {
    const w = new THREE.CircleGeometry(0.008, 6).rotateX(-Math.PI / 2 + s * 0.6);
    l.shape(w, color, ...off(l, x, z, s * 0.006, 0), y, 0.3);
  }
}

function bird(l: Lot, x: number, z: number, y: number, color = '#3a3a3c'): void {
  wbox(l, x, z, y, 0.012, 0.007, 0.007, color);
  for (const s of [-1, 1])
    wbox(l, ...off(l, x, z, 0, s * 0.008), y + 0.004, 0.008, 0.002, 0.012, color, 0, s * 0.4);
}

function picnicBlanket(l: Lot, x: number, z: number, color: string, ry = 0): void {
  wbox(l, x, z, 0.03, 0.06, 0.003, 0.05, color, ry);
  for (let i = 0; i < 3; i++)
    wbox(l, ...off(l, x, z, -0.02 + i * 0.02, 0), 0.0335, 0.004, 0.001, 0.05, '#f2efe6', ry);
  wbox(l, ...off(l, x, z, 0.012, 0.01), 0.033, 0.02, 0.014, 0.014, '#a07a4a', ry);
}

/** Wooden boardwalk along x with railings. */
function boardwalk(l: Lot, x0: number, x1: number, z: number, y = 0.05): void {
  const len = (x1 - x0) * l.spanX;
  const n = Math.max(4, Math.round(len / 0.03));
  for (let i = 0; i < n; i++)
    wbox(
      l,
      x0 + ((i + 0.5) / n) * (x1 - x0),
      z,
      y,
      len / n - 0.003,
      0.006,
      0.07,
      tone('#9a7a52', 0.08),
    );
  for (let i = 0; i <= Math.round(len / 0.1); i++) {
    const px = x0 + (i / Math.round(len / 0.1)) * (x1 - x0);
    for (const s of [-1, 1])
      wbox(l, ...off(l, px, z, 0, s * 0.036), 0.02, 0.006, y + 0.03, 0.006, '#6b4a2c');
  }
  for (const s of [-1, 1])
    l.beam(
      [x0, y + 0.03, z + (s * 0.036) / l.spanZ],
      [x1, y + 0.03, z + (s * 0.036) / l.spanZ],
      0.004,
      '#6b4a2c',
    );
}

export const natureDiorama: Recipes = {
  lotus_pond(l) {
    lawn(l, 'lotus_pond');
    pond(l, 0.5, 0.46, 0.5, 0.42, 22, true);
    footbridge(l, 0.5, 0.46, 0.5);
    // A small pavilion on the bank, willows, benches and visitors.
    const px = 0.86;
    const pz = 0.16;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as const)
      wround(l, ...off(l, px, pz, a * 0.05, b * 0.05), 0.006, 0.006, 0.03, 0.11, '#b4613f', 6);
    l.shape(new THREE.ConeGeometry(0.1, 0.06, 4).rotateY(Math.PI / 4), '#4d5a66', px, pz, 0.17);
    for (const [x, z] of [
      [0.1, 0.12],
      [0.1, 0.86],
      [0.9, 0.86],
    ] as const) {
      // Weeping willow: a rounded crown with curtains of hanging fronds round its rim.
      wround(l, x, z, 0.012, 0.016, 0.03, 0.18, '#5b4330', 6);
      l.shape(new THREE.SphereGeometry(0.08, 10, 8).scale(1, 0.7, 1), '#7aa85a', x, z, 0.22);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        wbox(
          l,
          ...off(l, x, z, Math.cos(a) * 0.07, Math.sin(a) * 0.07),
          0.09,
          0.012,
          0.12,
          0.012,
          tone('#8ab85a', 0.08),
          a,
        );
      }
    }
    bench(l, 0.3, 0.94, 0);
    bench(l, 0.7, 0.94, 0);
    visitors(l, [
      [0.44, 0.46],
      [0.84, 0.24],
      [0.3, 0.88],
    ]);
    lanternPost(l, 0.5, 0.94, 0.12);
  },

  zen_rock_garden(l) {
    lawn(l, 'zen_rock_garden', '#6f9a4a', 8);
    wbox(l, 0.5, 0.5, 0.03, 0.7, 0.01, 0.7, '#e9e4d6');
    for (let i = 0; i < 14; i++)
      wbox(l, 0.5, 0.08 + i * 0.06, 0.0405, 0.68, 0.002, 0.004, '#cfc8b4');
    for (const [x, z, s] of [
      [0.32, 0.36, 0.05],
      [0.62, 0.62, 0.04],
      [0.7, 0.28, 0.03],
    ] as const) {
      for (let r = 0; r < 4; r++) {
        const ring = new THREE.TorusGeometry(s + 0.02 + r * 0.016, 0.0015, 4, 20).rotateX(
          Math.PI / 2,
        );
        l.shape(ring, '#cfc8b4', x, z, 0.041);
      }
      rocks(l, x, z, 2, s * 0.8, '#6e6a62');
    }
    wbox(l, 0.5, 0.06, 0.03, 0.74, 0.03, 0.03, '#5c4630');
    for (let i = 0; i < 6; i++)
      wround(l, 0.12 + i * 0.15, 0.94, 0.012, 0.014, 0.03, 0.01, stone, 8);
    l.shape(new THREE.SphereGeometry(0.06, 8, 6).scale(1, 0.8, 1), '#3f6a3a', 0.12, 0.12, 0.08);
    l.shape(new THREE.SphereGeometry(0.03, 8, 6), '#c84a6a', 0.88, 0.88, 0.09);
    wround(l, 0.88, 0.88, 0.006, 0.008, 0.03, 0.05, '#5b4330', 6);
    wbox(l, 0.86, 0.12, 0.03, 0.04, 0.04, 0.04, stone);
    wbox(l, 0.86, 0.12, 0.07, 0.06, 0.012, 0.06, '#6e6a62');
    wbox(l, 0.86, 0.12, 0.05, 0.02, 0.015, 0.02, '#ffd27a', 0, 0, 1);
    visitors(l, [[0.5, 0.9]]);
  },

  bamboo_grove(l) {
    lawn(l, 'bamboo_grove', '#6f9a4a', 20);
    for (const [x, z] of [
      [0.2, 0.2],
      [0.5, 0.18],
      [0.8, 0.24],
      [0.18, 0.52],
      [0.82, 0.56],
      [0.26, 0.82],
      [0.62, 0.84],
    ] as const)
      bamboo(l, x, z, 0.36, 6);
    gravelPath(l, 0.5, 0.96, 0.5, 0.4, 0.05, '#c9bfa6');
    wbox(l, 0.5, 0.42, 0.03, 0.08, 0.02, 0.04, stone);
    visitors(l, [[0.5, 0.6]]);
  },

  wildflower_meadow(l) {
    lawn(l, 'wildflower_meadow', '#7fae5a', 60);
    flowers(l, 0.05, 0.05, 0.95, 0.95, 160);
    for (let i = 0; i < 6; i++)
      butterfly(l, 0.15 + rand() * 0.7, 0.15 + rand() * 0.7, 0.08 + rand() * 0.06, blooms[i]!);
    broadleaf(l, 0.82, 0.2, 0.34, '#5f9a3a');
    gravelPath(l, 0.1, 0.9, 0.7, 0.5, 0.03, '#a8946a');
    for (let i = 0; i < 4; i++) {
      const [hx, hz] = off(l, 0.24, 0.24, (i % 2) * 0.03, Math.floor(i / 2) * 0.03);
      wbox(l, hx, hz, 0.03, 0.024, 0.022, 0.024, '#d8b860');
    }
    visitors(l, [
      [0.4, 0.62],
      [0.62, 0.42],
    ]);
    dog(l, 0.5, 0.56, 0.6);
  },

  hedge_maze(l) {
    lawn(l, 'hedge_maze', '#6f9a4a', 10);
    wbox(l, 0.5, 0.5, 0.03, 2.2, 0.006, 2.2, '#c9bfa6');
    // Concentric square hedges with gaps, a fountain at the heart.
    const hedge = (x0: number, z0: number, x1: number, z1: number): void => {
      const len = Math.hypot((x1 - x0) * l.spanX, (z1 - z0) * l.spanZ);
      const ry = -Math.atan2((z1 - z0) * l.spanZ, (x1 - x0) * l.spanX);
      wbox(l, (x0 + x1) / 2, (z0 + z1) / 2, 0.03, len, 0.07, 0.05, tone('#3f6a3a', 0.06), ry);
    };
    for (const [r, gap] of [
      [0.44, 0],
      [0.32, 1],
      [0.2, 2],
    ] as const) {
      const a = 0.5 - r;
      const b = 0.5 + r;
      const g = 0.06;
      hedge(a, a, b, a);
      hedge(a, b, gap === 1 ? 0.5 - g : b, b);
      if (gap === 1) hedge(0.5 + g, b, b, b);
      hedge(a, a, a, gap === 2 ? 0.5 - g : b);
      if (gap === 2) hedge(a, 0.5 + g, a, b);
      hedge(b, a, b, gap === 0 ? 0.5 - g : b);
      if (gap === 0) hedge(b, 0.5 + g, b, b);
    }
    hedge(0.5, 0.06, 0.5, 0.18);
    hedge(0.18, 0.5, 0.06, 0.5);
    wround(l, 0.5, 0.5, 0.08, 0.085, 0.03, 0.03, stone, 16);
    wround(l, 0.5, 0.5, 0.072, 0.072, 0.06, 0.002, water, 16);
    wround(l, 0.5, 0.5, 0.01, 0.014, 0.06, 0.08, '#e9e4d6', 8);
    for (const [x, z] of [
      [0.04, 0.04],
      [0.96, 0.04],
      [0.04, 0.96],
      [0.96, 0.96],
    ] as const)
      lanternPost(l, x, z, 0.15);
    visitors(l, [
      [0.5, 0.88],
      [0.3, 0.5],
      [0.62, 0.32],
      [0.5, 0.6],
    ]);
    signboard(l, 0.5, 0.97, 0.08, 0.14, '#3f6a3a');
  },

  waterfall_garden(l) {
    lawn(l, 'waterfall_garden', grass, 20);
    // Rock cliff at the back with a waterfall into a pool and a stream running forward.
    for (let i = 0; i < 6; i++) {
      const g = new THREE.DodecahedronGeometry(0.14 + rand() * 0.08, 0).scale(1, 1.3, 0.8);
      l.shape(g, tone('#8a8478', 0.1), 0.12 + i * 0.15, 0.12, 0.12 + rand() * 0.08);
    }
    wbox(l, 0.5, 0.2, 0.06, 0.1, 0.3, 0.012, '#bfe0e6', 0, 0, 0.4);
    pond(l, 0.5, 0.36, 0.3, 0.16, 6);
    for (let i = 0; i < 5; i++) {
      const g = new THREE.SphereGeometry(0.02, 6, 4);
      l.shape(
        g,
        '#f2efe6',
        ...off(l, 0.5, 0.3, (rand() - 0.5) * 0.12, (rand() - 0.5) * 0.04),
        0.05,
        0.3,
      );
    }
    wbox(l, 0.5, 0.7, 0.031, 0.08, 0.006, 0.46, '#4f93b0', 0, 0, 0.15);
    footbridge(l, 0.5, 0.7, 0.18, '#6b4a2c');
    for (const [x, z] of [
      [0.14, 0.6],
      [0.86, 0.6],
    ] as const)
      broadleaf(l, x, z, 0.4);
    flowers(l, 0.06, 0.8, 0.94, 0.96, 40);
    bench(l, 0.24, 0.42, Math.PI / 2);
    visitors(l, [
      [0.36, 0.74],
      [0.66, 0.5],
    ]);
    lanternPost(l, 0.74, 0.86, 0.13);
  },

  butterfly_garden(l) {
    lawn(l, 'butterfly_garden', '#76a456', 20);
    for (let i = 0; i < 3; i++) flowerBed(l, 0.5, 0.2 + i * 0.28, 0.6, 0.12);
    flowers(l, 0.08, 0.08, 0.92, 0.92, 50);
    for (let i = 0; i < 10; i++)
      butterfly(
        l,
        0.15 + rand() * 0.7,
        0.15 + rand() * 0.7,
        0.08 + rand() * 0.08,
        blooms[i % blooms.length]!,
      );
    // A little glass butterfly house.
    wbox(l, 0.84, 0.86, 0.03, 0.12, 0.08, 0.1, '#bfe0e6', 0, 0, 0.3);
    shingleGable(l, 0.84, 0.86, 'x', 0.12, 0.1, 0.11, 0.04, '#e9e4d6');
    visitors(l, [
      [0.3, 0.5],
      [0.62, 0.66],
    ]);
    lanternPost(l, 0.14, 0.9, 0.12);
  },

  bird_sanctuary(l) {
    lawn(l, 'bird_sanctuary', '#5f8a42', 30);
    for (const [x, z, h] of [
      [0.12, 0.12, 0.5],
      [0.34, 0.08, 0.42],
      [0.88, 0.14, 0.46],
      [0.1, 0.5, 0.44],
      [0.9, 0.56, 0.5],
      [0.2, 0.9, 0.4],
    ] as const)
      broadleaf(l, x, z, h, '#3f7a3a');
    for (const [x, z] of [
      [0.56, 0.1],
      [0.74, 0.88],
    ] as const)
      conifer(l, x, z, 0.5);
    pond(l, 0.5, 0.5, 0.22, 0.16, 6);
    // Bird hide on stilts, nest boxes on poles, birds in flight and wading.
    const hx = 0.66;
    const hz = 0.74;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as const)
      wbox(l, ...off(l, hx, hz, a * 0.06, b * 0.04), 0.03, 0.008, 0.08, 0.008, '#5c4630');
    boardBody(l, hx, hz, 0.14, 0.1, 0.11, 0.07, '#7a6a52');
    faceBox2(l, hx, hz);
    shingleGable(l, hx, hz, 'x', 0.14, 0.1, 0.18, 0.04, '#4a4440');
    l.beam(
      [hx - 0.07 / l.spanX, 0.11, hz + 0.05 / l.spanZ],
      [hx - 0.14 / l.spanX, 0.03, hz + 0.05 / l.spanZ],
      0.03,
      '#6b4a2c',
    );
    for (const [x, z] of [
      [0.3, 0.3],
      [0.7, 0.32],
      [0.36, 0.72],
    ] as const) {
      wround(l, x, z, 0.004, 0.005, 0.03, 0.16, '#5c4630', 6);
      wbox(l, x, z, 0.19, 0.026, 0.03, 0.026, '#8a6a48');
      l.shape(new THREE.ConeGeometry(0.024, 0.016, 4).rotateY(Math.PI / 4), '#4a4440', x, z, 0.228);
    }
    for (let i = 0; i < 8; i++)
      bird(l, 0.2 + rand() * 0.6, 0.2 + rand() * 0.6, 0.2 + rand() * 0.25);
    for (let i = 0; i < 3; i++) {
      const [wx, wz] = off(l, 0.5, 0.5, -0.1 + i * 0.1, 0.05);
      wbox(l, wx, wz, 0.042, 0.016, 0.012, 0.008, '#f2efe6');
      wbox(l, wx, wz, 0.042, 0.002, 0.03, 0.002, '#e8843a');
    }
    visitors(l, [[0.56, 0.84]]);
    signboard(l, 0.5, 0.96, 0.08, 0.1, '#3f6a3a');
  },

  picnic_meadow(l) {
    lawn(l, 'picnic_meadow', '#7aaa5a', 50);
    for (const [x, z] of [
      [0.14, 0.14],
      [0.86, 0.18],
      [0.1, 0.84],
    ] as const)
      broadleaf(l, x, z, 0.44);
    const colors = ['#c8392c', '#2f6f9a', '#d8a832', '#3f8a6a'];
    for (const [i, [x, z]] of (
      [
        [0.36, 0.3],
        [0.62, 0.36],
        [0.4, 0.6],
        [0.7, 0.66],
      ] as const
    ).entries()) {
      picnicBlanket(l, x, z, colors[i]!, rand());
      visitors(l, [[x + 0.04, z + 0.02]]);
    }
    for (const [x, z] of [
      [0.84, 0.86],
      [0.6, 0.88],
    ] as const) {
      wbox(l, x, z, 0.05, 0.1, 0.008, 0.05, '#7a5634');
      for (const s of [-1, 1])
        wbox(l, ...off(l, x, z, 0, s * 0.04), 0.04, 0.1, 0.006, 0.014, '#7a5634');
    }
    l.shape(new THREE.SphereGeometry(0.012, 8, 6), '#e8c84a', 0.52, 0.48, 0.05);
    dog(l, 0.5, 0.46, 1);
    for (let i = 0; i < 3; i++) {
      const kx = 0.24 + i * 0.02;
      l.beam([kx, 0.03, 0.46], [kx + 0.06 / l.spanX, 0.28, 0.42], 0.001, '#e9e4d6');
    }
    wbox(l, 0.32, 0.42, 0.28, 0.04, 0.04, 0.003, '#c8392c', 0.6);
    lanternPost(l, 0.94, 0.5, 0.13);
  },

  forest_trail(l) {
    lawn(l, 'forest_trail', '#5f8a42', 30);
    gravelPath(l, 0.02, 0.6, 0.98, 0.4, 0.06, '#a8946a');
    for (const [x, z, h] of [
      [0.08, 0.16, 0.5],
      [0.3, 0.14, 0.44],
      [0.62, 0.12, 0.52],
      [0.9, 0.2, 0.46],
      [0.14, 0.86, 0.44],
      [0.46, 0.88, 0.5],
      [0.78, 0.86, 0.48],
    ] as const) {
      if ((x * 10) % 2 > 1) conifer(l, x, z, h);
      else broadleaf(l, x, z, h, '#3f7a3a');
    }
    wbox(l, 0.5, 0.5, 0.03, 0.1, 0.02, 0.024, '#7a5634');
    const log = new THREE.CylinderGeometry(0.014, 0.016, 0.14, 8).rotateZ(Math.PI / 2);
    l.shape(log, '#7a5634', 0.7, 0.66, 0.044);
    wround(l, 0.86, 0.5, 0.004, 0.005, 0.03, 0.12, '#5c4630', 6);
    wbox(l, 0.86, 0.5, 0.13, 0.06, 0.02, 0.004, '#8a6a48', 0.3);
    flowers(l, 0.05, 0.3, 0.95, 0.7, 20, ['#e8c84a', '#f2efe6', '#8a6ab8']);
    visitors(l, [
      [0.36, 0.54],
      [0.6, 0.46],
    ]);
    dog(l, 0.42, 0.52, 0.3);
    lanternPost(l, 0.04, 0.6, 0.12);
  },

  lakeside_boardwalk(l) {
    lawn(l, 'lakeside_boardwalk', grass, 10);
    waterSheet(l, 0.5, 0.25, l.spanX, 0.5 * l.spanZ, 0.042, water);
    for (let i = 0; i < 10; i++) {
      const [rx, rz] = [0.05 + i * 0.1, 0.5 + (rand() - 0.5) * 0.05];
      l.beam(
        [rx, 0.03, rz],
        [rx + (rand() - 0.5) * 0.01, 0.1 + rand() * 0.04, rz],
        0.004,
        '#8a9a4a',
      );
    }
    boardwalk(l, 0.02, 0.98, 0.42);
    wbox(l, 0.86, 0.26, 0.04, 0.1, 0.006, 0.12, '#9a7a52');
    for (const s of [-1, 1])
      wbox(l, ...off(l, 0.86, 0.26, s * 0.05, 0), 0.02, 0.006, 0.06, 0.006, '#6b4a2c');
    const boatHull = new THREE.SphereGeometry(0.03, 8, 6).scale(2.4, 0.5, 1);
    l.shape(boatHull, '#c84a3a', 0.62, 0.16, 0.046);
    for (let i = 0; i < 2; i++) bench(l, 0.24 + i * 0.36, 0.7, 0);
    for (const [x, z] of [
      [0.08, 0.84],
      [0.92, 0.84],
    ] as const)
      broadleaf(l, x, z, 0.36);
    for (let i = 0; i < 4; i++) bird(l, 0.2 + i * 0.18, 0.16, 0.046, '#f2efe6');
    visitors(l, [
      [0.3, 0.42],
      [0.66, 0.42],
      [0.5, 0.78],
    ]);
    lanternPost(l, 0.06, 0.6, 0.12);
    lanternPost(l, 0.94, 0.6, 0.12);
  },

  alpine_meadow(l) {
    lawn(l, 'alpine_meadow', '#8aae6a', 40);
    // Snow-capped boulders, edelweiss and gentians, a stone hut, a cairn and grazing goats.
    for (const [x, z, s] of [
      [0.14, 0.14, 0.12],
      [0.4, 0.08, 0.1],
      [0.86, 0.12, 0.14],
    ] as const) {
      const g = new THREE.DodecahedronGeometry(s, 0).scale(1, 1.2, 0.9);
      l.shape(g, '#8a8478', x, z, 0.03 + s * 0.7);
      l.shape(
        new THREE.DodecahedronGeometry(s * 0.6, 0).scale(1, 0.5, 0.9),
        '#eef3f4',
        x,
        z,
        0.03 + s * 1.3,
      );
    }
    flowers(l, 0.05, 0.3, 0.95, 0.95, 70, ['#f2efe6', '#3a5ab8', '#e8c84a', '#d86ab8']);
    const hx = 0.24;
    const hz = 0.66;
    wbox(l, hx, hz, 0.03, 0.16, 0.09, 0.12, '#9a9282');
    window4(l, hx, hz, 0.16, 0.12, '+z', 0.03, 0.05, 0.024, { shutters: '#c84a3a' });
    door(l, hx, hz, 0.16, 0.12, '+z', -0.04, 0.03, 0.03, 0.06, timberDark);
    shingleGable(l, hx, hz, 'x', 0.16, 0.12, 0.12, 0.06, '#5e4a38', '#9a9282');
    for (let i = 0; i < 5; i++)
      wbox(
        l,
        0.7,
        0.4,
        0.03 + i * 0.018,
        0.05 - i * 0.008,
        0.018,
        0.05 - i * 0.008,
        tone(stone, 0.1),
        i,
      );
    for (const [x, z] of [
      [0.56, 0.7],
      [0.66, 0.78],
      [0.8, 0.64],
    ] as const) {
      wbox(l, x, z, 0.046, 0.03, 0.016, 0.014, '#e9e4d6');
      wbox(l, ...off(l, x, z, 0.018, 0), 0.056, 0.01, 0.012, 0.01, '#e9e4d6');
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          wbox(l, ...off(l, x, z, t * 0.01, s * 0.005), 0.03, 0.004, 0.016, 0.004, '#5a5048');
    }
    visitors(l, [[0.44, 0.5]]);
    lanternPost(l, 0.1, 0.9, 0.12);
    signboard(l, 0.9, 0.92, 0.07, 0.1, '#5c4630');
  },

  cactus_garden(l) {
    lawn(l, 'cactus_garden', '#c9b07a', 6);
    wbox(l, 0.5, 0.5, 0.03, 0.72, 0.008, 0.72, '#d8c08a');
    // Saguaros, barrel cacti and agaves among sandstone, a shade ramada.
    const saguaro = (x: number, z: number, h: number): void => {
      wround(l, x, z, 0.014, 0.016, 0.03, h, '#4f8a3a', 8);
      for (const s of [-1, 1]) {
        l.beam(
          [x, 0.03 + h * 0.45, z],
          [x + (s * 0.03) / l.spanX, 0.03 + h * 0.5, z],
          0.018,
          '#4f8a3a',
        );
        l.beam(
          [x + (s * 0.03) / l.spanX, 0.03 + h * 0.5, z],
          [x + (s * 0.03) / l.spanX, 0.03 + h * 0.75, z],
          0.018,
          '#4f8a3a',
        );
      }
      l.shape(new THREE.SphereGeometry(0.008, 6, 4), '#e8843a', x, z, 0.03 + h + 0.004);
    };
    saguaro(0.24, 0.26, 0.2);
    saguaro(0.7, 0.5, 0.16);
    for (const [x, z] of [
      [0.5, 0.24],
      [0.3, 0.6],
      [0.76, 0.24],
      [0.58, 0.76],
    ] as const) {
      l.shape(new THREE.SphereGeometry(0.024, 8, 6).scale(1, 0.9, 1), '#5f9a4a', x, z, 0.054);
      l.shape(new THREE.SphereGeometry(0.006, 6, 4), '#d84a6a', x, z, 0.078);
    }
    for (let i = 0; i < 2; i++) {
      const [ax, az] = [0.18 + i * 0.6, 0.84];
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        l.beam(
          [ax, 0.03, az],
          [ax + (Math.cos(a) * 0.04) / l.spanX, 0.07, az + (Math.sin(a) * 0.04) / l.spanZ],
          0.008,
          '#7aa08a',
        );
      }
    }
    rocks(l, 0.46, 0.46, 4, 0.03, '#c08a5a');
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as const)
      wbox(l, ...off(l, 0.86, 0.6, a * 0.04, b * 0.03), 0.03, 0.006, 0.1, 0.006, '#7a5634');
    for (let i = 0; i < 6; i++)
      wbox(l, ...off(l, 0.86, 0.6, -0.04 + i * 0.016, 0), 0.13, 0.006, 0.006, 0.07, '#9a7a52');
    visitors(l, [[0.46, 0.9]]);
    lanternPost(l, 0.1, 0.1, 0.12);
  },

  snow_pine_park(l) {
    lawn(l, 'snow_pine_park', '#eef3f4', 6);
    // Snowy pines round a frozen pond with skaters, a snowman and a warming hut.
    for (const [x, z, h] of [
      [0.1, 0.1, 0.5],
      [0.3, 0.06, 0.44],
      [0.9, 0.1, 0.52],
      [0.08, 0.56, 0.46],
      [0.92, 0.5, 0.44],
      [0.14, 0.92, 0.42],
    ] as const)
      conifer(l, x, z, h, true);
    const ice = new THREE.CylinderGeometry(1, 1, 0.004, 24).scale(0.28, 1, 0.2);
    l.shape(ice, '#cfe6f0', 0.5, 0.42, 0.034, 0.1);
    visitors(l, [
      [0.44, 0.4],
      [0.56, 0.46],
      [0.5, 0.34],
    ]);
    for (const [y, r] of [
      [0.03, 0.022],
      [0.064, 0.016],
      [0.09, 0.011],
    ] as const)
      l.shape(new THREE.SphereGeometry(r, 8, 6), '#f8fbfc', 0.78, 0.72, y + r);
    wbox(l, 0.78, 0.72 + 0.012 / l.spanZ, 0.1, 0.004, 0.004, 0.012, '#e8843a');
    const hx = 0.28;
    const hz = 0.76;
    boardBody(l, hx, hz, 0.16, 0.12, 0.03, 0.09, '#7a5434');
    window4(l, hx, hz, 0.16, 0.12, '+z', 0.04, 0.05, 0.024, { shutters: '#c84a3a' });
    door(l, hx, hz, 0.16, 0.12, '+z', -0.04, 0.03, 0.03, 0.06, timberDark);
    shingleGable(l, hx, hz, 'x', 0.16, 0.12, 0.12, 0.06, '#eef3f4', '#7a5434');
    wround(l, ...off(l, hx, hz, 0.06, -0.03), 0.01, 0.012, 0.12, 0.08, '#8a8274', 8);
    for (let i = 0; i < 2; i++) bench(l, 0.5 + i * 0.16, 0.9, 0);
    for (const [x, z] of [
      [0.66, 0.24],
      [0.36, 0.24],
    ] as const)
      lanternPost(l, x, z, 0.14);
    const sled = new THREE.BoxGeometry(0.04, 0.008, 0.02);
    l.shape(sled, '#c84a3a', 0.62, 0.62, 0.036);
  },

  community_allotment(l) {
    lawn(l, 'community_allotment', '#6f8a4a', 10);
    // Raised plots with different crops, a tool shed, water butts, a compost bay, gardeners.
    const kinds = ['cabbage', 'carrot', 'greens', 'pumpkin', 'berry', 'grain'] as const;
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 2; c++) {
        const x0 = 0.06 + c * 0.46;
        const z0 = 0.06 + r * 0.24;
        wbox(l, x0 + 0.2, z0 + 0.1, 0.03, 0.42 * 1.54, 0.02, 0.2 * 1.54, '#7a5634');
        cropBed(l, x0 + 0.01, z0 + 0.01, x0 + 0.39, z0 + 0.19, kinds[r * 2 + c]!, 4, 0.05);
      }
    const sx = 0.84;
    const sz = 0.86;
    boardBody(l, sx, sz, 0.14, 0.1, 0.03, 0.08, '#5a7a5a');
    door(l, sx, sz, 0.14, 0.1, '-x', 0, 0.03, 0.03, 0.06, timberDark);
    shingleGable(l, sx, sz, 'x', 0.14, 0.1, 0.11, 0.04, '#4a4440', '#5a7a5a');
    for (let i = 0; i < 2; i++)
      wround(l, 0.66 + i * 0.04, 0.88, 0.014, 0.014, 0.03, 0.04, '#3a5a3a', 10);
    wbox(l, 0.14, 0.88, 0.03, 0.1, 0.04, 0.08, '#6b4a2c');
    wbox(l, 0.14, 0.88, 0.07, 0.09, 0.004, 0.07, '#4a3a2a');
    visitors(l, [
      [0.3, 0.28],
      [0.7, 0.52],
      [0.4, 0.76],
    ]);
    lanternPost(l, 0.5, 0.94, 0.12);
  },

  // -----------------------------------------------------------------------------------------
  // Park chain (2x2): park -> promenade_park -> sculpture_park -> crystal_conservatory_park
  // -----------------------------------------------------------------------------------------
  park(l) {
    lawn(l, 'park', grass, 26);
    // Town square park with crossed gravel walks, a two-tier stone fountain, four flower parterres,
    // a timber park-keeper's kiosk, benches, shade trees and strollers.
    wbox(l, 0.5, 0.5, 0.03, 0.18, 0.005, 1.4, '#c4b89e');
    wbox(l, 0.5, 0.5, 0.03, 1.4, 0.005, 0.18, '#c4b89e');
    wround(l, 0.5, 0.5, 0.22, 0.22, 0.03, 0.006, '#c4b89e', 20);
    // Central stone basin & two-tier fountain
    wround(l, 0.5, 0.5, 0.13, 0.135, 0.035, 0.04, '#b8b0a0', 16);
    wround(l, 0.5, 0.5, 0.11, 0.11, 0.068, 0.008, water, 16);
    wround(l, 0.5, 0.5, 0.025, 0.03, 0.075, 0.09, '#d6cfc0', 12);
    wround(l, 0.5, 0.5, 0.055, 0.045, 0.16, 0.018, '#e2dcd0', 12);
    wround(l, 0.5, 0.5, 0.014, 0.018, 0.178, 0.06, '#d6cfc0', 10);
    l.shape(new THREE.ConeGeometry(0.018, 0.045, 8), '#bfe4f2', 0.5, 0.5, 0.26);
    // Timber park-keeper's refreshment & tool pavilion (4-sided glowing windows)
    const kx = 0.22;
    const kz = 0.22;
    stoneBody(l, kx, kz, 0.22, 0.2, 0.03, 0.04, stone);
    boardBody(l, kx, kz, 0.2, 0.18, 0.07, 0.13, '#7a5a3c');
    windows4(l, kx, kz, 0.2, 0.18, 0.12, 0.032, { shutters: '#3f5e43' });
    door(l, kx, kz, 0.2, 0.18, '+z', 0, 0.07, 0.05, 0.09, timberDark);
    shingleGable(l, kx, kz, 'x', 0.22, 0.2, 0.2, 0.09, '#5e422b', '#7a5a3c');
    // Flower beds in the three other quadrants
    flowerBed(l, 0.78, 0.22, 0.22, 0.16);
    flowerBed(l, 0.22, 0.78, 0.22, 0.16);
    flowerBed(l, 0.78, 0.78, 0.22, 0.16);
    for (const [bx, bz, ry] of [
      [0.36, 0.5, 0],
      [0.64, 0.5, Math.PI],
      [0.5, 0.36, Math.PI / 2],
      [0.5, 0.64, -Math.PI / 2],
    ] as const)
      bench(l, bx, bz, ry);
    for (const [tx, tz, h] of [
      [0.1, 0.58, 0.3],
      [0.9, 0.12, 0.32],
      [0.88, 0.58, 0.28],
      [0.12, 0.9, 0.3],
    ] as const)
      broadleaf(l, tx, tz, h);
    visitors(l, [
      [0.44, 0.62],
      [0.6, 0.44],
      [0.26, 0.38],
      [0.74, 0.68],
    ]);
    for (const [lx, lz] of [
      [0.38, 0.38],
      [0.62, 0.38],
      [0.38, 0.62],
      [0.62, 0.62],
    ] as const)
      lanternPost(l, lx, lz, 0.15);
  },

  promenade_park(l) {
    lawn(l, 'promenade_park', grass, 20);
    // Tree-lined promenade around an octagonal Victorian bandstand with a copper dome, glazed
    // lantern drum, rose borders, benches and concert listeners.
    wbox(l, 0.5, 0.5, 0.03, 1.18, 0.006, 1.18, '#c8bfa8');
    wbox(l, 0.5, 0.5, 0.033, 0.92, 0.004, 0.92, grass);
    wround(l, 0.5, 0.5, 0.36, 0.36, 0.036, 0.005, '#cfc7b4', 24);
    wround(l, 0.5, 0.5, 0.26, 0.26, 0.039, 0.004, grass, 24);
    wbox(l, 0.5, 0.5, 0.038, 0.16, 0.006, 1.38, '#cfc7b4');
    wbox(l, 0.5, 0.5, 0.038, 1.38, 0.006, 0.16, '#cfc7b4');
    // Central elevated bandstand pavilion with glowing 4-sided lantern drum
    wround(l, 0.5, 0.5, 0.18, 0.18, 0.035, 0.06, '#d6cfc0', 8);
    wround(l, 0.5, 0.5, 0.16, 0.16, 0.095, 0.015, '#9a734c', 8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const px = 0.5 + (Math.cos(a) * 0.14) / l.spanX;
      const pz = 0.5 + (Math.sin(a) * 0.14) / l.spanZ;
      wround(l, px, pz, 0.008, 0.01, 0.11, 0.17, '#34464a', 8);
    }
    // Glazed acoustic lantern box at center of bandstand (gives 4-sided lit windows)
    stoneBody(l, 0.5, 0.5, 0.16, 0.16, 0.11, 0.16, '#e6dfd0');
    windows4(l, 0.5, 0.5, 0.16, 0.16, 0.17, 0.042);
    wround(l, 0.5, 0.5, 0.19, 0.19, 0.28, 0.024, '#34464a', 8);
    l.shape(
      new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.9, 1),
      '#5b9884',
      0.5,
      0.5,
      0.304,
    );
    wround(l, 0.5, 0.5, 0.035, 0.04, 0.45, 0.055, '#e6dfd0', 8);
    l.shape(new THREE.ConeGeometry(0.042, 0.06, 8), '#d4ad42', 0.5, 0.5, 0.535);
    // Corner rose beds and promenade benches
    for (const [fx, fz] of [
      [0.22, 0.22],
      [0.78, 0.22],
      [0.22, 0.78],
      [0.78, 0.78],
    ] as const)
      flowerBed(l, fx, fz, 0.18, 0.14);
    for (const [bx, bz, ry] of [
      [0.3, 0.5, 0],
      [0.7, 0.5, Math.PI],
      [0.5, 0.3, Math.PI / 2],
      [0.5, 0.7, -Math.PI / 2],
    ] as const)
      bench(l, bx, bz, ry);
    for (const [tx, tz, h] of [
      [0.08, 0.08, 0.38],
      [0.92, 0.08, 0.36],
      [0.08, 0.92, 0.36],
      [0.92, 0.92, 0.38],
      [0.08, 0.5, 0.34],
      [0.92, 0.5, 0.34],
    ] as const)
      broadleaf(l, tx, tz, h);
    visitors(l, [
      [0.42, 0.68],
      [0.56, 0.68],
      [0.68, 0.44],
      [0.32, 0.42],
      [0.5, 0.82],
    ]);
    for (const [lx, lz] of [
      [0.34, 0.34],
      [0.66, 0.34],
      [0.34, 0.66],
      [0.66, 0.66],
    ] as const)
      lanternPost(l, lx, lz, 0.17);
  },

  sculpture_park(l) {
    lawn(l, 'sculpture_park', '#6f9844', 18);
    // Classical formal sculpture garden with stone parterres, clipped boxwood hedges, four marble
    // statues on pedestals, a neoclassical curator's gallery pavilion and a towering triumphal
    // obelisk monument at the centre.
    wbox(l, 0.5, 0.5, 0.03, 1.05, 0.006, 1.05, '#d8d0be');
    for (const [qx, qz] of [
      [0.27, 0.27],
      [0.73, 0.27],
      [0.27, 0.73],
      [0.73, 0.73],
    ] as const) {
      wbox(l, qx, qz, 0.036, 0.32, 0.006, 0.32, '#6c9642');
      // Clipped boxwood perimeter hedge
      wbox(l, qx, qz - 0.1 / l.spanZ, 0.04, 0.3, 0.035, 0.028, '#3f6e32');
      wbox(l, qx, qz + 0.1 / l.spanZ, 0.04, 0.3, 0.035, 0.028, '#3f6e32');
      // Marble statue pedestal & bronze/marble sculpture
      stoneBody(l, qx, qz, 0.08, 0.08, 0.04, 0.09, '#ebe5d8');
      wround(l, qx, qz, 0.022, 0.026, 0.13, 0.07, '#588274', 10);
      l.shape(new THREE.SphereGeometry(0.02, 8, 6), '#588274', qx, qz, 0.215);
    }
    // Central circular marble plinth & towering triumphal obelisk with golden finial (max Y ~ 0.74)
    wround(l, 0.5, 0.5, 0.15, 0.155, 0.035, 0.05, '#ebe5d8', 16);
    stoneBody(l, 0.5, 0.5, 0.14, 0.14, 0.085, 0.14, '#dcd4c4');
    wbox(l, 0.5, 0.5, 0.225, 0.16, 0.024, 0.16, '#ebe5d8');
    wround(l, 0.5, 0.5, 0.036, 0.058, 0.249, 0.4, '#ebe5d8', 4);
    l.shape(new THREE.ConeGeometry(0.052, 0.09, 4), '#d4ad42', 0.5, 0.5, 0.695);
    // Neoclassical stone curator's gallery lodge on the north edge (4-sided glowing windows)
    const gx = 0.5;
    const gz = 0.14;
    stoneBody(l, gx, gz, 0.34, 0.16, 0.035, 0.18, '#e6dfd0');
    windows4(l, gx, gz, 0.34, 0.16, 0.1, 0.038);
    door(l, gx, gz, 0.34, 0.16, '+z', 0, 0.035, 0.06, 0.11, timberDark, true);
    shingleGable(l, gx, gz, 'x', 0.36, 0.18, 0.215, 0.08, '#4d5a66', '#e6dfd0');
    flowerBed(l, 0.24, 0.5, 0.12, 0.22);
    flowerBed(l, 0.76, 0.5, 0.12, 0.22);
    for (const [bx, bz, ry] of [
      [0.38, 0.5, 0],
      [0.62, 0.5, Math.PI],
      [0.5, 0.66, -Math.PI / 2],
    ] as const)
      bench(l, bx, bz, ry);
    for (const [tx, tz] of [
      [0.08, 0.08],
      [0.92, 0.08],
      [0.08, 0.92],
      [0.92, 0.92],
    ] as const)
      conifer(l, tx, tz, 0.42);
    visitors(l, [
      [0.42, 0.58],
      [0.58, 0.42],
      [0.5, 0.78],
      [0.24, 0.62],
    ]);
    for (const [lx, lz] of [
      [0.36, 0.36],
      [0.64, 0.36],
      [0.36, 0.64],
      [0.64, 0.64],
    ] as const)
      lanternPost(l, lx, lz, 0.18);
  },

  crystal_conservatory_park(l) {
    lawn(l, 'crystal_conservatory_park', '#6c9844', 18);
    // Grand Victorian Crystal Palm House with cruciform glass wings, white wrought-iron ribs,
    // glowing 4-sided glass facades, a towering two-stage crystal dome with golden spire,
    // exotic indoor palm trees, reflecting lily pools and formal parterres.
    wbox(l, 0.5, 0.5, 0.03, 1.22, 0.006, 1.22, '#dfd8c8');
    const cx = 0.5;
    const cz = 0.46;
    // Marble terrace plinth
    stoneBody(l, cx, cz, 0.92, 0.68, 0.03, 0.055, '#efebe2');
    // Cruciform glass nave and transept wings with white iron framing
    stoneBody(l, cx, cz, 0.84, 0.38, 0.085, 0.24, '#bfe2e8');
    stoneBody(l, cx, cz, 0.42, 0.62, 0.085, 0.26, '#bfe2e8');
    windows4(l, cx, cz, 0.84, 0.38, 0.15, 0.052);
    windows4(l, cx, cz, 0.42, 0.62, 0.16, 0.052);
    door(l, cx, cz, 0.42, 0.62, '+z', 0, 0.085, 0.09, 0.15, '#e9e4d6', true);
    door(l, cx, cz, 0.42, 0.62, '-z', 0, 0.085, 0.09, 0.15, '#e9e4d6', true);
    // White iron mullion ribs and barrel-vaulted glass roofs
    for (let i = -3; i <= 3; i++) {
      wbox(l, cx + (i * 0.11) / l.spanX, cz, 0.085, 0.012, 0.25, 0.39, '#f4f1ea');
    }
    shingleGable(l, cx, cz, 'x', 0.86, 0.4, 0.325, 0.12, '#d4eef2', '#f4f1ea');
    shingleGable(l, cx, cz, 'z', 0.44, 0.64, 0.345, 0.13, '#d4eef2', '#f4f1ea');
    // Upper crystal clerestory drum (4-sided glowing windows)
    stoneBody(l, cx, cz, 0.38, 0.38, 0.44, 0.18, '#cdeaf0');
    windows4(l, cx, cz, 0.38, 0.38, 0.5, 0.048);
    wround(l, cx, cz, 0.21, 0.21, 0.62, 0.03, '#f4f1ea', 16);
    // Soaring ribbed crystal dome and golden lantern finial (max Y ~ 0.96)
    l.shape(
      new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1),
      '#bce4ec',
      cx,
      cz,
      0.65,
    );
    wround(l, cx, cz, 0.05, 0.055, 0.86, 0.06, '#f4f1ea', 12);
    l.shape(new THREE.ConeGeometry(0.055, 0.08, 12), '#d9b14a', cx, cz, 0.96);
    // Twin reflecting pools and parterres in the south forecourt
    pond(l, 0.24, 0.82, 0.12, 0.07, 0);
    pond(l, 0.76, 0.82, 0.12, 0.07, 0);
    flowerBed(l, 0.22, 0.16, 0.2, 0.12);
    flowerBed(l, 0.78, 0.16, 0.2, 0.12);
    for (const [bx, bz, ry] of [
      [0.38, 0.84, 0],
      [0.62, 0.84, Math.PI],
    ] as const)
      bench(l, bx, bz, ry);
    for (const [tx, tz] of [
      [0.08, 0.08],
      [0.92, 0.08],
      [0.08, 0.92],
      [0.92, 0.92],
    ] as const)
      broadleaf(l, tx, tz, 0.38, '#3f7e44');
    visitors(l, [
      [0.46, 0.82],
      [0.54, 0.86],
      [0.24, 0.68],
      [0.76, 0.68],
    ]);
    for (const [lx, lz] of [
      [0.12, 0.72],
      [0.88, 0.72],
      [0.12, 0.2],
      [0.88, 0.2],
    ] as const)
      lanternPost(l, lx, lz, 0.19);
  },

  // -----------------------------------------------------------------------------------------
  // Legacy civic groves, botanical park (4x4) and waterside retreat (3x3)
  // -----------------------------------------------------------------------------------------
  planted_grove(l) {
    lawn(l, 'planted_grove', '#6d9448', 18);
    // Managed woodland grove with mixed broadleaf and conifer trees, stepping-stone trail,
    // rustic forester's shelter with 4-sided lantern windows, bench and bird-house post.
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      wround(l, 0.16 + t * 0.68, 0.82 - t * 0.62, 0.032, 0.035, 0.03, 0.008, stone, 8);
    }
    const hx = 0.74;
    const hz = 0.74;
    boardBody(l, hx, hz, 0.18, 0.16, 0.03, 0.1, '#7a5638');
    windows4(l, hx, hz, 0.18, 0.16, 0.075, 0.024, { shutters: '#3f5e43' });
    door(l, hx, hz, 0.18, 0.16, '-x', 0, 0.03, 0.038, 0.07, timberDark);
    shingleGable(l, hx, hz, 'x', 0.2, 0.18, 0.13, 0.06, '#543b24', '#7a5638');
    broadleaf(l, 0.28, 0.3, 0.44, '#4b8638');
    broadleaf(l, 0.68, 0.28, 0.38, '#5f9642');
    conifer(l, 0.24, 0.66, 0.42);
    broadleaf(l, 0.48, 0.52, 0.34, '#689e48');
    bench(l, 0.46, 0.82, 0);
    lanternPost(l, 0.18, 0.84, 0.14);
    visitors(l, [[0.42, 0.7]]);
  },

  botanical_park(l) {
    lawn(l, 'botanical_park', grass, 28);
    // Grand 4x4 municipal botanical park with central glass palm pavilion, lotus pond and bridge,
    // bamboo & conifer arboretum quadrants, rose parterres, benches and strollers.
    wbox(l, 0.5, 0.5, 0.03, 0.22, 0.005, 1.5, '#cfc7b4');
    wbox(l, 0.5, 0.5, 0.03, 1.5, 0.005, 0.22, '#cfc7b4');
    wround(l, 0.5, 0.5, 0.45, 0.45, 0.032, 0.006, '#d8d0be', 24);
    // Central glass conservatory pavilion (4-sided glowing windows)
    stoneBody(l, 0.5, 0.5, 0.62, 0.48, 0.035, 0.06, '#ebe5d8');
    stoneBody(l, 0.5, 0.5, 0.56, 0.42, 0.095, 0.24, '#bfe2e8');
    windows4(l, 0.5, 0.5, 0.56, 0.42, 0.17, 0.055);
    door(l, 0.5, 0.5, 0.56, 0.42, '+z', 0, 0.095, 0.09, 0.15, '#f4f1ea', true);
    door(l, 0.5, 0.5, 0.56, 0.42, '-z', 0, 0.095, 0.09, 0.15, '#f4f1ea', true);
    shingleGable(l, 0.5, 0.5, 'x', 0.58, 0.44, 0.335, 0.13, '#cdeaf0', '#f4f1ea');
    l.shape(
      new THREE.SphereGeometry(0.21, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.1, 1),
      '#bce4ec',
      0.5,
      0.5,
      0.41,
    );
    // SW quadrant: lily pond with red arched footbridge
    pond(l, 0.24, 0.76, 0.26, 0.18, 0.15);
    footbridge(l, 0.24, 0.76, 0.22, '#b84234');
    // NW quadrant: formal rose & perennial parterres
    for (const [fx, fz] of [
      [0.2, 0.22],
      [0.32, 0.22],
      [0.2, 0.34],
      [0.32, 0.34],
    ] as const)
      flowerBed(l, fx, fz, 0.13, 0.09);
    // NE quadrant: bamboo grove and rockery
    for (const [bx, bz] of [
      [0.74, 0.18],
      [0.84, 0.24],
      [0.78, 0.32],
    ] as const)
      bamboo(l, bx, bz, 0.38, 8);
    rocks(l, 0.7, 0.26, 6, 0.05);
    // SE quadrant: arboretum of specimen conifers & broadleafs
    for (const [tx, tz, h] of [
      [0.74, 0.72, 0.52],
      [0.86, 0.78, 0.46],
      [0.76, 0.88, 0.44],
      [0.12, 0.12, 0.48],
      [0.88, 0.12, 0.48],
      [0.12, 0.88, 0.46],
    ] as const)
      broadleaf(l, tx, tz, h);
    conifer(l, 0.86, 0.66, 0.5);
    conifer(l, 0.66, 0.84, 0.46);
    for (const [bx, bz, ry] of [
      [0.38, 0.5, 0],
      [0.62, 0.5, Math.PI],
      [0.5, 0.36, Math.PI / 2],
      [0.5, 0.64, -Math.PI / 2],
    ] as const)
      bench(l, bx, bz, ry);
    visitors(l, [
      [0.44, 0.72],
      [0.56, 0.76],
      [0.28, 0.5],
      [0.72, 0.5],
      [0.5, 0.26],
      [0.24, 0.76],
    ]);
    for (const [lx, lz] of [
      [0.36, 0.36],
      [0.64, 0.36],
      [0.36, 0.64],
      [0.64, 0.64],
      [0.14, 0.5],
      [0.86, 0.5],
    ] as const)
      lanternPost(l, lx, lz, 0.18);
  },

  waterside_retreat(l) {
    lawn(l, 'waterside_retreat', '#6f9648', 32);
    // Serene 3x3 lakeside cultural retreat with southern water sheet, timber piling deck,
    // cedar-and-plaster tea pavilion with 4-sided warm windows, side veranda wing, moored
    // wooden rowboat, stone garden lanterns and pines.
    waterSheet(l, 0.5, 0.74, 2.1, 0.95, 0.022);
    // Timber deck platform on pilings over the water edge
    wbox(l, 0.5, 0.48, 0.055, 1.65, 0.032, 1.15, '#9a7852');
    for (const px of [0.18, 0.39, 0.61, 0.82] as const) {
      for (const pz of [0.28, 0.68] as const) {
        wround(l, px, pz, 0.016, 0.018, 0.01, 0.075, '#5c4228', 8);
      }
    }
    // Main two-storey cedar-and-plaster retreat hall (4-sided glowing windows)
    const hx = 0.5;
    const hz = 0.38;
    stoneBody(l, hx, hz, 0.92, 0.46, 0.085, 0.06, '#a8a092');
    boardBody(l, hx, hz, 0.88, 0.42, 0.145, 0.28, '#d8ccb4');
    windows4(l, hx, hz, 0.88, 0.42, 0.21, 0.048, { shutters: '#5c4228' });
    windows4(l, hx, hz, 0.88, 0.42, 0.33, 0.042, { shutters: '#5c4228' });
    door(l, hx, hz, 0.88, 0.42, '+z', 0, 0.145, 0.11, 0.16, timberDark, true);
    door(l, hx, hz, 0.88, 0.42, '-z', 0, 0.145, 0.1, 0.15, timberDark, true);
    shingleGable(l, hx, hz, 'x', 0.96, 0.5, 0.425, 0.2, '#4f6458', '#d8ccb4');
    // Waterfront tea pavilion wing projecting over the southern deck
    boardBody(l, 0.5, 0.62, 0.52, 0.34, 0.085, 0.2, '#b89468');
    windows4(l, 0.5, 0.62, 0.52, 0.34, 0.15, 0.042);
    shingleGable(l, 0.5, 0.62, 'z', 0.58, 0.4, 0.285, 0.15, '#4f6458', '#b89468');
    // Moored wooden boat & jetty steps
    boat(l, 0.24, 0.82, 0.25, 0.22, '#8a5a36');
    flowerBed(l, 0.2, 0.16, 0.26, 0.14);
    flowerBed(l, 0.8, 0.16, 0.26, 0.14);
    conifer(l, 0.12, 0.34, 0.48);
    conifer(l, 0.88, 0.34, 0.46);
    broadleaf(l, 0.14, 0.14, 0.42);
    broadleaf(l, 0.86, 0.14, 0.44);
    visitors(l, [
      [0.34, 0.58],
      [0.66, 0.58],
      [0.5, 0.18],
    ]);
    for (const [lx, lz] of [
      [0.22, 0.66],
      [0.78, 0.66],
      [0.36, 0.16],
      [0.64, 0.16],
    ] as const)
      lanternPost(l, lx, lz, 0.17);
  },
};

/** Viewing slot in the bird hide. */
function faceBox2(l: Lot, x: number, z: number): void {
  wbox(l, ...off(l, x, z, 0, 0.052), 0.15, 0.1, 0.012, 0.004, '#1c1f21');
}
