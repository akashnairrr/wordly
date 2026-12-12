import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { getLanguage } from "../../src/lib/languages"
import { allForms } from "../../src/lib/words"
import { bestEntry, resolveIdClashes, toWord, wordId } from "./normalize"
import type { RawEntry } from "./wiktionary"

// Trimmed from real kaikki.org entries.
const conj = (form: string, ...tags: string[]) => ({ form, tags, source: "conjugation" })
const tener: RawEntry = {
  word: "tener",
  pos: "verb",
  sounds: [{ ipa: "/teˈneɾ/" }, { ipa: "[t̪eˈneɾ]" }],
  senses: [{ glosses: ["to have; to possess"] }, { glosses: ["to hold; to grasp"] }],
  forms: [
    { form: "tengo", tags: ["first-person", "present", "singular"] },
    conj("irregular", "table-tags"),
    conj("teniendo", "gerund"),
    conj("tenido", "masculine", "participle", "past", "singular"),
    conj("tengo", "first-person", "indicative", "present", "singular"),
    conj("tienes", "indicative", "informal", "present", "second-person", "singular"),
    conj("tenés", "indicative", "informal", "present", "second-person", "singular", "vos-form"),
    conj("tenéis", "indicative", "plural", "present", "second-person"),
    conj("tuvo", "indicative", "preterite", "singular", "third-person"),
    conj("tuviera", "first-person", "imperfect", "singular", "subjunctive"),
    conj("tuviese", "first-person", "imperfect", "imperfect-se", "singular", "subjunctive"),
    conj("tuviere", "first-person", "future", "singular", "subjunctive"),
    conj("ten", "imperative", "informal", "second-person", "singular"),
    conj("tenga", "formal", "imperative", "second-person-semantically", "singular", "third-person"),
    conj("tenga", "imperative", "singular", "third-person"),
    conj("tengas", "imperative", "negative", "second-person", "singular"),
    conj("tenerlo", "accusative", "combined-form", "infinitive", "object-singular", "object-third-person"),
  ],
}
const casa: RawEntry = {
  word: "casa",
  pos: "noun",
  head_templates: [{ expansion: "casa f (plural casas)" }],
  sounds: [{ ipa: "/ˈkasa/" }],
  senses: [{ glosses: ["house"], tags: ["feminine"] }],
  forms: [{ form: "casas", tags: ["plural"] }],
}
const bueno: RawEntry = {
  word: "bueno",
  pos: "adj",
  senses: [
    { glosses: ["good (of good quality)"] },
    { glosses: ["good (morally)"] },
    { glosses: ["obsolete sense"], tags: ["obsolete"] },
  ],
  forms: [
    { form: "before a noun buen", tags: ["masculine", "singular"] },
    { form: "buena", tags: ["feminine"] },
    { form: "buenos", tags: ["masculine", "plural"] },
    { form: "buenas", tags: ["feminine", "plural"] },
    { form: "güeno", tags: ["alternative", "pronunciation-spelling"] },
  ],
}
describe("normalize", () => {
  it("verb: conjugation grid keeps standard forms and drops vos/-se/clitic/formal variants", () => {
    const w = toWord(tener, 1)!
    assert.equal(w.pos, "verb")
    assert.equal(w.ipa, "/teˈneɾ/")
    assert.deepEqual(w.glosses, ["to have; to possess", "to hold; to grasp"])
    assert.deepEqual(w.conjugation?.indicative?.present, { "1s": "tengo", "2s": "tienes", "2p": "tenéis" })
    assert.equal(w.conjugation?.indicative?.preterite?.["3s"], "tuvo")
    assert.deepEqual(w.conjugation?.subjunctive?.imperfect, { "1s": "tuviera" })
    assert.equal(w.conjugation?.subjunctive?.future, undefined)
    assert.deepEqual(w.conjugation?.imperative?.affirmative, { "2s": "ten", "3s": "tenga" })
    assert.deepEqual(w.conjugation?.imperative?.negative, { "2s": "tengas" })
    assert.deepEqual(w.nonFinite, { gerund: "teniendo", participle: "tenido" })
    assert.ok(!allForms(w).includes("tenés"))
    assert.ok(!allForms(w).includes("irregular"))
  })

  it("noun: gender from headword, plural from forms", () => {
    const w = toWord(casa, 2)!
    assert.equal(w.gender, "f")
    assert.deepEqual(w.forms, { plural: "casas" })
  })

  it("adjective: gendered forms, skips phrases and alternative spellings", () => {
    const w = toWord(bueno, 3)!
    assert.deepEqual(w.forms, { feminine: "buena", masculinePlural: "buenos", femininePlural: "buenas" })
    assert.equal(w.glosses.length, 2)
  })

  it("wordId is ASCII and keeps accented words distinct", () => {
    assert.equal(wordId("está"), "esta_")
    assert.equal(wordId("esta"), "esta")
    assert.equal(wordId("año"), "an_o")
    assert.equal(wordId("con"), "con-", "Windows reserves con.json")
    assert.equal(wordId("cono"), "cono")
  })

  it("bestEntry: most real meanings wins; letter names don't count; verbs win ties", () => {
    const e = (pos: string, ...glosses: string[]): RawEntry => ({
      word: "x",
      pos,
      senses: glosses.map((g) => ({ glosses: [g] })),
    })
    const letter = e("noun", "The name of the Latin-script letter D/d.")
    const prep = e("prep", "of", "from")
    assert.equal(bestEntry([letter, prep]), prep)
    const verb = e("verb", "to be", "to exist")
    const noun = e("noun", "a being", "essence")
    assert.equal(bestEntry([noun, verb]), verb)
    assert.equal(bestEntry([letter]), undefined)
  })
})

