<img src="assets/icon.svg" width="64" alt="Scenle icon">

# Scenle

A daily movie guessing game. You get six frames from a film and six tries to name it. Every wrong guess or skip unlocks a new frame.

**Play it here: https://scenle.vercel.app**

![Scenle: name the film in six frames](assets/preview.png)

## What it does

- **Classic**: one new film a day, six frames, six guesses
- **One Frame**: one still, six guesses, bigger films
- **Multiplayer**: make a room, send your friends the 4-letter code, and race. A new frame drops every 8 seconds and whoever gets it first takes the round. Guessing on frame 1 or 2 gets bonus points, and if everyone's stuck you can vote to skip.
- **So close**: if a wrong guess has the same director or came out within a couple years of the answer, it tells you
- Streaks, stats and an archive of past days, all saved in your browser. No accounts.

In settings you can switch between **Popular** (box office hits and well-known classics) and **Scenlephile** (deeper cuts).

## How it's built

It's a single-page web app in plain HTML, CSS and JavaScript. No framework, no backend. It's deployed on Vercel and every push goes live automatically.

A few parts I'm proud of:

- **Picking films people have actually seen.** I sorted 12,700+ films by how many ratings they have on IMDb (a decent stand-in for how many people have watched them) and split them into tiers. The daily puzzles are pulled from about 1,700 of those.
- **Multiplayer with no server.** Players connect to each other directly over WebRTC (PeerJS). The host's browser runs the game and is the only one that knows the answer, so nobody can cheat by reading the network traffic.
- **Making it fast.** The first version could take over a minute to show the first frame. I traced where the time went and got it down to about 3 seconds (on a simulated 20 Mbps connection).
- **Analytics** with GoatCounter, which is privacy-friendly with no cookies, to see daily players, return visits and how often people solve each puzzle.

There's more detail in [docs/how-it-works.md](docs/how-it-works.md), and a few trimmed excerpts from the code in [snippets/](snippets/).

## About this repo

The full game source is in a private repo. This one is here to show how it works. If you're a recruiter or interviewer and want to see the full code, reach out and I'm happy to walk you through it.

## Credits

Stills from [FilmGrab](https://film-grab.com/) and [shot.cafe](https://shot.cafe/). Popularity information courtesy of IMDb (https://www.imdb.com). Used with permission. Inspired by Framed, Wordle and Krillion.

© 2026 Krish Singh. All rights reserved. See [LICENSE](LICENSE).
