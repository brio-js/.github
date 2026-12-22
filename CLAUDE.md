# brio-js/.github: instructions for AI coding agents

## Authorship (mandatory)

- Never add Claude (or any AI) as author, co-author, or collaborator: no `Co-Authored-By: Claude ...` trailer in
  commits, no "Generated with Claude Code" line or session link in PR descriptions, issues, comments, or releases.
- Commits and pushes use the maintainer's local git identity; GitHub operations use the maintainer's own `gh` login.
- `.claude/settings.json` disables attribution; keep it that way.

## Conventions

- Commit messages: `<type>(<scope>): summary` in English, without emojis. Pull requests and all project text are
  written in English too. Work follows `branch -> develop -> main`.
- Every repository of the organization uses these workflows and actions from `main`. A breaking change of an input, a
  job name or an output needs a matching change in the callers; job names are also required status checks.
- Before pushing: `node --test tests/*.test.mjs` and `actionlint`.
- The organization decisions and the plan of the split live in `brio-js/brio-js` (`docs/adr/`, `docs/plans/`).
