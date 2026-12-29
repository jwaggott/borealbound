# Boreal Bound development

Use meaningful milestone commits to preserve the development process. The repository owner has explicitly requested attribution to their verified GitHub account:

- Git author and committer name: `jwaggott`
- Git author and committer email: `362047830+jwaggott@users.noreply.github.com`

Use the repository-local Git configuration. Record AI assistance in implementation commit messages and keep the README's development attribution accurate. Preserve saved journals when changing schemas.

Run `npm run check`, `npm test` and `npm run build` for code changes. Browser checks are documented in README.md and need the local server on port 3000. For authorized live updates, verify the GitHub Pages deployment and published assets before reporting that changes are live.

The build also updates index.html, branch-release.json and generated boreal.*.js/style.*.css entry assets for branch publication. Commit these generated files after runtime changes; edit app.js, style.css and their source modules, then rebuild. Recent generated asset generations are retained for cached entry pages.
