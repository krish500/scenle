// "So close" hints. Trimmed from the full game.
//
// A wrong guess gets a note only when it's a real near miss.
// Being almost right is what makes people come back tomorrow.

const people = s => String(s || "").split(/,|&|\band\b|\//i).map(norm).filter(x => x.length > 2);

function hintFor(guess, answer) {
  const a = people(guess.director), b = people(answer.director);
  const sameDirector = a.length && b.length && a.some(x => b.includes(x)); // co-directors count too
  const yearsOff = guess.year && answer.year ? Math.abs(guess.year - answer.year) : 99;

  if (sameDirector && yearsOff === 0) return "Same director & year!";
  if (sameDirector) return "Same director!";
  if (yearsOff === 0) return "Same year!";
  if (yearsOff <= 2) return `So close: ${yearsOff} year${yearsOff > 1 ? "s" : ""} off`;
  return "";   // nothing useful to say, so say nothing
}
