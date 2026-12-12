// Crude, sexual or insulting meanings, in English. Used to keep such words out of the daily words (with Wiktionary's
// own labels, in scripts/build-data/enrich.ts) and to leave crude extra meanings off the daily card.
const CRUDE_WORDS = [
  "vagina",
  "vulva",
  "clitoris",
  "penis",
  "testicles?",
  "scrotum",
  "genitals?",
  "genitalia",
  "anus",
  "butthole",
  "fuck\\w*",
  "shit\\w*",
  "cunt",
  "cock",
  "dick",
  "pussy",
  "whore",
  "slut",
  "bitch\\w*",
  "bastard",
  "asshole",
  "arsehole",
  "prostitute",
  "hooker",
  "faggot",
  "fag",
  "dyke",
  "nigger",
  "retard\\w*",
  "cum",
  "semen",
  "sperm",
  "masturbat\\w*",
  "orgasm",
  "blowjob",
  "fellatio",
  "porn\\w*",
  "erection",
  "horny",
  "condom",
  "rape",
  "rapist",
  "bullshit",
  "crap",
  "piss\\w*",
  "tits?",
  "boobs?",
]
export const SENSITIVE_GLOSS = new RegExp(`\\b(${CRUDE_WORDS.join("|")})\\b`, "i")

// "sex" alone or first ("sex", "sexual intercourse"), not "person of male sex".
const SEX = /^(sex|sexual|sexy)\b/i

export const isCrude = (gloss: string) => SENSITIVE_GLOSS.test(gloss) || SEX.test(gloss.trim())

/** The first meaning of a gloss list, without notes in brackets: "rabbit, cony (male or unspecified sex)" → rabbit. */
export const mainMeaning = (gloss: string) =>
  gloss
    .replace(/\([^)]*\)/g, "")
    .split(/[,;]/)[0]!
    .trim()