describe("normalize: German", () => {
  const conj = (form: string, ...tags: string[]) => ({ form, tags, source: "conjugation" })
  const sense = { glosses: ["to make, to produce"] }

  it("noun: neuter gender, plural and genitive; diminutives left out", () => {
    const w = toWord(
      {
        word: "Haus",
        pos: "noun",
        head_templates: [{ expansion: "Haus n (strong, genitive Hauses, plural Häuser)" }],
        senses: [{ glosses: ["house, building"] }],
        forms: [
          { form: "Hauses", tags: ["genitive"] },
          { form: "Häuser", tags: ["plural"] },
          { form: "Häuschen", tags: ["diminutive", "neuter"] },
        ],
      },
      1
    )!
    assert.equal(w.gender, "n")
    assert.deepEqual(w.forms, { plural: "Häuser", genitive: "Hauses" })
    assert.equal(w.id, "haus")
  })

  it("verb: present, Präteritum, Perfekt, Futur, Konjunktiv II and würde; separable forms kept whole", () => {
    const w = toWord(
      {
        word: "anrufen",
        pos: "verb",
        senses: [sense],
        forms: [
          conj("rufe an", "first-person", "indicative", "present", "singular"),
          conj("anrufe", "first-person", "indicative", "present", "singular", "subordinate-clause"),
          conj("rief an", "first-person", "indicative", "preterite", "singular"),
          conj("habe angerufen", "first-person", "indicative", "multiword-construction", "perfect", "singular"),
          conj("hatte angerufen", "first-person", "indicative", "multiword-construction", "pluperfect", "singular"),
          conj(
            "werde anrufen",
            "first-person",
            "future",
            "future-i",
            "indicative",
            "multiword-construction",
            "singular"
          ),
          conj(
            "würde anrufen",
            "first-person",
            "future",
            "future-i",
            "multiword-construction",
            "singular",
            "subjunctive",
            "subjunctive-ii"
          ),
          conj("riefe an", "first-person", "singular", "subjunctive", "subjunctive-ii"),
          conj("rufe an", "first-person", "singular", "subjunctive", "subjunctive-i"),
          conj("ruf an", "imperative", "second-person", "singular"),
          conj("angerufen", "participle", "past"),
        ],
      },
      1
    )!
    assert.deepEqual(w.conjugation, {
      indicative: {
        present: { "1s": "rufe an" },
        preterite: { "1s": "rief an" },
        perfect: { "1s": "habe angerufen" },
        future: { "1s": "werde anrufen" },
      },
      subjunctive: { conditional: { "1s": "würde anrufen" }, imperfect: { "1s": "riefe an" } },
      imperative: { affirmative: { "2s": "ruf an" } },
    })
    assert.equal(w.nonFinite?.participle, "angerufen")
  })

  it("adjective: comparative and superlative, not the declension table", () => {
    const w = toWord(
      {
        word: "gut",
        pos: "adj",
        senses: [{ glosses: ["good"] }],
        forms: [
          { form: "guter", tags: ["masculine", "nominative", "singular", "strong"] },
          { form: "besser", tags: ["comparative"] },
          { form: "am besten", tags: ["superlative"] },
          {
            form: "gute",
            tags: ["feminine", "nominative", "singular", "strong", "without-article"],
            source: "declension",
          },
        ],
      },
      1
    )!
    assert.deepEqual(w.forms, { comparative: "besser", superlative: "am besten" })
  })

  it("wordId spells ß as ss", () => {
    assert.equal(wordId("groß"), "gross")
  })
})

