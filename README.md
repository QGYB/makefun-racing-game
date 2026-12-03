# Copperwake GP

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/QGYB/makefun-racing-game/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/QGYB/makefun-racing-game/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

A three-lap coastal sprint around the Copperwake tidal basin.

Run `node serve.ts` and open `http://localhost:8080`. Any static HTTP server rooted at `game/` works.

## Controls

| Input | Action |
| --- | --- |
| ↑ / W | Throttle |
| ↓ / S | Brake |
| ← → / A D | Steer |
| 1 / 2 / 3 or click a garage card | Select COPPER, SURGE or KITE on the starting grid |
| Space | Start or pause |
| P / Escape | Pause or resume |
| R | Restart with a fresh countdown |
| M | Toggle synthesized engine, skid and start sounds |

## Why this line works

Brake on the approach to East Hairpin, then release the brake as you unwind the steering. Steering gets slower at high speed and the rear drifts when you turn under braking. The gravel pulls speed out of the car, so a tighter entry only pays if you leave enough asphalt on the exit. The long pit straight gives you room to go side by side before the hairpin.

Each lap requires the sector checkpoints in order and a forward crossing of the painted finish line. Three laps give you a final position, total time and individual splits, with the fastest lap marked in the results. The first split includes the standing start.

Each garage car wants a different line. The balanced COPPER prototype can brake in a straight line and take a late apex. The fast SURGE roadster needs the earliest braking point and more room for its drift. The KITE coupe gives up straight-line speed for stronger brakes and enough grip to carry speed through the Low Tide Esses.

The capture URLs `?shot=start|play|overtake|end&seed=1` replay a seeded steering pilot through the same timed race used for keyboard play. Use `?shot=garage` to show the starting grid with car selection.

## Screenshots

| View | JPEG | Size |
| --- | --- | ---: |
| Garage | [1-title.jpg](screenshots/1-title.jpg) | 135,224 bytes |
| Race start | [2-race.jpg](screenshots/2-race.jpg) | 127,483 bytes |
| East Hairpin overtake | [3-overtake.jpg](screenshots/3-overtake.jpg) | 127,306 bytes |
| First-place finish | [4-finish.jpg](screenshots/4-finish.jpg) | 131,516 bytes |
