import { spawnSync } from "node:child_process";

const RATE = 44100;
/** Quieter than this is a pause, in RMS of a sample from -1 to 1. */
const QUIET = 0.012;
const FRAME = RATE / 100;
/** In frames of 10 ms: shorter silences are inside a sound, and shorter sounds are clicks. */
const MIN_PAUSE = 18;
const MIN_SOUND = 12;
const PADDING = 6;

const ffmpeg = (args: string[], input: Buffer) =>
  spawnSync("ffmpeg", ["-v", "error", ...args, "pipe:1"], { input, maxBuffer: 1 << 28 }).stdout;

const RAW = ["-f", "f32le", "-ar", `${RATE}`, "-ac", "1"];

/** Cuts a recording into the sounds between its pauses, or gives null when there are not `count` of them. */
export function splitAtPauses(mp3: Buffer, count: number): Buffer[] | null {
  const raw = ffmpeg(["-i", "pipe:0", ...RAW], mp3);
  const samples = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength - (raw.byteLength % 4)));

  const sounds: { from: number; to: number }[] = [];
  for (let frame = 0; frame * FRAME < samples.length; frame++) {
    const part = samples.subarray(frame * FRAME, (frame + 1) * FRAME);
    if (Math.sqrt(part.reduce((sum, value) => sum + value * value, 0) / part.length) < QUIET) continue;
    const last = sounds.at(-1);
    if (last && frame - last.to < MIN_PAUSE) last.to = frame;
    else sounds.push({ from: frame, to: frame });
  }

  const whole = sounds.filter(({ from, to }) => to - from >= MIN_SOUND);
  if (whole.length !== count) return null;
  return whole.map(({ from, to }) => {
    const cut = samples.slice(Math.max(0, from - PADDING) * FRAME, (to + PADDING) * FRAME);
    return ffmpeg([...RAW, "-i", "pipe:0", "-b:a", "64k", "-f", "mp3"], Buffer.from(cut.buffer));
  });
}
