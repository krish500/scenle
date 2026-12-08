# How Scenle works

## 1. Picking the daily film

The hard part of a movie guessing game isn't the guessing, it's picking films. A great frame from a movie you've never seen isn't a fair puzzle.

So I used IMDb's public datasets (title basics and ratings) and sorted every film by how many ratings it has. That number is the best free stand-in I found for "how many people have actually seen this":

| Tier | IMDb ratings | Example |
|---|---|---|
| Popular (hits) | 500,000+ | The Dark Knight, Shrek, Inception |
| Well-known acclaimed | 200,000 to 500,000, rated 7.2+ | Vertigo, Stand by Me, Jojo Rabbit |
| Scenlephile (niche) | 40,000 to 200,000, rated 7.5+ | High and Low, Chungking Express |

Each mode draws from a different mix:

- **Classic**: 3 hits for every 2 well-known acclaimed films, so it's a little harder than pure blockbusters
- **One Frame**: hits only, since one frame is already hard
- **Multiplayer**: a 50/50 coin flip each round
- **Scenlephile** (setting): niche films only

Everyone has to get the same film on the same day, without a server. So the order is a fixed, seeded shuffle of the list, and the day number picks the position. If a film can't be found or doesn't have enough stills, it moves to the next one in the same fixed order, so every player still lands on the same film.

Matching was a real bug at first. Searching by title alone meant "Up" (2009) could match some small film also called "Up". Now the release year has to match too, checked against the film's own page if the search result doesn't list it.

## 2. Loading stills fast

The first version was slow. Before showing anything it:

1. tried 4 candidate films at once,
2. test-loaded 12 full-size stills per film (about 2 MB each) to make sure none were dead links,
3. and waited for the slowest of the 4 films.

On a normal connection that's around 100 MB before the first frame. In a simulated 20 Mbps test it hadn't shown a frame after 90 seconds.

What I changed:

- **Lazy checking.** No more up-front test. If a still fails to load while you play, a spare still from the same film swaps in.
- **First ready wins.** It still tries 4 films at once, but takes the first one (in order) that succeeds instead of waiting for all 4.
- **Smaller images.** Stills go through an image cache that resizes them to 1600px WebP, about 150 KB instead of 2 MB, with a fallback chain if that fails: resized, then original, then thumbnail, then a spare.
- **Preload only the next frame**, not all of them at once.

Same simulated test after: first frame in about 3 seconds, and the next frame shows instantly when you skip.

## 3. Multiplayer without a backend

Players connect directly to each other with WebRTC through PeerJS. PeerJS's free public server only helps them find each other. After that, everything goes browser to browser.

The host's browser is the referee:

- It picks the film and sends everyone the frames, but **never the title**, so nobody can find the answer in the network traffic.
- Every guess goes to the host, which checks it and either ends the round or replies "wrong" to that player.
- Everyone's clock is synced to the host's, so frames unlock at the same moment for all players.

Scoring is 1000 points on frame 1, down by 150 per frame to 250 on frame 6. Solving on frame 1 or 2 adds an early bonus (+300 or +150) to reward risky early guesses. Wrong guesses cost a 1.5-second cooldown, so you can't spam titles.

A bug I fixed: your guess used to show up as wrong the instant you sent it, then flip to a win a moment later when the host confirmed it. Now a guess only gets marked wrong once the host says so.

## 4. "So close" hints

When a guess is wrong, the game looks up that film's director and year and compares them with the answer's:

- same director: "Same director!"
- same year: "Same year!"
- 1 or 2 years off: "So close: 2 years off"

Being almost right is what makes you want to come back tomorrow, so these only show when there's a real near miss. Otherwise the row stays plain.

## 5. Stats and analytics

There are no accounts. Streaks, stats and past puzzles are saved in the browser's local storage. Streaks only count the day's puzzle, so you can't farm one from the archive.

For analytics I use GoatCounter (no cookies, no personal data) with a handful of custom events: started, solved and missed per mode, shared a result, created or joined a multiplayer room, and returned the next day. That last one is the number I watch.
