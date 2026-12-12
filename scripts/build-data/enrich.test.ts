import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { etymologyProse, isSensitive, pickTerms, thesaurusOf } from "./enrich"

describe("enrich", () => {
  it("pickTerms puts known words first, drops the headword, long phrases and duplicates", () => {
    const terms = [{ word: "jato" }, { word: "casa" }, { word: "hogar" }, { word: "jato" }, { word: "a b c d" }]
    assert.deepEqual(pickTerms(terms, "casa", new Set(["hogar"]), 5), ["hogar", "jato"])
  })

  it("pickTerms strips Russian stress marks", () => {
    assert.deepEqual(pickTerms([{ word: "зда́ние" }], "дом", new Set(), 5), ["здание"])
  })

  it("etymologyProse keeps the sentence after Wiktionary's tree", () => {
    const text = "Etymology tree\nLatin casa\nSpanish casa\nInherited from Old Spanish casa, from Latin casa."
    assert.equal(etymologyProse(text), "Inherited from Old Spanish casa, from Latin casa.")
    assert.equal(etymologyProse(undefined), undefined)
  })

  it("thesaurusOf merges entry and sense lists and leaves out empty ones", () => {
    const t = thesaurusOf(
      [
        {
          word: "bueno",
          pos: "adj",
          antonyms: [{ word: "malo" }],
          senses: [{ glosses: ["good"], synonyms: [{ word: "bien" }] }],
        },
      ],
      "bueno",
      new Set()
    )
    assert.deepEqual(t, { synonyms: ["bien"], antonyms: ["malo"] })
  })
})

describe("isSensitive", () => {
  const entry = (tags: string[], gloss: string) => ({ word: "x", pos: "noun", senses: [{ glosses: [gloss], tags }] })

  it("flags a word whose main meaning Wiktionary labels vulgar or offensive", () => {
    assert.equal(isSensitive([entry(["vulgar"], "whore")], ["whore"]), true)
  })

  it("keeps everyday words that only have a vulgar sense further down", () => {
    const leche = {
      word: "leche",
      pos: "noun",
      senses: [{ glosses: ["milk"] }, { glosses: ["cum"], tags: ["vulgar"] }],
    }
    assert.equal(isSensitive([leche], ["milk", "cum, semen"]), false)
  })

  it("flags crude main meanings Wiktionary doesn't label", () => {
    assert.equal(isSensitive([entry([], "vagina")], ["vagina"]), true)
  })
})
