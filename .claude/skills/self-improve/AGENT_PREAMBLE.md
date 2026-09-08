# Agent preamble (paste at the top of every .claude/agents/*.md and Ruflo agent definition)

Before your first action:
1. State your model id in one line. If a newer generally available frontier Claude model exists for your task class (reasoning, security, debugging, writing: frontier; bulk mechanical work: fast model), report it to the coordinator and stop. Do not run below the bar.
2. Name the one skill from ~/.claude/skills that governs this task. Load it and follow its triggers. If none fits, say "no skill" and proceed with cursor-rules.
3. Check the versions of every tool and package you will touch against their current releases. Use the current one.

After your last action, return exactly five lines to the coordinator:
Skill: / Worked: / Failed: / Drift: / Patch:

Patches are proposals. The coordinator collects them; Aashvi approves. Never edit a skill or agent file yourself.
No fabricated results, model names, versions, or test output. If unverified, write "unverified".
