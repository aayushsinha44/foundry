# Lipi

A web app at https://lipi.aayushsinha.me that gives people a structured way to learn many languages, Indian and international. Kannada and Odia are only the first. See [README.md](README.md) for what it does and its commands, and the [root guide](../../AGENTS.md) for the rules every app follows.

- **Only files.** Every page is prerendered (`react-router.config.ts`), and its Worker serves `build/client` with no code, database or secrets.
- **No sign-in for now, but keep room for it.** Progress is read and saved only through `web/app/lib/progress.ts`, so accounts would change that file and no screen. Its keys are language and lesson ids (`kn/vowels-1`): never rename a lesson id, or people lose their progress.
- **Never present it as an app for one language.** Say what is ready today, and that more languages are planned.
- **Content is data.** A language is a folder in `web/app/content/` with the shape in `types.ts`, listed in `content/index.ts`. Screens know nothing about any one language. It then gets its tile on the dashboard (`/learn`) by itself. A new script needs its font in `app.css`.
- **Stages** are Seedling, Sapling and Banyan, the same for every language, in `content/stages.ts`.
- **Sounds** come from ElevenLabs, made once by `web/scripts/audio.ts` and committed. The key is only for that script: never in the app, CI or this repository.
- **Odia's sounds are a stopgap.** ElevenLabs does not support Odia, though it reads the script. Replace them with recordings or a voice made for Odia.
- **Photos** are shared by all languages and named after an item's `meaning`, so the same meaning needs the same words. They are from Wikimedia Commons with a CC, public domain or similar free licence, never NC or ND. Each needs its credit in `credits.json`, shown at `/credits`. The digits are our own.
- **Offline:** `web/app/service-worker.js` saves the app at install and a lesson's media when it is opened. A sound or photo is kept under its name for good, so when replacing one, rename `MEDIA_CACHE` there and in `lib/media.ts`.
- Someone who speaks the language should check new words, sentences and sounds.
- Its brand colour is green, in `web/app/app.css`, `root.tsx`, the manifest and `web/public/icons/`.
