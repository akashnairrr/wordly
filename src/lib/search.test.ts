import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { searchIndex, similarMeaning } from "./search"

const index = [
  { id: "casa", lemma: "casa", gloss: "house", rank: 100, pos: "noun" as const },
  { id: "hogar", lemma: "hogar", gloss: "home, house", rank: 900, pos: "noun" as const },
  { id: "casar", lemma: "casar", gloss: "to marry", rank: 800, pos: "verb" as const },
  { id: "doméstico", lemma: "doméstico", gloss: "household, domestic", rank: 1200, pos: "adj" as const },
  { id: "tener", lemma: "tener", gloss: "to have", rank: 10, pos: "verb" as const },
  { id: "house", lemma: "house", gloss: "house music", rank: 2550, pos: "noun" as const },
]

describe("search", () => {
  it("finds a word by its own spelling, exact match first", () => {
    assert.deepEqual(
      searchIndex(index, "casa").map((w) => w.id),
      ["casa", "casar"]
    )
  })

  it("finds words by English meaning, whole meanings before partial ones", () => {
    assert.deepEqual(
      searchIndex(index, "House").map((w) => w.id),
      ["casa", "hogar", "house", "doméstico"],
      "a common word meaning house beats the rarer loanword spelled house"
    )
    assert.deepEqual(
      searchIndex(index, "have").map((w) => w.id),
      ["tener"]
    )
  })

  it("ignores accents", () => {
    assert.deepEqual(
      searchIndex(index, "domestico").map((w) => w.id),
      ["doméstico"]
    )
  })

  it("similarMeaning lists other words with a shared meaning and part of speech", () => {
    assert.deepEqual(
      similarMeaning(index, index[0]!).map((w) => w.id),
      ["hogar"]
    )
  })
})
