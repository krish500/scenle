// Showing a still, fast. Trimmed from the full game.
//
// Before: test-load 12 full-size stills per candidate film up front (~100 MB),
// then show 2 MB originals. After: no up-front test, resized images through a
// cache, and a fallback chain if anything fails.

// ~150 KB resized WebP instead of a ~2 MB original
const sizedUrl = u => "https://wsrv.nl/?url=" + encodeURIComponent(u.replace(/^https?:\/\//, "")) +
                      "&w=1600&output=webp&q=85";

function showStill(src, onFail) {
  const tries = [sizedUrl(src), src, thumbnailOf(src)].filter(Boolean);
  const token = ++currentToken;   // ignore late loads from frames the player already moved past

  const next = () => {
    if (token !== currentToken) return;
    if (tries.length) return load(tries.shift());
    if (onFail && onFail()) return;    // swap in a spare still from the same film
    showError(src);
  };

  const load = url => {
    const timer = setTimeout(next, 10000);
    img.onload = () => { if (token === currentToken) { clearTimeout(timer); reveal(img); } };
    img.onerror = () => { clearTimeout(timer); next(); };
    img.src = url;
  };

  next();
}

// Only preload the frame the player will see next, not every frame at once.
function preloadNext(frames, unlocked) {
  const u = frames[unlocked];
  if (u) new Image().src = sizedUrl(u);
}
