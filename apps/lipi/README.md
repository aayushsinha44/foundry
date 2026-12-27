# Lipi

**A structured way to learn a language: its letters and sounds, then words, sentences and grammar.**

Every language follows the same steps. Kannada is the first, with more Indian languages (such as Odia, Tamil and Bengali) and international ones (such as French and German) planned. Lipi means script. It runs at [lipi.aayushsinha.me](https://lipi.aayushsinha.me).

## What you can do

- **Languages:** a tile for each, with how far along you are.
- **Letters:** all 49 of Kannada's, each with its sound.
- **First words:** five words for each of Kannada's 13 vowels, with a photo and how it is said.
- **Sentences and grammar:** ten things to say when meeting someone, and how a sentence is put together.
- **Quizzes:** each lesson ends with one. 70% passes it. Nothing is locked.
- **Offline:** add it to your home screen, and lessons you have opened work without a connection.
- **Start over:** reset one lesson, or everything.
- **No account:** progress is kept on the device, and is lost if the browser's data is cleared.

| Stage | What it teaches | |
|---|---|---|
| **Seedling** | Letters, first words, short sentences, basic grammar | Here, with words for the vowels only |
| **Sapling** | Harder spellings and sounds, tenses, conversations | Later |
| **Banyan** | Stories, idioms, formal and spoken language | Later |

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run lipi-web:dev      # for writing code
pnpm moon run lipi-web:preview  # the built app, with offline use
```

Open http://localhost:5177.

## Add a language, or to one

A new language is a folder in `web/app/content/`, listed in `content/index.ts`. Its tile, pages and addresses follow from that.

1. Add the items to its folder in `web/app/content/`.
2. Make their sounds with `ELEVENLABS_API_KEY=... pnpm moon run lipi-web:audio`. It needs `ffmpeg`, and makes only what is missing.
3. For a word, add a square photo to `web/public/media/<language>/photos/<id>.webp`, and its credit to `credits.json`.

The rules for changing it are in [AGENTS.md](AGENTS.md).
