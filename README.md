# Lumen

Lumen is a browser game that teaches middle school students how AI works and how to use it well. I built it for [Tech of Tomorrow](https://techoftomorrow.net), a nonprofit that teaches AI literacy, and it follows their course from start to finish.

**[Play it at lumen.techoftomorrow.net](https://lumen.techoftomorrow.net)**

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
- [Feedback](#feedback)
- [License](#license)

## About the game

Lumen is a city in the sky run by an AI named Echo. At a yearly festival, anyone can upload things for Echo to learn from. This year nobody checked the uploads. Echo learned from fake photos and rumors, cut the wrong power line, and the whole city went dark.

The player is the Trainer, who teaches a blank robot named Bolt using examples that have been checked. Bolt passes what it learns on to Echo, and the lights come back one district at a time.

| District | What it teaches |
|---|---|
| The Sorting Yard | What AI is and how it learns from data |
| Pattern Plaza | How AI finds patterns and makes decisions |
| Signal Square | How to check what an AI tells you |
| Word Workshop | How to write a good prompt |
| Vault Gate | Privacy, passwords and scams |
| The Relay Tower | A review of the whole course |

![The map, with two districts finished and a third in progress](docs/map.jpg)

## Features

- **132 short rounds** across six districts, which I estimate take two to three hours in total.
- **Hands-on activities.** In one round, players pick three gems to teach a sorter what "blue" means. If all three are round, the sorter decides that only round gems can be blue and fails its test. In others, they build a spam filter, fix a prompt that got a bad answer, or reply to someone who might be a scammer.
- **Visible progress.** Each finished part turns on more of the city's lights.
- **Three levels:** Rookie, Pro and Expert. The lessons stay the same, while the timers, lives and hints change.
- **Help when a round is too hard.** After five misses on the same round, players can ask for the answer and read why it is right before moving on.
- **An optional quiz**, the Brain Scan, taken before and after the course to measure what a player learned.
- **Accounts** that save progress across computers. Players sign up with an email and password or with Google. In Settings, players can change their name, start a district over or delete their account.
- **Accessibility options:** sound can be turned off on any screen, and the game respects a device's reduced motion setting.

| | |
|---|---|
| ![An email the player has to mark as spam or real](docs/spam.jpg) | ![Picking gems to train a sorter](docs/gems.jpg) |

![A district getting its power back](docs/relight.jpg)

## Built with

- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org) for the interface and game logic
- [three.js](https://threejs.org) for the city scenes
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Supabase](https://supabase.com) for accounts and saves
- [Vite](https://vite.dev) for builds and [Vercel](https://vercel.com) for hosting

## Getting started

These steps are for people working on Lumen. Please read the [license](#license) first.

Development requires [Node.js](https://nodejs.org) 20.19, 22.13, or 24 and newer.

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

### Using a separate database

By default, a local copy connects to the same Supabase project as the live game, so any account created there is real. Changes to accounts or saves should be tested on a separate project:

1. Create a project on [Supabase](https://supabase.com) and turn off "Confirm email" in its sign-in settings.
2. Create the tables and their rules:

   ```bash
   npx supabase link --project-ref your-project-id
   npx supabase db push --remote
   ```

3. Add a file named `.env.local` with the project's address and its publishable key. Never put the secret key here, because everything in this file reaches the browser.

   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_KEY=your-publishable-key
   ```

## Project structure

```
src/
  App.tsx        decides which screen is showing
  story/         the intro script and the districts
  game/          lessons, scoring, levels, saving and sound
  cloud/         accounts and saving online
  privacy/       the privacy policy page
  notfound/      the page for addresses that don't exist
  components/
    station/     runs a district from briefing to results
    tasks/       the activities, grouped by kind of round
    visuals/     Echo, Bolt and the city
supabase/        database tables, rules and settings
docs/            pictures for this page
```

The lessons start in `src/game/station1.ts`.

## How it works

**Lessons are data.** Each district is a file that lists its rounds, and each kind of round has its own component. The components know nothing about scores, lives or timers, so adding a question only means editing a list. If a new kind of round isn't handled everywhere it needs to be, TypeScript reports an error.

**Saves survive a bad connection.** Progress is stored in the browser first and then sent to Supabase. If the connection drops, the game keeps the save and tries again later. When two computers have different saves, they are combined so that no lights or stars are lost.

## Security and privacy

- Database rules let each player read and change only their own save. Anything new in the database is closed until a rule opens it.
- New passwords that are easy to guess, or that contain the player's own name or email, are turned down.
- A Content Security Policy limits the browser to code from the game itself.
- The key in `src/cloud/config.ts` is a publishable key that is meant to be public. The database rules are what protect the saves.
- Deleting an account also deletes its save and quiz answers.
- The [privacy policy](https://lumen.techoftomorrow.net/privacy) explains what is collected and why.

Please report security problems to techoftomorrowsocials@gmail.com and not in a public issue.

## Status

The game is complete and playable from start to finish. Testing so far has been in Chrome and Edge on a computer. Safari, Firefox, tablets and phones still need a full check.

## Feedback

If something is broken or a question is confusing, please [open an issue](https://github.com/imVansh2010/lumen/issues) and describe what you were doing when it happened. I'm not accepting code contributions.

## License

Copyright © 2026-2027 Vansh. All rights reserved.

The code is public to read, but it may not be copied, changed, hosted or reused without my written permission. That includes the lessons, story and artwork. See [LICENSE](LICENSE) for the full terms.
