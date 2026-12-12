import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { emptyDaily, isStale, markDaily, parseDaily, pickDaily } from "./daily"

describe("daily words", () => {
  const ids = ["casa", "perro", "gato", "mesa", "silla", "agua"]
  const day1 = new Date(2026, 11, 12, 9)
  const day2 = new Date(2026, 11, 13, 9)

  it("picks 5 different words from the one language, once per day", () => {
    const s = pickDaily(emptyDaily(), "es", ids, day1)
    const set = s.sets.es!
    assert.equal(set.ids.length, 5)
    assert.equal(new Set(set.ids).size, 5)
    assert.ok(set.ids.every((id) => ids.includes(id)))
    assert.equal(isStale(s, "es", new Date(2026, 11, 12, 23)), false)
    assert.equal(isStale(s, "es", day2), true)
    assert.equal(isStale(s, "fr", day1), true, "each language has its own set")
  })

  it("never picks a studied word again, but skipped words can come back", () => {
    let s = pickDaily(emptyDaily(), "es", ids, day1)
    const [got, skipped] = s.sets.es!.ids
    s = markDaily(s, "es", got!, "got", day1)
    s = markDaily(s, "es", skipped!, "skipped", day1)
    for (let i = 0; i < 20; i++) {
      const next = pickDaily(s, "es", ids, day2).sets.es!
      assert.ok(!next.ids.includes(got!))
      assert.ok(next.ids.includes(skipped!), "5 of the 5 words left are picked")
      assert.deepEqual(next.marks, {})
    }
  })

  it("studied words are per language", () => {
    let s = pickDaily(emptyDaily(), "es", ["casa"], day1)
    s = markDaily(s, "es", "casa", "got", day1)
    assert.deepEqual(pickDaily(s, "it", ["casa"], day1).sets.it!.ids, ["casa"])
  })

  it("clearing a Got it puts the word back in the pool", () => {
    let s = pickDaily(emptyDaily(), "es", ids, day1)
    const id = s.sets.es!.ids[0]!
    s = markDaily(s, "es", id, "got", day1)
    s = markDaily(s, "es", id, null, day1)
    assert.deepEqual(s.studied, {})
    assert.deepEqual(s.sets.es!.marks, {})
  })

  it("keeps studied words from the first saved version", () => {
    const old = { version: 1, day: "2026-12-12", picks: [], marks: {}, studied: { "es:casa": "x" } }
    assert.deepEqual(parseDaily(old), { version: 2, sets: {}, studied: { "es:casa": "x" } })
    assert.deepEqual(parseDaily(null), emptyDaily())
  })
})
