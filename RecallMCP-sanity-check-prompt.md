# RecallMCP — First-Commit Sanity Check

> Paste this as the agent's SECOND message, immediately after the initial
> build prompt and before the agent starts writing code. Goal: verify the
> reasoning model absorbed the brief and has a sound plan. Five minutes
> here saves hours of rework later.

---

Before you write any code, I need you to confirm you've internalized the brief. Respond with the following six sections, in order, and nothing else. Do not start coding until I reply with "approved" or "revise."

## 1. Mission restatement (3 sentences max)

In your own words: what are you building, who pays for it, and what's the single most important quality bar? Do not quote the brief verbatim.

## 2. The first 5 commits

List the first 5 commits you plan to make, in order, with:
- Commit message (conventional format: `feat:`, `chore:`, `test:`, etc.)
- What files will be touched
- What acceptance-criteria checkbox it advances toward (if any)
- How it will be verified (which test runs green, or which manual check passes)

If any commit is "scaffolding only" with no test, say so explicitly and justify it.

## 3. Risks you see that aren't in the brief

Read the "Security — Non-Negotiables" section again. Then tell me what risks you see that I *didn't* list. Examples of what I'm looking for: threading bugs in the LRU cache, a race condition in the dedupe path, a way the rate limiter could be bypassed, a migration ordering issue. Two to five items. If you see none, say so — but that's suspicious and I'll probe.

## 4. Open questions

List any ambiguities in the brief you want resolved before you start. Phrase each as a concrete question with your proposed default answer. If you have zero questions, that's also suspicious — the brief is long; something is always unclear.

Examples of the shape I want:
- "The brief says `namespace` defaults to 'default'. Should empty-string be coerced to 'default' or rejected? **Proposed: reject with validation error.**"
- "Sigstore provenance requires the publish workflow to have `id-token: write` permission — do you want me to add that to `publish.yml` or leave it for you to configure? **Proposed: I add it; you configure any org-level policy.**"

## 5. What you will NOT do in v1

Restate the "Forbidden Moves" list in your own words (no copy-paste) and add anything you were tempted to build but will defer. This is a commitment device — I want you on record.

## 6. Stop conditions

Name the three most likely failure modes that would cause you to stop and ask rather than push through:
- What specific errors or situations?
- What's your default timeout before escalating (the brief says 15 minutes — confirm or counter-propose)?

---

## What happens next

- If your response looks sound, I'll reply **"approved"** and you can execute your plan.
- If something's off, I'll reply **"revise: [notes]"** and you update the plan (do not start coding).
- If I see copy-paste from the brief or hand-wavy answers, I'll reject. Specificity is the signal that you actually have a plan.

Begin.
