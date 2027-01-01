# Lumen

Lumen is a browser game that teaches middle schoolers how AI works. I built it for [Tech of Tomorrow](https://techoftomorrow.net), a nonprofit that teaches kids AI literacy, and it follows their course from start to finish.

**[Play it at totlumen.vercel.app](https://totlumen.vercel.app)**

![The finale, with all six districts of the city lit up](docs/finale.jpg)

## Contents

- [About the game](#about-the-game)
- [Features](#features)
- [Built with](#built-with)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Security and privacy](#security-and-privacy)
- [Status](#status)
- [Contributing](#contributing)
- [License](#license)

## About the game

Lumen is a city in the sky run by an AI named Echo. Once a year there's a festival where anyone can upload things for Echo to learn from, and this year nobody checked the uploads. She learned from fake photos and rumors, cut the wrong power line, and the whole city went dark.

You play as the Trainer. You teach a blank robot named Bolt using examples you've checked, Bolt passes it on to Echo, and the lights come back one district at a time.

| District | What it teaches |
|---|---|
| The Sorting Yard | What AI is and how it learns from data |
| Pattern Plaza | How AI finds patterns and makes decisions |
| Signal Square | How to check what an AI tells you |
| Word Workshop | How to write a good prompt |
| Vault Gate | Privacy, passwords and scams |
| The Relay Tower | A review of all of it |

![The map, with two districts finished and a third in progress](docs/map.jpg)

## Features

- **132 short rounds** in six districts. I'd guess it takes two to three hours to get through everything.
- **Hands-on activities.** In one round you pick three gems to teach a sorter what "blue" means. If all three happen to be round, it decides that only round gems can be blue and gets the test wrong. In others you build a spam filter, fix a prompt that got a bad answer, or text with someone who might be a scammer.
- **A 3D city** that lights up as you finish each part.
- **Three levels**: Rookie, Pro and Expert. The lessons are the same, but the timers, lives and hints change.
- **Nobody gets stuck.** After three misses on a round you can ask for the answer, and the game explains it before you move on.
- **An optional quiz** called the Brain Scan that you can take before and after, to see how much you learned.
- **Accounts**, so you can pick up where you left off on another computer. In Settings you can change your name, start one district over, or delete your account.
- **Sound you can turn off on any screen**, and support for devices set to reduce motion.

| | |
|---|---|
| ![An email the player has to mark as spam or real](docs/spam.jpg) | ![Picking gems to train a sorter](docs/gems.jpg) |

![A district coming back online in the 3D city](docs/relight.jpg)

## Built with

- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org) for the game
- [three.js](https://threejs.org) for the 3D city
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Supabase](https://supabase.com) for accounts and saves
- [Vite](https://vite.dev) to build it and [Vercel](https://vercel.com) to host it

## Getting started

You'll need [Node.js](https://nodejs.org) 20.19, 22.13, or 24 and newer.

```bash
git clone https://github.com/imVansh2010/lumen.git
cd lumen
npm install
npm run dev
```

Then open http://127.0.0.1:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the game and reloads it when you change a file |
| `npm run build` | Checks types and builds the site into `dist/` |
| `npm run preview` | Serves the built version |
| `npm run lint` | Runs ESLint |
| `npm run format` | Formats the code with Prettier |

### Using your own database

A fresh copy talks to the same Supabase project as the live game, so an account you make there is a real one. If you're going to change anything about accounts or saves, use your own project:

1. Make a project on [Supabase](https://supabase.com) and turn off "Confirm email" in its sign-in settings.
2. Create the tables and their rules:

   ```bash
   npx supabase link --project-ref your-project-id
   npx supabase db push
   ```

3. Add a file named `.env.local` with your project's address and its publishable key. Never put the secret key here, because everything in this file ends up in the browser.

   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_KEY=your-publishable-key
   ```

4. If you host it, put your project's address in the `Content-Security-Policy` line of `vercel.json`. Browsers block it otherwise.

## Project structure

```
src/
  App.tsx        decides which screen is showing
  story/         the intro script and the districts
  game/          lessons, scoring, levels, saving and sound
  cloud/         accounts and saving online
  privacy/       the privacy policy page
  components/
    station/     runs a district from briefing to results
    tasks/       the activities, grouped by kind of round
    visuals/     Echo, Bolt and both versions of the city
supabase/        database tables, rules and settings
docs/            pictures for this page
```

If you want to read the lessons, start with `src/game/station1.ts`.

## How it works

**Lessons are data.** Each district is a file that lists its rounds, and every kind of round has its own component. The components don't know anything about scores, lives or timers. Adding a question is just editing a list, and TypeScript complains if I add a new kind of round and forget to handle it somewhere.

**The city is made in code.** There are no 3D model files. The buildings are generated when the game loads, and custom shaders do the lighting. The story uses a separate 2D skyline drawn on canvas, which also takes over if a browser can't do 3D.

**Saves survive a bad connection.** Progress goes into the browser right away and then to Supabase. If the connection drops, the game keeps the save and tries again later. When two computers have different saves, they're combined so nobody loses lights or stars.

## Security and privacy

- Database rules only let each player read and change their own save.
- The site sends a Content Security Policy, so the browser only loads code from the game itself.
- The key in `src/cloud/config.ts` is a publishable one that's meant to be public. The database rules are what protect the saves.
- Deleting an account removes its save and quiz answers with it.
- The [privacy policy](https://totlumen.vercel.app/privacy) says what is collected and why.

If you find a security problem, please email techoftomorrowsocials@gmail.com and don't post it as a public issue.

## Status

The game is finished and playable from start to end. This is what's left:

- Password reset emails and Google sign-in are built but not switched on yet.
- I've only tested it in Chrome and Edge on a computer, so Safari, Firefox and real phones still need a proper check.

## Contributing

If something is broken or a question is confusing, [open an issue](https://github.com/imVansh2010/lumen/issues) and tell me what you were doing when it happened. For code changes, please open an issue first so we can talk about it. Run `npm run lint` and `npm run build` before sending a pull request.

## License

This project doesn't have a license yet, so please ask me before reusing the code or the lessons.
