# Full tell catalog

Sourced from Wikipedia's "Signs of AI writing" (WikiProject AI Cleanup), which catalogues patterns observed across thousands of AI-generated submissions. Wikipedia's own framing matters: these are descriptive observations, not proof. Humans use em dashes too. The value is in recognizing clusters, not single hits.

## Contents

1. Language and tone
2. Structural patterns
3. Vocabulary by model era
4. Formatting and markup
5. Chat residue
6. Fabrication
7. Auditing an existing draft

---

## 1. Language and tone

**Undue emphasis on significance.** LLMs inflate the importance of the subject by tying arbitrary details to broader themes. Watch for: stands as / serves as, is a testament to, is a reminder of, plays a vital / significant / crucial / pivotal / key role, marks a pivotal moment, underscores / highlights its importance, reflects broader, symbolizing its ongoing / enduring / lasting, contributing to the, setting the stage for, marking / shaping the, represents / marks a shift, key turning point, evolving landscape, focal point, indelible mark, deeply rooted.

**Promotional drift.** Descriptions read like tourism copy or a TV commercial. Landscapes are scenic, views are breathtaking, facilities are clean and modern, heritage is rich, communities are vibrant, legacies are enduring. Wikipedia's example: a town "captivates both residents and visitors alike."

**Editorializing.** Adding interpretation or opinion when none was requested. The model cannot resist telling the reader what to conclude.

**Superficial analysis.** Vague interpretive clauses tacked onto plain facts. The fact is real; the analysis is filler.

**Vague attribution.** "Some critics argue," "experts say," "many observers note," "it is widely regarded as." Attribution with no attributable party.

**Polished but hollow.** Grammatically smooth prose that has regressed to the mean: statements so general they would be equally true of any subject in the category. This is the deepest tell and the hardest to fix with word substitution.

## 2. Structural patterns

**Present participle tails.** "...highlighting the region's role." "...showcasing its versatility." "...reflecting continued relevance." "...emphasizing the importance of X." "...contributing to the broader movement." Once you see it you cannot unsee it.

**Negative parallelism.** "It's not just a product launch, it's a statement." "Not only X but also Y." AI sets up a contrast against a misconception nobody held.

**Rule of three.** Traits, adjectives, and clauses arrive in threes by reflex.

**Formulaic sections.** Rigid, predictable headers: Background, Overview, Challenges, Challenges and Future Directions, Future Prospects, Legacy and Impact, Key Takeaways, Conclusion. The tell is the formula, not the topic.

**Summary restatement.** Recapping in the final paragraph what the reader just read. Reads like a five-paragraph essay and assumes the reader can't retain three paragraphs.

**Transition scaffolding.** Moreover, Furthermore, Additionally, In addition, Notably, Importantly, Ultimately, Overall, In summary, In conclusion, It is worth noting.

## 3. Vocabulary by model era

Wikipedia tracks drift across model generations. Useful because a draft's vocabulary can date it.

GPT-4 era (2023 to mid-2024): Additionally, boasts, bolstered, crucial, delve, emphasizing, enduring, garner, intricate, intricacies, interplay, key, landscape, meticulous, meticulously, pivotal, underscore, tapestry, testament, valuable, vibrant.

GPT-4o era (mid-2024 to mid-2025): align with, bolstered, crucial, emphasizing, enhance, enduring, fostering, highlighting, pivotal, showcasing, underscore, vibrant.

GPT-5 era (mid-2025 on): emphasizing, enhance, highlighting, showcasing, plus the whole significance-and-notability vocabulary.

Grok skews toward pseudo-scientific words: causal, empirical, correlate, and still overuses underscore.

Note: a word being overused by AI does not condemn its synonyms. Do not overcorrect into thesaurus prose, which is its own tell.

## 4. Formatting and markup

- Title Case In Section Headings instead of sentence case.
- Boldface applied mechanically to every instance of a key term, "key takeaways" style.
- Bullet lists in "Term: definition of that term" shape.
- Numbered lists where paragraphs belong.
- Emoji in headers or list items.
- Curly quotes and apostrophes.
- Em dashes used for punchy emphasis where a comma would do. Meanwhile en dashes get skipped in number ranges where they belong (1990-2000, 3-2).
- Markdown asterisks and underscores left in contexts that don't render them.
- Reaching for formatting when a sentence would do.

## 5. Chat residue

Text pasted straight out of a chatbot leaves fingerprints: "Of course!", "Great question," "I hope this helps," "Let me know if you'd like me to expand," "As an AI language model," "As of my last knowledge update," unedited placeholders like [insert name here], and formal letter boilerplate ("I hope this message finds you well," "Thank you for your time and consideration").

## 6. Fabrication

The one that actually causes damage. Invented citations, dead links, fake DOIs, ISBNs with invalid checksums, plausible-sounding sources that do not exist, and confidently stated facts with no basis. Wikipedia flags sudden spikes in 404s on external links as a signal. In Aashvi's context this maps directly to her standing rule: never put an experience, project, award, or credential in her writing without explicit confirmation from her.

## 7. Auditing an existing draft

Run in this order. Stop and fix before moving on.

1. Grep for em dashes and curly quotes.
2. Circle every sentence ending in comma plus -ing. Cut the clause.
3. Circle every sentence whose job is to say why something matters. Delete unless the piece collapses without it.
4. Circle every group of three. Break at least half of them.
5. Circle every "not X, but Y." Rewrite as plain assertion.
6. Check headings for Title Case and bolded terms.
7. Read the first sentence and the last paragraph. The first should be unmistakably about this topic and no other. The last should not be a recap.
8. Count concrete nouns and numbers. If the piece is mostly abstractions, the fix is research, not editing.
