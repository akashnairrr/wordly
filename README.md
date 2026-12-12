# Wordly

A word bank for Spanish, French, German, Russian and Italian: look up a word and see what it means, how it sounds, its synonyms and opposites, its forms and conjugations, real example sentences and where it comes from.

- **Dictionary**: the 5,000 most-spoken words of each language. One search box works both ways: type _casa_ or _house_ and you get _casa_. Filter by part of speech, sort by frequency or A to Z.
- **Online lookup**: a word that isn't in the word bank is looked up live on Wiktionary, and an English word is translated with DeepL (house → casa).
- **Word pages**: meanings, synonyms, opposites, words with a similar meaning, forms, full conjugations, example sentences with every word glossed, related words and phrases, and the word's origin.
- **Today**: five random words a day in the language picked last. _Got it_ marks a word studied and it never comes back; _Skip_ puts it back in the pool, so it may turn up another day. Each device gets its own words.
- **Translate**: English to the language, with every word of the translation explained.
- **Basics**: the alphabet, sounds and rules of each language that English doesn't have.
- **Audio**: native recordings for most words and sentences (Lingua Libre, Wiktionary, Tatoeba); the browser's most natural voice fills the gaps.

Next.js app on Vercel; the only server code is the translator, which calls DeepL. Daily words and settings live in the browser's localStorage (no accounts).

## Run

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # pipeline, search, daily words and lookup logic
pnpm build        # production build
pnpm format       # Prettier
pnpm check        # lint + format check + typecheck + tests (what CI runs)
```

## Contributing

`.github/workflows/ci.yml` runs `pnpm check` on every push to any branch. Files are kebab-case (`word-card.tsx`, hooks `use-*.ts`), component props are an `interface <Component>Props`, and PR titles follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `build:`, `chore:` …) since each PR lands as one squashed commit named after it. `main` is protected: changes land through a pull request with one approval, a green `check`, signed commits, and **squash and merge** only, so history stays linear (one commit per PR, titled after the PR). The repo owner can bypass.

## Project layout

```
scripts/build-data/   offline data pipeline (pnpm data)
  sources.ts          dataset URLs per language, TOP_N word count
  overrides.ts        hand fixes for frequent words the heuristics get wrong
  wiktionary.ts       streams the kaikki.org Wiktionary dump
  normalize.ts        Wiktionary entry → Word (glosses, IPA, gender, forms, conjugation)
  sentences.ts        Tatoeba example sentence matching
  enrich.ts           adds synonyms, opposites, related words and origins to built data (pnpm enrich)
