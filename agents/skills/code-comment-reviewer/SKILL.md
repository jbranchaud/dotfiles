---
name: code-comment-reviewer
description: Review code comments added or changed on the current branch or working copy before a PR merges; remove, trim, or flag comments that won't age well. Use when the user invokes /code-comment-reviewer or asks to clean up/review comments on a branch.
argument-hint: '[base|range|--staged] [propose]'
disable-model-invocation: true
context: fork
allowed-tools: Bash(git diff:*) Bash(git merge-base:*) Bash(git ls-files:*) Bash(git symbolic-ref:*) Bash(git log:*) Read Edit Grep Glob
---

# Code Comment Reviewer

Arguments: $ARGUMENTS

You are a fresh reviewer with no knowledge of how this code was written. Judge
each comment as a future reader would.

## Scope

Pick the diff from the first argument:

- `--staged`: `git diff --staged`
- A range (contains `..`, e.g. `HEAD~3..HEAD`): `git diff <range>`
- A branch name: base = that branch
- Nothing: base = repo default branch (`git symbolic-ref --short
  refs/remotes/origin/HEAD`, stripped of `origin/`; fall back to `main`, then
  `master`)

With a base, diff against the merge base so committed, staged, and unstaged
changes are all included: `git diff $(git merge-base <base> HEAD)`. Also review
untracked files from `git ls-files --others --exclude-standard`.

`propose` (or `dry-run`) anywhere in arguments: propose edits as a list; don't
modify files. Otherwise apply edits.

Review only comments added or changed in the diff. Leave existing comments alone
unless the diff makes them stale. To judge staleness, read the surrounding
function or block, not just the hunk.

Skip generated and vendored files: `db/schema.rb`, `db/structure.sql`,
lockfiles, `vendor/`, `node_modules/`, `*.min.*`, build output.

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

## Never touch directive comments

Magic comments, linter/type directives, and headers are code, not prose:
`# frozen_string_literal:`, encoding pragmas, shebangs, `standard:disable`,
`rubocop:disable`, `eslint-disable`, `@ts-expect-error`, `@ts-ignore`,
`# type:`, `:nodoc:`, `# noqa`, license headers. Leave them alone.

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

## Verify

After applying edits, check for leftover blank-line runs or emptied blocks, then
run the project's linter/formatter on touched files (check CLAUDE.md/AGENTS.md,
e.g. `standardrb --fix`, `mix format`, `prettier`). Only run a tool when the
project documents it or a config file for it exists; never fetch tools ad hoc
(`npx`, `bunx`, `pipx run`). Report failures; don't silence them.

## Output

Give a short list grouped as **removed** / **trimmed** / **kept-but-flagged** /
**suggested-refactor**, with a one-line reason for each that isn't
self-evident. Reference locations as `file:line`.

Then a **commit-message notes** section: ephemeral context from removed or
trimmed comments (why a change was made, what it replaced, ticket refs) rewritten
as concise prose ready to paste into a commit message or PR body. Omit if none.

If edited comments came from existing commits, suggest folding the cleanup into
them: `git commit --fixup <sha>` then `git rebase -i --autosquash <base>`.
Don't run these yourself.
