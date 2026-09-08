---
name: self-improve
description: Shared self-improvement protocol for every skill and agent in Aashvi's setup. Loaded automatically by each skill's closing section. Use directly when asked to "upgrade my skills", "audit my skills", "are my skills current", or "improve this skill".
---

# Self-improve

A skill is a text file. It cannot pick the model that runs it. Model choice lives in the client: the model picker in claude.ai, `/model` or `settings.json` in Claude Code, the provider config in Ruflo. What a skill can do is check that the runtime meets a bar, keep its own references current, and rewrite itself when it fails. That is what this protocol does.

## 1. Runtime check (run before the skill's first real step)

State, in one line, which model is running (from the system prompt or `/model`). If it is not the newest generally available frontier Claude model for this task class, say so and stop:

    Runtime: <model id>. Recommended: <newest model>. Switch with /model or the model picker, then rerun.

Do not continue on a weaker model and pretend the output meets the standard. Task classes:
- Reasoning, research, security, debugging, writing under Aashvi's name: newest frontier model.
- Bulk mechanical edits, formatting, file conversion: the newest fast model is fine.

Verify "newest" by fetching https://docs.claude.com/en/docs/about-claude/models when web access exists. Never assume from memory; names and successors change within months.

## 2. Freshness check (run once per session per skill)

For every library, package, API, spec, or site the skill references, look up the current version before using it. If the skill hardcodes a version, a URL, or a technique that has been superseded, note it under "Drift" in the retrospective and use the current one now.

## 3. Execution standard

- Read the skill's mandatory triggers and follow them exactly. A skill that is skipped when its trigger fires is a failed skill.
- Prefer the skill's stated method over your default. If you deviate, write down why.
- Never claim completion without the evidence the skill asks for (reproduction, real output, live URL, before/after).

## 4. Retrospective (run after every use, before the final reply)

Answer in five lines, no more:

    Skill: <name>
    Worked: <what the skill got right this time>
    Failed: <where it produced wrong, slow, or generic output, or nothing>
    Drift: <stale reference, superseded tool, changed API, or "none">
    Patch: <the exact sentence to add, change, or delete in SKILL.md, or "none">

If Patch is not "none", propose the edit to Aashvi in one line and apply it only after she says yes. Edits are appended to a `## Changelog` section in the skill with the date. Never rewrite a skill wholesale; one surgical change per session.

## 5. Quarterly upgrade pass (when Aashvi asks, or first use after 90 days since the last changelog entry)

- Fetch the upstream source for skills that came from a repo (taste-skill, impeccable, design-motion-principles, cursor-rules, academic-humanizer, resume-tailoring). Diff against the local copy. Report what changed upstream in three lines.
- For skills written locally (humanize, foundation, bouncer, bug-hunter, lie-detector), reread the last five changelog entries and fold repeated patches into the body.
- Flag skills that are README dumps rather than instructions, and skills that duplicate each other. Recommend delete or rewrite.

## 6. Hard limits

- No fabricated evidence, model names, version numbers, or upstream changes. If you cannot verify, say "unverified".
- Never edit a skill without Aashvi's explicit yes.
- Never add a project, credential, or claim about Aashvi to any file without her confirmation.
- The retrospective is five lines. Do not pad it.
