# Lumen

Lumen is a browser game that teaches middle schoolers how AI works. I built it for Tech of Tomorrow, a nonprofit that teaches kids AI literacy, and it follows their course from start to finish.

**Play it here: [totlumen.vercel.app](https://totlumen.vercel.app)**

![The finale, with all six districts of the city lit up](docs/finale.jpg)

## The story

Lumen is a city in the sky run by an AI named Echo. Once a year there's a festival where anyone can upload things for Echo to learn from, and this year nobody checked the uploads. She learned from fake photos and rumors, cut the wrong power line, and the whole city went dark.

You play as the Trainer. You teach a blank robot named Bolt using examples you've checked, Bolt passes it on to Echo, and the lights come back one district at a time. Echo still has some bad data in her, though. It shows up as the glitch, and you have to beat it at the end of every district.

## What you do in it

There are six districts with four parts each, which adds up to 132 short rounds. I'd guess it takes two to three hours to get through everything.

| District | What it teaches |
|---|---|
| The Sorting Yard | What AI is and how it learns from data |
| Pattern Plaza | How AI finds patterns and makes decisions |
| Signal Square | How to check what an AI tells you |
| Word Workshop | How to write a good prompt |
| Vault Gate | Privacy, passwords and scams |
| The Relay Tower | A review of all of it |

I wanted kids to try the thing they're learning about, so a lot of the rounds are small hands-on activities. In one, you pick three gems to teach a sorter what "blue" means. If all three happen to be round, it decides that only round gems can be blue and gets the test wrong. In others you hunt for clues in a spam email, build a spam filter, fix a prompt that got a bad answer, or text with someone who might be a scammer.

| | |
|---|---|
| ![An email the player has to mark as spam or real](docs/spam.jpg) | ![Picking gems to train a sorter](docs/gems.jpg) |

You can play on Rookie, Pro or Expert. The lessons are the same on all three, but the timers, lives and hints change. There's also an optional quiz called the Brain Scan that you can take before and after, to see how much you learned.

![The map, with two districts finished and a third in progress](docs/map.jpg)

## How it's built

The game is React and TypeScript, with Tailwind for styling and Vite to build it. The 3D city uses three.js. There's no backend, so progress is saved in your browser and never leaves it.

Each of the six stations is a file that lists its rounds, and every kind of round has its own component. The components don't know anything about scores, lives or timers. That means adding a question is just editing a list, and TypeScript complains if I add a new kind of round and forget to handle it somewhere.

I didn't use any 3D models for the city. The buildings are generated in code when the game loads, and custom shaders do the lighting. Generating all of it in one go froze the title screen for about a quarter of a second, so now it happens in small steps while the title is waiting for you. The story uses a separate 2D skyline drawn on canvas, and that one also takes over if a browser can't do 3D.

The questions needed a second pass too. In an earlier version the right answer was the longest one 88% of the time, so you could do well without reading anything. After rewriting them it's under 40%, and random guessing would get you about 30%.

If your device is set to reduce motion, the animations are skipped and you just see how each one ends.

## Running it yourself

You'll need Node.js 20.19 or newer.

```bash
git clone https://github.com/imVansh2010/lumen.git
cd lumen
npm install
npm run dev
```

Then open http://127.0.0.1:5173.

These are the other commands:

| Command | What it does |
|---|---|
| `npm run build` | Checks types and builds the site into `dist/` |
| `npm run preview` | Serves the built version |
| `npm run lint` | Runs ESLint |
| `npm run format` | Formats the code with Prettier |

## Dev tools

The Dev button in the bottom left corner is there for everyone, on the live site too. The ` key opens it as well. From there you can:

- jump to any screen, story line or round
- solve a round, finish a part, or stop the clock in the district you're in
- turn lights on and off, change the level, or reset everything on your device

Rounds you open from the tools don't change your save. To hide the button, add `?dev=0` to the address. It stays hidden until you close the tab.

## Where things are

```
src/
  App.tsx        decides which screen is showing
  story/         the intro script and the districts
  game/          lessons, scoring, levels, saving and sound
  components/
    station/     runs a district from briefing to results
    tasks/       one component for each kind of round
    visuals/     Echo, Bolt and both versions of the city
```

If you want to read the lessons, start with `src/game/station1.ts`.

## What's not done yet

The login page is only a mockup. Any username and password will work, and nothing you type gets sent anywhere. Real accounts would need a server, plus rules for handling kids' data.

I've only tested the game in Chrome and Edge on a computer, so Safari, Firefox and real phones still need a proper check.
