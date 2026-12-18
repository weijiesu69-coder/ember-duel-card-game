// Ember Duel packager, rewritten for the resubmission.
//
// The game itself lives in game/index.html: a self-contained card battler
// where the player trades blows with the Ember Warden. Cards carry an
// energy price, a suit, attack and health; when two cards clash the
// stronger attack wins and the difference is carved out of the loser's
// life total. Hearts mend the player after a won clash, diamonds refill
// the hand, and a winning streak keeps adding combo damage.
//
// This entrypoint does three jobs and nothing else:
//   1. copy game/ and screenshots/ into the output directory,
//   2. refuse to pack if the bundle no longer matches the game manifest,
//   3. emit dossier.json through the vendored make.fun helper.
//
// Try it:  MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it: node serve.ts  (then browse to http://localhost:8080)

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const GAME = {
  name: 'Ember Duel',
  blurb: 'out-clash the Ember Warden, one hidden card at a time',
  page: 'game/index.html',
  modes: [
    { label: 'Easy', wardenLife: 16, attackBonus: 0 },
    { label: 'Normal', wardenLife: 20, attackBonus: 0 },
    { label: 'Hard', wardenLife: 26, attackBonus: 1 },
  ],
  suits: {
    hearts: 'winning clash restores life',
    diamonds: 'winning clash draws a bonus card',
  },
  shots: ['1-title.jpg', '2-play.jpg', '3-win.jpg', '4-lose.jpg'],
};

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(folder: string): void {
  const src = join(root, folder);
  if (existsSync(src)) cpSync(src, join(outDir, folder), { recursive: true });
}

function auditBundle(): string[] {
  const faults: string[] = [];
  const pageFile = join(root, GAME.page);
  if (!existsSync(pageFile)) {
    faults.push(`entry page ${GAME.page} is missing`);
  } else {
    const html = readFileSync(pageFile, 'utf8');
    if (!html.includes(GAME.name)) faults.push(`${GAME.page} never names ${GAME.name}`);
    if (/https?:\/\//.test(html)) faults.push(`${GAME.page} pulls from the network; the duel must run offline`);
  }
  const shotDir = join(root, 'screenshots');
  const onDisk = existsSync(shotDir) ? readdirSync(shotDir) : [];
  for (const shot of GAME.shots) {
    if (!onDisk.includes(shot)) {
      faults.push(`screenshot ${shot} is missing`);
    } else if (statSync(join(shotDir, shot)).size > CAPS.screenshots!.max_bytes!) {
      faults.push(`screenshot ${shot} exceeds the byte cap`);
    }
  }
  return faults;
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  copyTree('game');
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  copyTree('screenshots');

  const faults = auditBundle();
  if (faults.length > 0) {
    console.error('Ember Duel audit failed:');
    for (const fault of faults) console.error(`  * ${fault}`);
    process.exitCode = 1;
    return;
  }

  try {
    const dossier = buildDossier(outDir, CAPS);
    writeFileSync(join(outDir, 'dossier.json'), dossier);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`Ember Duel dossier refused: ${err.message}`);
    process.exitCode = 1;
    return;
  }

  const ladder = GAME.modes.map((m) => `${m.label}=${m.wardenLife}hp`).join(' ');
  console.log(`${GAME.name} packed (${GAME.shots.length} shots, ${ladder}) — ${GAME.blurb}.`);
}

main();
