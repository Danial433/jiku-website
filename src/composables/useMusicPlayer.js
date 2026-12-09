import { reactive, readonly } from "vue";
import { playerAssets } from "@/data/luckyStarBox";

/*
|--------------------------------------------------------------------------
| Site music: the Lucky Star music player (ls-musicplayerkn.exe)
|--------------------------------------------------------------------------
|
| One <audio> element for the whole site, created on the first Play press and
| kept at module scope. The player window (KonataPlayer.vue) only draws this
| state, so closing the window keeps the music going and reopening it shows
| the same track and time, without a second audio.
|
| The rules are the original program's (see plans/lucky-star-box-typing-player.md):
| - Play always starts the current track from the top.
| - Stop stops; the time stays where it was.
| - Previous / Next change track, and restart it if music was playing.
| - The time counts whole seconds while playing. After the length written in
|   the program (+5 seconds) it moves to the next track; after track 10 it stops.
| Nothing plays until the visitor enters the desktop (EntranceOverlay.vue
| starts the current track) or presses Play. Nothing is remembered between
| visits except the volume (the original has no volume control; the site keeps
| its quiet level).
|
*/

const tracks = playerAssets.tracks;
const DEFAULT_VOLUME = 0.05;

function loadVolume() {
  try {
    const saved = JSON.parse(localStorage.getItem("jiku-player") || "{}") || {};
    return Number.isFinite(saved.volume) ? Math.min(Math.max(saved.volume, 0), 1) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

const state = reactive({
  index: 0, // current track (0-9)
  playing: false,
  elapsed: 0, // seconds shown on the display
  remaining: 0, // seconds until the player moves on
  // Button shown pressed for one frame: 0 none, 1 previous, 2 play, 3 stop, 4 next.
  flash: 0,
  // null | "failed": the track is missing or could not be played
  error: null
});

let audio = null;
let ticker = null;
let lastSecond = 0;

function ensureAudio() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "auto";
  audio.volume = loadVolume();
  audio.addEventListener("error", () => {
    if (audio.getAttribute("src")) fail();
  });
  return audio;
}

function fail() {
  state.error = "failed";
  state.playing = false;
  stopTicker();
  if (audio) audio.pause();
}

// The original counts a second each time the clock's whole second changes.
function startTicker() {
  if (ticker) return;
  lastSecond = Math.floor(Date.now() / 1000);
  ticker = setInterval(() => {
    const second = Math.floor(Date.now() / 1000);
    if (second === lastSecond) return;
    lastSecond = second;
    if (!state.playing) return;
    state.elapsed += 1;
    state.remaining -= 1;
    if (state.remaining <= 0) {
      if (audio) audio.pause();
      state.elapsed = 0;
      if (state.index === tracks.length - 1) {
        state.playing = false;
        stopTicker();
      }
      next();
    }
  }, 50);
}

function stopTicker() {
  clearInterval(ticker);
  ticker = null;
}

// mmstop, mmload, mmplay: the track from the top.
function start() {
  const el = ensureAudio();
  const track = tracks[state.index];
  state.error = null;
  state.playing = true;
  state.remaining = track.length;
  state.elapsed = 0;
  el.pause();
  el.src = track.src;
  el.play().catch((error) => {
    // Changing track while it loads rejects play() too; that is not a failure.
    if (error?.name !== "AbortError") fail();
  });
  startTicker();
}

function play() {
  state.flash = 2;
  start();
}

function stop() {
  state.flash = 3;
  state.playing = false;
  stopTicker();
  if (audio) audio.pause();
}

function previous() {
  state.flash = 1;
  if (state.index > 0) {
    state.index -= 1;
    if (state.playing) start();
  }
}

function next() {
  if (state.index < tracks.length - 1) {
    state.index += 1;
    if (state.playing) start();
  }
  state.flash = 4;
}

function clearFlash() {
  state.flash = 0;
}

export function useMusicPlayer() {
  return { tracks, player: readonly(state), play, stop, previous, next, clearFlash };
}
