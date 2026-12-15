// The start-screen credit. It is stored encoded so that a search for the name
// does not land on it, and checked at power-up so that an edit is noticed. This
// deters casual changes; it cannot stop someone who reads this file.
const S = [103, 95, 7, 100, 7, 10, 120, 77, 67, 68, 74, 85, 71, 18, 120, 81, 67, 95, 89]
const SEAL = 0x545c5ef7

export const CREDIT = String.fromCharCode(...S.map((c, i) => c ^ (37 + i)))

export function seal(text) {
  let h = 0x811c9dc5
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193)
  return h >>> 0
}

export function assertCredit() {
  if (seal(CREDIT) !== SEAL) throw new Error('integrity check failed')
}
