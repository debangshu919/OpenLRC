# Contributing to OpenLRC

Thanks for helping improve OpenLRC. This guide covers local setup, the checks a change should pass, and how contributions are licensed.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- Report bugs and request features with the issue templates
- Improve documentation
- Fix bugs or add well-scoped features
- Review open pull requests

Search existing issues before opening a new one. For security problems, follow [SECURITY.md](SECURITY.md) and do not file a public issue.

## Development setup

Requirements:

- Node.js 24.9 or newer
- [pnpm](https://pnpm.io/)

```bash
git clone https://github.com/debangshu919/OpenLRC.git
cd OpenLRC
pnpm install
cp .env.example .env
pnpm start:dev
```

The API listens on `http://localhost:3000` by default. Health probes:

- `GET /health/live`
- `GET /health`
- `GET /health/ready`

OpenTelemetry is enabled by default. Local `.env` values print traces to the console. See the README for Jaeger and collector settings.

## Checks

Run these before opening a pull request:

```bash
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

Keep changes focused. Add or update tests when behavior changes. Match the existing TypeScript, ESLint, and Prettier style.

`pnpm install` also sets up Husky. Each commit message is checked with commitlint.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(optional scope): <subject>
```

Allowed types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`.

Examples:

```text
feat: add lyrics search endpoint
fix(health): return 503 when a dependency is down
docs: document conventional commits
```

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make the change and use Conventional Commits.
3. Sign off every commit (see below).
4. Open a pull request against `main` and fill in the template.
5. Link related issues.

Maintainers may ask for changes before merge.

## Developer Certificate of Origin

This project uses the [Developer Certificate of Origin 1.1](https://developercertificate.org/). Add a sign-off line to every commit:

```bash
git commit -s
```

That appends:

```text
Signed-off-by: Your Name <your@email>
```

By signing off, you certify that you wrote the change or otherwise have the right to submit it under this project's MIT license.

If a check fails because a sign-off is missing:

```bash
# one commit
git commit --amend -s --no-edit

# several commits
git rebase --signoff main
```

Then force-push the branch.

## License

OpenLRC is released under the [MIT License](LICENSE). By contributing, you agree that your contribution is licensed under the same terms.
