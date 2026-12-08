// The host's side of multiplayer. Trimmed from the full game.
//
// Players talk to each other directly over WebRTC (PeerJS). The host is the
// referee: only the host knows the answer, and every guess goes through it.

const FRAME_MS = 8000;   // a new frame unlocks every 8 seconds
const LOCK_MS = 1500;    // cooldown after a wrong guess

function hostHandle(from, msg) {
  const S = state;

  if (msg.type === "guess" && S.phase === "round") {
    const p = S.players.find(x => x.id === from);
    const now = Date.now();
    if (!p || now < S.startAt || now < p.lock) return;   // too early, or still cooling down

    if (isAnswer(msg.title, answer)) {
      const frame = Math.min(5, Math.floor((now - S.startAt) / FRAME_MS));
      const points = 1000 - 150 * frame;                       // 1000 on frame 1 ... 250 on frame 6
      const bonus = frame === 0 ? 300 : frame === 1 ? 150 : 0; // reward risky early guesses
      p.score += points + bonus;
      endRound({ winner: p.name, points, bonus, frame: frame + 1 });
    } else {
      p.wrong++;
      p.lock = now + LOCK_MS;
      sendTo(from, { type: "wrong", title: msg.title });  // only now does the guess show as wrong
      broadcast();
    }
  }

  if (msg.type === "skip" && S.phase === "round") {
    if (!S.skips.includes(from)) S.skips.push(from);
    const majority = Math.floor(S.players.length / 2) + 1;
    if (S.skips.length >= majority) endRound(null, { skipped: true }); else broadcast();
  }
}

// What players receive. Note there's no title in here: the answer only goes out
// when the round ends, so it can't be read from the network traffic mid-round.
function publicState() {
  return {
    phase: state.phase, round: state.round, rounds: state.rounds,
    players: state.players.map(({ id, name, score, wrong }) => ({ id, name, score, wrong })),
    frames: state.frames, startAt: state.startAt, reveal: state.reveal,
  };
}
