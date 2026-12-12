import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { htmlText, parseDefinitions } from "./lookup"

describe("online lookup", () => {
  it("htmlText strips tags and entities", () => {
    assert.equal(
      htmlText('<a href="/wiki/attention">attention</a>, <i>care</i> &amp; interest'),
      "attention, care & interest"
    )
  })

  it("parseDefinitions keeps the asked language and drops empty senses", () => {
    const raw = {
      es: [
        { partOfSpeech: "Noun", definitions: [{ definition: "<a>insomnia</a>" }, { definition: "<span></span>" }] },
        { partOfSpeech: "Verb", definitions: [{ definition: "" }] },
      ],
      pt: [{ partOfSpeech: "Verb", definitions: [{ definition: "first-person singular" }] }],
    }
    assert.deepEqual(parseDefinitions(raw, "es"), [{ pos: "Noun", senses: [{ definition: "insomnia", examples: [] }] }])
    assert.deepEqual(parseDefinitions(raw, "fr"), [])
  })
})
