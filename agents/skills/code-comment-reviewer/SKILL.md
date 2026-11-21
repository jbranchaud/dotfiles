---
name: code-comment-reviewer
description: Review code comments added or changed on the current branch before a PR merges; remove, trim, or flag comments that won't age well. Use when the user invokes /code-comment-reviewer or asks to clean up/review comments on a branch.
argument-hint: '[base branch] [propose]'
---

# Code Comment Reviewer

Arguments: $ARGUMENTS

- Base branch: first argument if given; else the repo default branch
  (`git symbolic-ref --short refs/remotes/origin/HEAD`, stripped of `origin/`;
  fall back to `main`, then `master`).
- `propose` (or `dry-run`) anywhere in arguments: propose edits as a list; don't
  modify files. Otherwise apply edits.

## Scope

Review only comments added or changed in `git diff <base>...HEAD`. Leave existing
comments alone unless the diff makes them stale.

## Bar

A comment stays only if it will still be true and useful to someone reading this
code a year from now with no knowledge of the PR, the ticket, or the
conversation that produced it.

## Keep comments that explain

- Why, when the reason isn't visible in the code: a constraint, a tradeoff, a
  non-obvious invariant, a workaround for an external bug (link it)
- Surprising behavior a careful reader would otherwise "fix" and break
- Contracts at public boundaries: inputs, outputs, side effects, error cases the
  signature doesn't show
- Domain knowledge the code relies on but can't express

## Remove comments that

- Restate what the code does (`# increment counter`, `# loop over users`)
- Describe the change rather than the code ("now uses X instead of Y", "added to
  fix…", "new:", "updated")
- Mention the PR, ticket, session, or author's process ("per review", "as
  discussed", "for now", "temporary" with no plan to remove)
- Tell the story of how the implementation got this way
- Are leftover scaffolding: TODOs with no owner or trigger, commented-out code,
  debug notes
- Section-label obvious structure (`# --- helpers ---` in a short file)

## Rewrite padded comments

Cut comments that hold real value down to the fewest words that keep the
meaning. One line beats three. Drop filler like "Note that", "This function",
"Basically".

## Prefer code over "what" comments

Before keeping a "what" comment, ask whether a better name, an extracted
function, or a named constant would make it unnecessary. If so, suggest that
change rather than keeping the comment. Don't make the change yourself unless
it's trivial and clearly safe.

## Style

- Match the codebase's existing comment density and style.
- Don't add new comments unless something genuinely non-obvious has none.
- Never remove required API doc comments (Elixir `@doc`/`@moduledoc`, JSDoc,
  docstrings, etc.) where the project expects them; only tighten them.

## Output

Apply the edits (or propose them, in `propose` mode), then give a short list
grouped as **removed** / **trimmed** / **kept-but-flagged** /
**suggested-refactor**, with a one-line reason for each that isn't
self-evident. Reference locations as `file:line`.
