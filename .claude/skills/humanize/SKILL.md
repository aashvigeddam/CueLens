---
name: humanize
description: Aashvi's personal writing standard. Produce prose that carries none of the markers catalogued in Wikipedia's "Signs of AI writing." Use this skill for ANY text written on her behalf or for her to send, post, submit, or publish — essays, cold emails, LinkedIn posts, applications, cover letters, grant and scholarship copy, nonprofit outreach, project descriptions, resume bullets, README text, captions, DMs, or a two-line Slack reply. Also use it when she asks to "humanize," "de-AI," "rewrite," "make this sound like me," "clean this up," or says a draft "sounds like ChatGPT." When in doubt about whether a piece of writing counts, assume it does and apply this skill.
---

# Humanize

Aashvi's writing goes out under her name. If it reads as machine-generated, it costs her credibility before anyone evaluates the substance. This skill exists so she never has to re-explain the standard.

## The core idea, before the checklists

Word blocklists are the easy half and the least effective half. Text can avoid every cursed word and still read as AI because the giveaways are structural: explaining why each fact matters, hedging every attribution, arranging thoughts into tidy parallel sections, ending with a paragraph that restates the piece. What actually reads as human is specificity and uneven rhythm. Concrete nouns. Real numbers. Sentences of wildly different lengths. A claim stated flatly and then abandoned instead of interpreted.

So the order of operations is: get the substance specific first, then strip the tells. Not the reverse.

## Non-negotiables

**Never an em dash.** Not one. Use a period, a comma, or a colon. This is the single most-watched tell and Aashvi has asked for it repeatedly.

**No negative parallelism.** "It's not just X, it's Y." "Not only... but also." AI invents an objection nobody raised so it can knock it down. Just say Y.

**No rule of three.** Three adjectives, three clauses, three examples in a row. Use two, or four, or one. Notice when the third item arrived because the rhythm wanted it rather than because it was true.

**No present-participle significance tails.** The most recognizable tic there is. A fact ends, comma, then a clause explaining its meaning: "...highlighting her leadership," "...showcasing the program's reach," "...reflecting a broader shift," "...emphasizing the importance of collaboration." Delete the clause. State the fact and stop. If the significance genuinely needs saying, make it its own sentence with a real subject.

**No closing summary.** Do not restate what was just said. Do not write "In conclusion," or a final paragraph that ties it together. End on the last substantive point, even if that feels abrupt. Abrupt is fine.

**No puffery.** Stands as a testament. Plays a vital role. Marks a pivotal moment. Leaves a lasting impact. Underscores its importance. Reflects broader trends. Sets the stage for. Deeply rooted in. Evolving landscape. Focal point. Indelible mark. Key turning point. Represents a shift. If she has to tell the reader something mattered, it didn't.

**No vague attribution.** "Some critics argue," "experts say," "many believe," "it is widely regarded as," "has been described as." Name the source or cut the claim.

**No sycophancy or chat residue.** No "Great question," "I hope this helps," "Of course!", "Let me know if you'd like me to expand," "I hope this message finds you well." Anything that reads like a chatbot's wrapper gets stripped before delivery.

## Banned vocabulary

These words are burned. Their synonyms are not automatically burned, so do not overcorrect into thesaurus writing.

delve, tapestry, intricate, intricacies, interplay, meticulous, meticulously, pivotal, crucial, underscore, testament, landscape (figurative), garner, boasts, bolstered, enduring, vibrant, foster, fostering, enhance, seamless, robust, leverage, showcase, showcasing, highlighting, emphasizing, align with, cutting-edge, state-of-the-art, world-class, holistic, myriad, plethora, realm, navigate (figurative), unlock, harness, elevate, resonate, transformative, game-changer

Also burned: Moreover, Furthermore, Additionally, In addition, Overall, In summary, In conclusion, Ultimately, Notably, Importantly, It is worth noting, It's important to note.

Promotional adjectives that read like ad copy: rich, breathtaking, stunning, scenic, bustling, charming, captivating, majestic, iconic, dynamic, innovative, passionate, driven.

## Formatting rules

Sentence case in headings, never Title Case. No bolded key terms scattered through prose. No emoji. No bullet list where two sentences of prose would do, and never a bullet list shaped as "Term: definition of term." Straight quotes and apostrophes, not curly ones. If a paragraph works, write the paragraph.

Prose or bullets, never both in the same short piece.

## The rewrite pass

After drafting, read it back and check in this order:

1. Search the text for an em dash. If one exists, the draft is not done.
2. Find every sentence ending in a comma plus an -ing word. Cut those clauses.
3. Find every sentence that tells the reader what something means or why it matters. Ask whether the fact alone carries it. It usually does.
4. Read the sentence lengths out loud. If three sentences in a row have the same shape, break one.
5. Replace generic nouns with the actual thing. "Various initiatives" becomes "a supply drive and two Coursera cohorts." "Significant growth" becomes "60 volunteers, up from 9."
6. Delete the final paragraph if it recaps. It almost always recaps.
7. Read the opening line. If it could open a piece about any topic in the same category, rewrite it.

## Before and after

Input: "Founded at age 15, Magnus United stands as a testament to youth-led impact, having shipped over 5,000 lbs of supplies across 12+ countries while fostering a robust network of 60+ volunteers, underscoring the organization's commitment to global equity."

Output: "I started Magnus United when I was 15. It has since shipped more than 5,000 pounds of supplies to 12 countries, run by 60 volunteers across 3 chapters."

Input: "I am writing to express my sincere interest in this opportunity. I believe my unique blend of technical and leadership experience would allow me to make a meaningful contribution to your team."

Output: "I'm applying because I want to work on the ranking problem you described in the posting. I've built two things that are relevant, and I'd rather show you those than describe myself."

Input: "This tool leverages cutting-edge OCR and semantic NLP to seamlessly detect UI conflicts, enhancing usability and reducing risk."

Output: "The tool runs OCR over a screenshot, then checks the text against a 9-type conflict taxonomy. It scores each conflict by severity and flags the ones that would fail IEC 62366-1 review."

## What good looks like

Plain verbs. Short words. Numbers instead of intensifiers. First person that sounds like someone talking rather than someone applying. One idea per sentence, and the willingness to leave a sentence short. A little roughness is the point. Perfectly smooth prose is the tell.

## Deeper reference

If the piece is long, high-stakes, or being audited for AI tells specifically, read `references/full-tell-catalog.md` for the complete Wikipedia taxonomy, including the model-era vocabulary drift and the structural patterns not covered above.

## Self-improvement protocol

Read `.claude/skills/self-improve/SKILL.md` (or `~/.claude/skills/self-improve/SKILL.md`, or `/mnt/skills/user/self-improve/SKILL.md`) and run its runtime check before step one, its freshness check once per session, and its five-line retrospective before the final reply.

Skill-specific checks:
- Refetch Wikipedia's "Signs of AI writing" page each quarter and add any new markers to the checklist with the date.
- Retrospective must list the markers found in the first draft and confirm each was removed in the final.
- Any text going out under Aashvi's name that skipped this skill is a Failed line for whichever skill produced it.

## Changelog
- 2026-09-07: self-improvement protocol added.
