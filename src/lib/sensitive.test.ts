import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { isCrude, mainMeaning } from "./sensitive"

describe("sensitive words", () => {
  it("spots crude, sexual and insulting meanings", () => {
    for (const g of ["vagina", "bitch", "whore, prostitute", "sexual intercourse", "shitty"]) assert.ok(isCrude(g), g)
  })

  it("leaves everyday meanings alone", () => {
    for (const g of ["milk", "rabbit", "person of male sex", "dog", "to complain"]) assert.ok(!isCrude(g), g)
  })

  it("mainMeaning takes the first meaning without bracketed notes", () => {
    assert.equal(mainMeaning("rabbit, cony, coney (male or unspecified sex)"), "rabbit")
    assert.equal(mainMeaning("to complain, to whine, to bitch"), "to complain")
  })
})
