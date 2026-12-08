// Picking today's film. Trimmed from the full game.
//
// Every player has to land on the same film without a server, so the list is
// shuffled once with a fixed seed and the day number picks the position.
// If a film can't be loaded, it moves on through the same fixed order.

async function dailyFilm(dayId, mode) {
  const cached = store.get(cacheKey(mode, dayId));
  if (cached) return cached;

  const list = POOLS[poolFor(mode)];
  const order = ORDERS[poolFor(mode)];        // seeded shuffle, the same for everyone
  const start = dayId - 1;

  for (let k0 = 0; k0 < 12; k0 += 4) {
    // Start 4 candidates at once...
    const runs = [0, 1, 2, 3].map(j =>
      resolveFilm(list[order[(start + (k0 + j) * 97) % list.length]], dayId * 31 + k0 + j));
    runs.forEach(r => r.catch(() => {}));

    // ...but take them in order, so everyone gets the same film,
    // without waiting for slower candidates after the winner.
    for (const r of runs) {
      try {
        const film = await r;
        store.set(cacheKey(mode, dayId), film);
        return film;
      } catch (e) { /* not found or not enough stills: try the next one */ }
    }
  }
  return offlineBackup(dayId, mode);
}

// Title alone isn't enough: lots of small films share names like "Up" or "Heat",
// so the release year has to match too.
function isSameFilm(result, entry) {
  return names(entry).has(norm(result.title)) &&
         (!entry.year || Math.abs(result.year - entry.year) <= 1);
}