public/data/<lang>/   generated: index.json + words/<id>.json (committed)
src/lib/              types, language registry, search, daily words, online lookup, settings, speech, data loading
src/hooks/            use-index, use-settings, use-daily (React hooks over src/lib)
src/components/       header, word-card, conjugation-table, forms-table, example-list, speak-button, … (MUI)
src/theme.ts          design tokens: paper / ink / indigo palette, shared *Sx style objects
src/mui-theme.ts      MUI theme built from them: Fraunces + Inter
src/app/              home (search + today's words), daily/ (Today)
src/app/[lang]/       dictionary, word, lookup (online), translate, basics, settings (each route's *-view.tsx)
```

## Word data

`pnpm data --lang es` downloads into `data-raw/` (gitignored, about 110 MB per language) and regenerates `public/data/es/` with the top `TOP_N` (5,000) words:

1. **Frequency**: [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (OpenSubtitles), so the ranking reflects spoken language.
2. **Dictionary**: [kaikki.org](https://kaikki.org/) Wiktionary extract: meanings, IPA, gender, forms, full conjugation tables. Each frequent spelling is mapped to its lemma (_tengo_ → _tener_). When several entries share a spelling, the one with the most real meanings wins (_de_ = preposition, not the letter).
3. **Sentences**: [Tatoeba](https://tatoeba.org/) pairs via [manythings.org](https://www.manythings.org/anki/), chosen to sound like everyday conversation: three to six words, built from the most common spoken words, translated close to word for word (checked against the word meanings), no spelled-out subject pronouns speakers would drop (_Tengo hambre_, not _Yo tengo hambre_), few film-drama exclamations, no names or numbers, a mix of questions and statements, native recording preferred. Spread across the word's most-spoken forms; matches through a spelling another word owns (_comer_ ← _como_) come last. Every other word in each sentence gets a short meaning (and its dictionary form if inflected), and common phrases (_por favor_, _de acuerdo_) are glossed as one unit, from a third Wiktionary pass; `SHORT_GLOSSES` in `overrides.ts` covers the commonest little words.
4. **Recordings**: [Lingua Libre](https://lingualibre.org/) native-speaker words (listed once from Wikimedia Commons and cached in `data-raw/<lang>/lingualibre.json`), Wiktionary audio, and Tatoeba's sentence recordings. Audio is linked, not copied, so `public/data` stays small.

Then `pnpm enrich --lang es` streams the same Wiktionary dump again and adds a thesaurus to every word file (synonyms, opposites, related and derived words, the word's origin) without touching anything else. It takes a few seconds per language.

Spot-check the words after a run; fix misresolved ones in `scripts/build-data/overrides.ts` (`son: { lemma: "ser" }`), give a word the right meaning (`derrota: { pos: "noun", glosses: ["defeat"] }`), or leave out names and English (`am: { skip: true }`). Gerunds always count as their verb (_nadando_ → _nadar_). Further down the list Wiktionary more often files a verb form under an unrelated noun (_pagué_ "cinchweed"), so those ranks need the closest look.

## Adding a language

Spanish (`es`), French (`fr`, France), German (`de`), Russian (`ru`), Italian (`it`) and Portuguese (`pt`, European) are built. Portuguese has `hidden: true` until there's a good Portugal text-to-speech voice in common browsers: it keeps its data but gets no pages and isn't in the pickers. For another language:

1. Add sources in `scripts/build-data/sources.ts` (FrequencyWords, kaikki, manythings and Lingua Libre all cover many languages).
2. Add a registry entry in `src/lib/languages.ts`: TTS locales, articles (with neuter if the language has it; leave them out for languages without, and the gender quiz asks for the gender by name), person labels, tenses to show, pronouns speakers drop, `capitalisedNouns` for languages like German, and `pastLabels` for a past tense that goes by gender (Russian).
3. Add the country's flag to `src/components/flag.tsx`.
4. `pnpm data --lang <code>`, then spot-check and add overrides and short glosses in `overrides.ts`.

Conjugation parsing in `normalize.ts` relies on Wiktionary's mood/tense/person tags, which are shared across languages. Variant filters cover Spanish (vos, -se subjunctive) and German (subordinate-clause order, Konjunktiv I, pluperfect, Futur II); compound tenses such as the German Perfekt are kept as two-word forms. German words are matched case-insensitively, so nouns (Haus) are found from the lowercase frequency list.

Russian needs a few extras, all generic: stress marks (до́ма) and optional parts ((по)новее) are stripped from forms; the noun plural comes from "nominative plural" and adjective gender forms from the nominative row of the declension table; the past tense is stored by gender (`past`: делал, делала, делало, делали) instead of person; verbs record their aspect and partner (делать ↔ сделать); and word IDs transliterate Cyrillic (дом → `dom`, with `_` for the soft sign).

Italian adds three options: `articleBefore` writes the article the way it's spelled before the noun (l'albero, lo zio); `formsMarkStress` strips the stress marks Wiktionary puts on forms (fàccio → faccio, keeping real final accents like farò and written ones like è, più); and `compoundPerfect` builds the spoken past (ho fatto, siamo andati) from the auxiliary and participle, which the tables leave out. Wiktionary meanings that only describe a form ("compound of di' … and mi", "first-person plural present indicative of …") don't count as words. Where two words would share an ID (Portuguese avó / avô), the acute-accented one keeps it and the other spells its mark out (`avo_c`).

Portuguese is European: the word list comes from Portuguese subtitles, and `region` leaves out the Wiktionary meanings, forms and pronunciations tagged only for Brazil, so you get _autocarro_ and Lisbon IPA rather than _ônibus_ and Rio IPA.

French is France's French: `region` drops Quebec, Belgian and Swiss senses, `articleBefore` writes l'homme, and `pronounBefore` says j'aime rather than je aime.

## Deploy (Vercel)

Vercel builds and deploys every push. The translator needs a DeepL API key (the free plan is enough): put `DEEPL_AUTH_KEY=<key>` in `.env.local` for `pnpm dev`, and add the same variable under the Vercel project's **Settings → Environment Variables** (Production and Preview). Without it the Translate page shows "not set up" and everything else works.

## Licensing

Generated data derives from CC BY-SA sources (Wiktionary, FrequencyWords) and CC BY (Tatoeba); credits are on the in-app `/about` page.