describe("normalize: Russian", () => {
  const conj = (form: string, ...tags: string[]) => ({ form, tags, source: "conjugation" })

  it("noun: gender after the transliteration, stress marks stripped, nominative plural and genitive", () => {
    const w = toWord(
      {
        word: "дом",
        pos: "noun",
        head_templates: [{ expansion: "дом • (dom) m inan (genitive до́ма, nominative plural дома́)" }],
        senses: [{ glosses: ["house"] }],
        forms: [
          { form: "dom", tags: ["romanization"] },
          { form: "до́ма", tags: ["genitive"] },
          { form: "дома́", tags: ["nominative", "plural"] },
          { form: "до́мы^*", tags: ["nominative", "plural"] },
          { form: "до́мик", tags: ["diminutive"] },
        ],
      },
      1
    )!
    assert.equal(w.gender, "m")
    assert.deepEqual(w.forms, { genitive: "дома", plural: "дома" })
    assert.equal(w.id, "dom")
  })

  it("noun: gender read past a stressed heading; the headword isn't listed as its own form", () => {
    const w = toWord(
      {
        word: "книга",
        pos: "noun",
        head_templates: [{ expansion: "кни́га • (kníga) f inan (genitive кни́ги, nominative plural кни́ги)" }],
        senses: [{ glosses: ["book"] }],
        forms: [
          { form: "кни́га", tags: ["canonical", "feminine"] },
          { form: "кни́ги", tags: ["genitive"] },
          { form: "кни́ги", tags: ["nominative", "plural"] },
        ],
      },
      1
    )!
    assert.equal(w.gender, "f")
    assert.deepEqual(w.forms, { genitive: "книги", plural: "книги" })
  })

  it("verb: present, compound future, imperative and the past by gender; aspect partner", () => {
    const w = toWord(
      {
        word: "делать",
        pos: "verb",
        senses: [{ glosses: ["to make, to do"] }],
        forms: [
          { form: "де́лать", tags: ["canonical", "imperfective"] },
          { form: "сде́лать", tags: ["perfective"] },
          conj("де́лаю", "first-person", "present", "singular"),
          conj("бу́ду де́лать", "first-person", "future", "singular"),
          conj("де́лай", "imperative", "second-person", "singular"),
          conj("де́лал", "masculine", "past", "singular"),
          conj("де́лала", "feminine", "past", "singular"),
          conj("де́лало", "neuter", "past", "singular"),
          conj("де́лали", "masculine", "past", "plural"),
          conj("де́лавший", "active", "participle", "past"),
        ],
      },
      1
    )!
    assert.deepEqual(w.conjugation, {
      indicative: { present: { "1s": "делаю" }, future: { "1s": "буду делать" } },
      imperative: { affirmative: { "2s": "делай" } },
    })
    assert.deepEqual(w.past, { m: "делал", f: "делала", n: "делало", p: "делали" })
    assert.equal(w.aspect, "imperfective")
    assert.equal(w.aspectPartner, "сделать")
  })

  it("adjective: nominative gender forms from the declension table, comparative without its optional prefix", () => {
    const w = toWord(
      {
        word: "новый",
        pos: "adj",
        senses: [{ glosses: ["new"] }],
        forms: [
          { form: "(по)но́вее", tags: ["comparative"] },
          { form: "(наи)нове́йший", tags: ["superlative"] },
          { form: "но́вый", tags: ["masculine", "nominative"], source: "declension" },
          { form: "но́вое", tags: ["neuter", "nominative"], source: "declension" },
          { form: "но́вая", tags: ["feminine", "nominative"], source: "declension" },
          { form: "но́вые", tags: ["nominative", "plural"], source: "declension" },
          { form: "но́вой", tags: ["feminine", "genitive"], source: "declension" },
        ],
      },
      1
    )!
    assert.deepEqual(w.forms, { comparative: "новее", neuter: "новое", feminine: "новая", plural: "новые" })
  })

  it("wordId transliterates Cyrillic and keeps soft-sign words distinct", () => {
    assert.equal(wordId("хорошо"), "khorosho")
    assert.notEqual(wordId("брат"), wordId("брать"))
    assert.equal(wordId("ещё"), "eshchyo")
  })
})

