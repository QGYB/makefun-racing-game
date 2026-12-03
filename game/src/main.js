import { raceAudio } from './audio.js';
import { STEP } from './config.js';
import { createGarage, garageCars } from './garage.js';
import { createHud, startSignal } from './hud.js';
import { bindInput } from './input.js';
import { newRace, startRace, stepRace } from './race.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 1;
const drawTrack = createRenderer(document.querySelector('#track'));
const drawHud = createHud();
const audio = raceAudio();
let race = shot ? stageShot(shot, seed) : newRace();
let frozen = Boolean(shot);
let paused = false;
let previous = performance.now();
let elapsed = 0;
let selected = 0;
const drawGarage = createGarage(index => {
  if (race.phase !== 'title') return;
  selected = index;
  race = newRace(garageCars[selected]);
  drawGarage(true, selected);
});
drawGarage(race.phase === 'title', selected);

function restart() {
  frozen = false;
  paused = false;
  elapsed = 0;
  race = newRace(garageCars[selected]);
  startRace(race);
  drawGarage(false, selected);
}

function pause(onlyPause = false) {
  if (frozen || race.phase === 'title' || race.phase === 'results') return;
  paused = onlyPause || !paused;
  elapsed = 0;
}

function action() {
  if (frozen || race.phase === 'title' || race.phase === 'results') restart();
  else pause();
}

function sound() {
  const enabled = audio.toggle();
  const button = document.querySelector('#sound');
  button.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
  button.setAttribute('aria-pressed', String(enabled));
}

const readInput = bindInput({ action, restart, pause, sound });

function frame(now) {
  if (!paused && !frozen) {
    elapsed += Math.min((now - previous) / 1000, 0.1);
    const input = readInput();
    while (elapsed >= STEP) {
      stepRace(race, input, STEP);
      elapsed -= STEP;
    }
  }
  previous = now;
  if (!frozen) audio.update(race, startSignal(race), paused);
  drawTrack(race);
  drawHud(race, paused);
  requestAnimationFrame(frame);
}

drawTrack(race);
drawHud(race, paused);
requestAnimationFrame(frame);
