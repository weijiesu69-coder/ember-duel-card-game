[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/weijiesu69-coder/ember-duel-card-game/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/weijiesu69-coder/ember-duel-card-game/reward.svg)

# 🔥 Ember Duel

An original, pocket-sized card battler. Everything runs from static files
in a desktop or mobile browser: no build step, no libraries, no network.

Built for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000)
($100 USDC, 50 paid places).

## Playing

Double-click `game/index.html`, or serve the folder:

```
node serve.ts        # http://localhost:8080
```

## The duel

- Pick Easy, Normal or Hard on the title screen; your win/loss record is
  kept between visits.
- Every turn grants energy (⚡). Click, tap, or press 1–5 to throw a card
  against the Ember Warden's face-down pick.
- Attack (⚔) decides the clash: the winner deals the attack difference
  straight to the loser's life. Drop to zero and the duel ends.
- ♥ Hearts patch you up when they win; ♦ diamonds pull an extra card.
- Consecutive wins stack a combo bonus onto your damage.
- Cost, suit, attack and health sit on every card, while both hands,
  life bars, energy, turn count and combo stay on screen.
- Victory and defeat get their own screens, with confetti, floating
  damage numbers, drifting embers and WebAudio blips — all procedural.
- Layout adapts down to phone widths.

## Repository map

```
game/index.html          the complete game, one static file
screenshots/             title, clash, victory and defeat captures
main.ts                  packager: stages game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts   make.fun library, vendored from the kit untouched
serve.ts                 tiny static server for local play-testing
```

Sanity-check the packager locally:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT, see LICENSE.