describe("normalize: Italian", () => {
  const conj = (form: string, ...tags: string[]) => ({ form, tags, source: "conjugation" })
  const perfect = {
    auxiliaries: {
      avere: { "1s": "ho", "2s": "hai", "3s": "ha", "1p": "abbiamo", "2p": "avete", "3p": "hanno" },
      essere: { "1s": "sono", "2s": "sei", "3s": "è", "1p": "siamo", "2p": "siete", "3p": "sono" },
    },
    agreeing: "essere",
    plural: (p: string) => p.replace(/o$/, "i"),
  }

  it("strips dictionary stress marks but keeps real final accents; passato remoto; built passato prossimo", () => {
    const w = toWord(
      {
        word: "fare",
        pos: "verb",
        senses: [{ glosses: ["to do, to make"] }],
        forms: [
          { form: "avére", tags: ["auxiliary"], source: "conjugation" },
          conj("fàtto", "participle", "past"),
          conj("fàccio", "first-person", "indicative", "present", "singular"),
          conj("fà", "indicative", "present", "singular", "third-person"),
          conj("fàcciamo", "first-person", "indicative", "plural", "present"),
          conj("féci", "first-person", "historic", "indicative", "past", "singular"),
          conj("farò", "first-person", "future", "indicative", "singular"),
          conj("féi", "archaic", "first-person", "historic", "indicative", "past", "poetic", "singular"),
        ],
      },
      1,
      undefined,
      { stressMarks: true, perfect }
    )!
    assert.deepEqual(w.conjugation?.indicative, {
      present: { "1s": "faccio", "3s": "fa", "1p": "facciamo" },
      preterite: { "1s": "feci" },
      future: { "1s": "farò" },
      perfect: { "1s": "ho fatto", "3s": "ha fatto", "1p": "abbiamo fatto" },
    })
  })

  it("clitic compounds and bare verb forms aren't words of their own; pronouns described by person still are", () => {
    const e = (word: string, pos: string, gloss: string): RawEntry => ({ word, pos, senses: [{ glosses: [gloss] }] })
    assert.equal(
      toWord(e("dimmi", "verb", "compound of di', the second-person singular imperative of dire, and mi"), 1),
      undefined
    )
    assert.equal(
      toWord(e("possiamo", "verb", "first-person plural present indicative/present subjunctive of potere"), 1),
      undefined
    )
    assert.ok(toWord(e("yo", "pron", "first-person singular pronoun; I"), 1))
  })

  it("verbs with essere agree in the plural", () => {
    const w = toWord(
      {
        word: "andare",
        pos: "verb",
        senses: [{ glosses: ["to go"] }],
        forms: [
          { form: "essere", tags: ["auxiliary"], source: "conjugation" },
          conj("andàto", "participle", "past"),
          conj("vàdo", "first-person", "indicative", "present", "singular"),
          conj("andiàmo", "first-person", "indicative", "plural", "present"),
        ],
      },
      1,
      undefined,
      { stressMarks: true, perfect }
    )!
    assert.deepEqual(w.conjugation?.indicative?.perfect, { "1s": "sono andato", "1p": "siamo andati" })
  })
})

describe("resolveIdClashes", () => {
  it("only clashing words change, and the acute-accented one keeps the plain ID", () => {
    const w = (lemma: string) => ({ id: wordId(lemma), lemma })
    const ids = resolveIdClashes([w("avô"), w("avó"), w("lá"), w("lã"), w("à"), w("á"), w("año")]).map((x) => x.id)
    assert.deepEqual(ids, ["avo_c", "avo_", "la_", "la_t", "a_g", "a_", "an_o"])
    assert.equal(new Set(ids).size, ids.length)
  })
})

describe("normalize: French", () => {
  const conj = (form: string, ...tags: string[]) => ({ form, tags, source: "conjugation" })
  const perfect = getLanguage("fr").compoundPerfect!

  it("reads the auxiliary from the described passé composé; être verbs agree in the plural", () => {
    const aller = toWord(
      {
        word: "aller",
        pos: "verb",
        senses: [{ glosses: ["to go"] }],
        forms: [
          conj("allé", "participle", "past"),
          conj("vais", "first-person", "indicative", "present", "singular"),
          conj("allons", "first-person", "indicative", "plural", "present"),
          conj(
            "present indicative of être + past participle",
            "indicative",
            "multiword-construction",
            "perfect",
            "present"
          ),
        ],
      },
      1,
      undefined,
      { perfect }
    )!
    assert.deepEqual(aller.conjugation?.indicative?.perfect, { "1s": "suis allé", "1p": "sommes allés" })
  })

  it("elided forms and inversions aren't words of their own", () => {
    const e = (word: string, pos: string, gloss: string): RawEntry => ({ word, pos, senses: [{ glosses: [gloss] }] })
    assert.equal(toWord(e("n'", "particle", "prevocalic form of ne"), 1), undefined)
    assert.equal(toWord(e("s'", "pron", "Elision of se before a word beginning with a vowel"), 1), undefined)
    assert.equal(toWord(e("puis-je", "verb", "an interrogative form of je peux"), 1), undefined)
  })
})
