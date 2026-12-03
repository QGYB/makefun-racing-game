# Copperwake GP

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/QGYB/makefun-racing-game/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/QGYB/makefun-racing-game/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

A four-car, three-lap race across two overhead circuits.

Run `node serve.ts` and open `http://localhost:8080`. Any static HTTP server rooted at `game/` works.

## Controls

| Input | Action |
| --- | --- |
| ↑ / W | Throttle |
| ↓ / S | Brake |
| ← → / A D | Steer |
| 1 / 2 / 3 or click a garage card | Select COPPER, SURGE or KITE on the starting grid |
| 4 / 5 or click a circuit card | Select Tidal Basin or Red Quarry on the starting grid |
| Space | Start or pause |
| P / Escape | Pause or resume |
| R | Restart with a fresh countdown |
| M | Toggle synthesized engine, skid and start sounds |
| Click Garage during pause or results | Return to car and circuit selection |

## Why this line works

Brake on the approach to East Hairpin, then release the brake as you unwind the steering. Steering gets slower at high speed and the rear drifts when you turn under braking. The gravel pulls speed out of the car, so a tighter entry only pays if you leave enough asphalt on the exit. The long pit straight gives you room to go side by side before the hairpin.

Each lap requires the sector checkpoints in order and a forward crossing of the painted finish line. Three laps give you a final position, total time and individual splits, with the fastest lap marked in the results. The first split includes the standing start.

The garage puts all three cars in one full-width row under the track, with distinct silhouettes and 20-pixel stat bars that show numeric values such as TOP SPEED 302. Press 1–3 or click a card to select a car. The balanced COPPER prototype can brake in a straight line and take a late apex. The fast SURGE roadster needs the earliest braking point and more room for its drift. The KITE coupe gives up straight-line speed for stronger brakes and enough grip to carry speed through the Low Tide Esses.

Press 4 or 5 or click a circuit card to choose a track. Tidal Basin links sweeping bends around the water. Red Quarry gives you a long run up to speed before the north corner, then asks you to brake again for the deep cutback and west switchback. The circuit cards preview both shapes, and brake boards mark key approach distances.

Use `?shot=start|play|overtake|end&track=tidal|quarry&seed=1` to replay a seeded steering pilot through the same timed race used for keyboard play. The start shot freezes on lap 1 of 3 with all four cars on the grid, a large 2 and two red lights. Use `?shot=garage` to show the starting grid with car and circuit selection.

Polish round 4 gives the player and rivals pale, paired rear-tyre trails that fade behind them. The garage fits the circuit choices, all three car cards and the controls into a 1280 × 800 viewport. The cover follows the seeded pilot through traffic at Red Quarry.

## Screenshots

| View | JPEG | Size |
| --- | --- | ---: |
| Cover, close pack at Red Quarry’s North Turn, lap 1 | [1-red-quarry.jpg](screenshots/1-red-quarry.jpg) | 127,770 bytes |
| Garage and circuit selection | [2-garage.jpg](screenshots/2-garage.jpg) | 120,923 bytes |
| Starting grid countdown | [3-start.jpg](screenshots/3-start.jpg) | 127,538 bytes |
| Red Quarry, first-place finish | [4-finish.jpg](screenshots/4-finish.jpg) | 143,141 bytes |
