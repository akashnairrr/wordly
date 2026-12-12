import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { emptyDaily, isStale, markDaily, pickDaily, pickKey } from "./daily"

// Deterministic "random": cycles through the given values.
const seq = (...xs: number[]) => {
  let i = 0
  return () => xs[i++ % xs.length]!
}

describe("daily words", () => {
  const pools = { es: ["casa", "perro", "gato"], fr: ["chat", "chien"] }
  const day1 = new Date(2026, 11, 12, 9)
  const day2 = new Date(2026, 11, 13, 9)

  it("picks 5 different words across languages, once per day", () => {
    const s = pickDaily(emptyDaily(), pools, day1, Math.random)
    assert.equal(s.picks.length, 5)
    assert.equal(new Set(s.picks.map(pickKey)).size, 5)
    assert.equal(isStale(s, new Date(2026, 11, 12, 23)), false)
    assert.equal(isStale(s, day2), true)
  })

  it("never picks a studied word again, but skipped words can come back", () => {
    let s = pickDaily(emptyDaily(), pools, day1, seq(0.1, 0.5, 0.9))
    const [first, second] = s.picks
    s = markDaily(s, first!, "got", day1)
    s = markDaily(s, second!, "skipped", day1)
    for (let i = 0; i < 20; i++) {
      const next = pickDaily(s, pools, day2, Math.random)
      assert.ok(!next.picks.some((p) => pickKey(p) === pickKey(first!)))
      assert.equal(next.picks.length, 4, "only 4 unstudied words are left")
      assert.ok(next.picks.some((p) => pickKey(p) === pickKey(second!)))
      assert.deepEqual(next.marks, {})
    }
  })

  it("clearing a Got it puts the word back in the pool", () => {
    let s = pickDaily(emptyDaily(), pools, day1)
    s = markDaily(s, s.picks[0]!, "got", day1)
    s = markDaily(s, s.picks[0]!, null, day1)
    assert.deepEqual(s.studied, {})
    assert.deepEqual(s.marks, {})
  })

  it("stops when every word is studied", () => {
    const studied = Object.fromEntries(
      Object.entries(pools).flatMap(([lang, ids]) => ids.map((id) => [`${lang}:${id}`, "x"]))
    )
    assert.deepEqual(pickDaily({ ...emptyDaily(), studied }, pools, day1).picks, [])
  })
})
