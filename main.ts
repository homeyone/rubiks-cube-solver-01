import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

function invertCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }

  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }

  return inv;
}

function invertMoves(moves) {
  const out = [];
  for (let i = moves.length - 1; i >= 0; i--) {
    const m = moves[i];
    const face = Math.floor(m / 3);
    const power = m % 3;
    const invPower = power === 0 ? 2 : power === 2 ? 0 : 1;
    out.push(face * 3 + invPower);
  }
  return out;
}

function solveCube(cube) {
  const incumbent = solve(cube, { maxLength: 22, first: true }).moves;
  if (incumbent === null || incumbent === undefined) {
    throw new Error('No solution found');
  }

  let best = incumbent;

  const r20 = solve(cube, { maxLength: 20, first: false, nodes: 20000000 });
  if (r20.moves && r20.moves.length < best.length) {
    best = r20.moves;
  }

  const inv = invertCube(cube);
  const rInv = solve(inv, { maxLength: 20, first: false, nodes: 20000000 });
  if (rInv.moves) {
    const cand = invertMoves(rInv.moves);
    if (cand.length < best.length && cube.clone().apply(cand).isSolved()) {
      best = cand;
    }
  }

  if (best.length === incumbent.length) {
    const r21 = solve(cube, { maxLength: 21, first: false, nodes: 2000000 });
    if (r21.moves && r21.moves.length < best.length) {
      best = r21.moves;
    }
  }

  if (!cube.clone().apply(best).isSolved()) {
    best = incumbent;
  }

  if (!cube.clone().apply(best).isSolved()) {
    throw new Error('No valid solution found');
  }

  return best;
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  const moves = solveCube(cube);

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
