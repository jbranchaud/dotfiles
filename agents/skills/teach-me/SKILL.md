---
name: teach-me
description: Find one interesting aspect of what was just implemented (this session or current branch) and generalize it into a short teaching moment — a language/framework/library feature, or a broader concept like architecture, security, performance, or a11y. Use when the user invokes /teach-me or asks "teach me something from this".
disable-model-invocation: true
argument-hint: 'Optional: area to focus on (e.g. "the SQL", "a11y", "security")'
---

The user wants to learn from the work just done. Mine the implementation for one
transferable lesson and teach it. One-off, in chat — not the stateful `teach`
workspace.

## 1. Gather the implementation

Prefer, in order:

1. Changes made in this session (you already have context).
2. Current branch vs base:
   - `git merge-base HEAD main` (fall back to `master` / `origin/HEAD`)
   - `git log --oneline <base>..HEAD`
   - `git diff <base>...HEAD` plus uncommitted `git diff HEAD`
3. If on the base branch with nothing uncommitted, use the last few commits.

If the user gave a focus area (`$ARGUMENTS`), filter to it.

Read surrounding code when the diff alone hides why something works.

## 2. Pick the teaching moment

List candidates silently, then pick **one**. Good candidates are:

- **Non-obvious** — something the user may have accepted without knowing why it
  works, or a subtle choice that could easily have been done wrong.
- **Transferable** — useful well beyond this diff.
- **Grounded** — visible in the actual code, not a tangent.

Candidate categories:

- Language semantics (e.g. Ruby `||=` with falsy values, JS closures, SQL NULL
  logic)
- Framework/library behavior (e.g. Rails eager loading / N+1, Stimulus
  lifecycle, ActiveRecord scopes vs class methods, Hotwire caching)
- Tooling/stack (DB indexes, query plans, HTTP caching, build pipeline)
- Architecture/design (boundaries, polymorphism vs conditionals, data modeling,
  single source of truth)
- Security (escaping, CSRF, authz, mass assignment, injection)
- Accessibility (semantics, landmarks, focus, ARIA misuse, contrast)
- Performance, testing strategy, data integrity

Skip trivia, style nits, and things the user plainly already knows (judge from
the conversation and code sophistication). Prefer depth over breadth.

## 3. Teach it

Structure (keep it tight — readable in ~2 minutes):

1. **Title** — the general concept, not the feature name.
2. **Where it showed up** — `file:line` refs and a minimal code excerpt from
   this diff.
3. **The concept** — generalize: what the rule/mechanism is and _why_ it works
   that way. Explain the underlying model, not just the recipe.
4. **Contrast** — a small counter-example: the naive/wrong version and what
   would go wrong (bug, perf hit, vuln, a11y failure).
5. **Where else it applies** — 1–3 other situations, ideally in other
   languages or layers, to make it transfer.
6. **Go deeper** — one high-trust primary source (official docs, spec, RFC,
   well-known author). Verify the link exists if you can; don't invent URLs.
7. **Check yourself** — one short question that requires applying the concept
   to a new case. Put the answer in a collapsed `<details>` or below a clear
   spoiler line so the user can try first.

Guidelines:

- Verify claims about versioned behavior against docs or the installed source
  (gems, node_modules) rather than memory.
- Use a diagram (Mermaid / ASCII) only when the concept is about flow or
  structure.
- If the implementation got something subtly wrong or fragile relative to the
  concept, say so plainly — that's the best lesson.
- End by offering 1–2 runner-up topics from your candidate list in one line,
  so the user can ask for another.
