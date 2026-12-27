const VOICE = "mActWQg9kibLro6Z2ouY"; // Riya Rao, clear and crisp.
const MODEL = "eleven_v3"; // The one that speaks Kannada.

/** An MP3 of `text`. */
export async function speak(text: string, language: string) {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "", "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: MODEL, language_code: language }),
  });
  if (!response.ok) throw new Error(`${text}: ${response.status} ${await response.text()}`);
  return Buffer.from(await response.arrayBuffer());
}
