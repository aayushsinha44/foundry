# Lipi

**Learn a language from its first letter: how it looks, how it sounds and what it means.**

Lipi means script. It starts with Kannada, and is made for more languages. It will run at lipi.aayushsinha.me.

## What you can do

- **Letters:** all 49 Kannada letters, each with its sound.
- **First words:** five words for each of the 13 vowels, with a photo and how it is said.
- **Sentences and grammar:** ten things to say when meeting someone, and how a sentence is put together.
- **Quizzes:** each lesson ends with one. 70% passes it. Nothing is locked.
- **Offline:** add it to your home screen, and lessons you have opened work without a connection.
- **Start over:** reset one lesson, or everything.
- **No account:** progress is kept on the device, and is lost if the browser's data is cleared.

| Stage | What it teaches | |
|---|---|---|
| **Seedling** | Letters, first words, short sentences, basic grammar | Here, with words for the vowels only |
| **Sapling** | Vowel signs, joined letters, tenses, conversations | Later |
| **Banyan** | Stories, idioms, formal and spoken language | Later |

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run lipi-web:dev      # for writing code
pnpm moon run lipi-web:preview  # the built app, with offline use
```

Open http://localhost:5177.

## Add to a language

1. Add the items to its folder in `web/app/content/`.
2. Make their sounds with `ELEVENLABS_API_KEY=... pnpm moon run lipi-web:audio`. It needs `ffmpeg`, and makes only what is missing.
3. For a word, add a square photo to `web/public/media/<language>/photos/<id>.webp`, and its credit to `credits.json`.

The rules for changing it are in [AGENTS.md](AGENTS.md).
