const VOICE = "mActWQg9kibLro6Z2ouY"; // Riya Rao, clear and crisp.
const MODEL = "eleven_v3"; // The one that speaks Kannada.
/** It reads these from their script, but does not support them, and refuses their code. */
const UNSUPPORTED = ["or"];

const TRIES = 5;
/** At 64 kbps. */
const BYTES_PER_SECOND = 8000;

/** It sometimes says only the start. Even said fast, a letter takes this long. */
const isWhole = (mp3: Buffer, text: string) => mp3.length / BYTES_PER_SECOND >= Math.max(0.45, text.length * 0.05);

/** An MP3 of `text`. */
export async function speak(text: string, language: string) {
  for (let i = 0; i < TRIES; i++) {
    const mp3 = await request(text, language);
    if (isWhole(mp3, text)) return mp3;
  }
  throw new Error(`${text}: too short each time`);
}

async function request(text: string, language: string) {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "", "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: MODEL, ...(!UNSUPPORTED.includes(language) && { language_code: language }) }),
  });
  if (!response.ok) throw new Error(`${text}: ${response.status} ${await response.text()}`);
  return Buffer.from(await response.arrayBuffer());
}
