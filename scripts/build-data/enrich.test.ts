import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { etymologyProse, pickTerms, thesaurusOf } from "./enrich"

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
