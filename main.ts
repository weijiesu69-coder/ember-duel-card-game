// Ember Duel — entry packager
// ===========================
// Ember Duel is a one-file card battler (game/index.html, no build step, no
// network). You face the Ember Warden across a duel table: both hands are on
// screen (yours face-up, the Warden's face-down), every card shows its energy
// cost, suit, attack and health, and the higher attack wins the clash — the
// loser takes the difference as life damage. Three difficulties (Warden life
// 16 / 20 / 26, Hard also boosts its attack), suit effects (hearts heal you
// on a won clash, diamonds draw an extra card), win-streak combo damage,
// ember particles, WebAudio blips and a victory confetti burst.
//
// This script is only the courier: it stages game/ + screenshots/ into the
// output folder, sanity-checks the Ember Duel bundle against its own manifest
// below, then asks the vendored make.fun library to summarise everything into
// dossier.json for the judges.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   ->  http://localhost:8080

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

/** What Ember Duel ships, and what the packager verifies before handing in. */
const EMBER_DUEL = {
  title: 'Ember Duel',
  tagline: 'a tiny card battler against the Ember Warden',
  entryPage: 'game/index.html',
  difficulties: [
    { name: 'Easy', wardenLife: 16, wardenAttackBonus: 0 },
    { name: 'Normal', wardenLife: 20, wardenAttackBonus: 0 },
    { name: 'Hard', wardenLife: 26, wardenAttackBonus: 1 },
  ],
  suitEffects: { hearts: 'heal on a won clash', diamonds: 'draw an extra card' },
  // Cover first, then the duel table, then both end screens.
  screenshots: ['1-title.jpg', '2-play.jpg', '3-win.jpg', '4-lose.jpg'],
} as const;

/** Scorer limits this entry is packed under (see the kit's gate reference). */
const PACKING_LIMITS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const bundleRoot = dirname(fileURLToPath(import.meta.url));
const stagingDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stageFolder(name: string): void {
  const from = join(bundleRoot, name);
  if (existsSync(from)) cpSync(from, join(stagingDir, name), { recursive: true });
}

/** Fail loudly, before packing, if the bundle drifted from the manifest. */
function verifyEmberDuelBundle(): string[] {
  const problems: string[] = [];

  const pagePath = join(bundleRoot, EMBER_DUEL.entryPage);
  if (!existsSync(pagePath)) {
    problems.push(`missing ${EMBER_DUEL.entryPage}`);
  } else {
    const page = readFileSync(pagePath, 'utf8');
    if (!page.includes(EMBER_DUEL.title)) problems.push(`${EMBER_DUEL.entryPage} does not mention "${EMBER_DUEL.title}"`);
    if (/https?:\/\//.test(page)) problems.push(`${EMBER_DUEL.entryPage} references the network; Ember Duel must play offline`);
  }

  const shotsDir = join(bundleRoot, 'screenshots');
  const present = existsSync(shotsDir) ? readdirSync(shotsDir).sort() : [];
  for (const shot of EMBER_DUEL.screenshots) {
    if (!present.includes(shot)) problems.push(`missing screenshot ${shot}`);
    else if (statSync(join(shotsDir, shot)).size > PACKING_LIMITS.screenshots!.max_bytes!) {
      problems.push(`screenshot ${shot} is over the size cap`);
    }
  }
  return problems;
}

function packEmberDuel(): void {
  mkdirSync(stagingDir, { recursive: true });
  stageFolder('game');
  mkdirSync(join(stagingDir, 'screenshots'), { recursive: true });
  stageFolder('screenshots');

  const problems = verifyEmberDuelBundle();
  if (problems.length > 0) {
    console.error(`Ember Duel bundle check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exitCode = 1;
    return;
  }

  try {
    writeFileSync(join(stagingDir, 'dossier.json'), buildDossier(stagingDir, PACKING_LIMITS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`Ember Duel: dossier refused — ${err.message}`);
    process.exitCode = 1;
    return;
  }

  const modes = EMBER_DUEL.difficulties.map((d) => `${d.name} (Warden ${d.wardenLife} life)`).join(', ');
  console.log(`${EMBER_DUEL.title} packed: ${EMBER_DUEL.screenshots.length} screenshots, difficulties ${modes}.`);
}

packEmberDuel();
