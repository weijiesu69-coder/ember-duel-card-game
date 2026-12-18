[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/weijiesu69-coder/ember-duel-card-game/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/weijiesu69-coder/ember-duel-card-game/reward.svg)

# 🔥 Ember Duel

A tiny original card battler that plays offline in a desktop browser from static files — no build step, no libraries, no network requests.

Entry for the make.fun bounty **Make the best card game** ($100, 50 places).

## Play

Open `game/index.html` in Chrome (double-click works), or serve it:

```
node serve.ts        # then open http://localhost:8080
```

## How it plays

- Title screen with three difficulties (Easy / Normal / Hard) and a persistent win/loss record.
- Each turn you gain energy (⚡). Play a card by clicking, tapping, or pressing keys 1–5; it clashes with the Ember Warden's hidden card.
- Higher attack (⚔) wins the clash and deals the difference to the loser's life total. First to 0 life loses.
- Suit effects: ♥ hearts heal you when they win a clash, ♦ diamonds draw an extra card.
- Winning streaks build a combo bonus (+1 damage per extra consecutive win).
- Cards show cost, suit, attack and health; both hands, life bars, energy, turn and combo are always visible.
- Victory and defeat screens with confetti, floating damage numbers, ember particles and WebAudio blips — all generated in code, no assets.
- Fully responsive: playable on mobile widths too.

## Layout

```
game/index.html   the whole game (single static file)
screenshots/      title / clash / victory / defeat renders
main.ts           entry program (Node 22): copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts   make.fun game library, copied from the kit unchanged
serve.ts          local static server for play-testing
```

Verify locally:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see LICENSE.
