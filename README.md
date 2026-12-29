<h1 align="center">OpenLRC</h1>

<p align="center">
  Open-source lyrics aggregator that unifies multiple lyrics providers into a single API.
</p>

---

## What is OpenLRC?

OpenLRC is a free and open-source lyrics aggregator. It combines multiple public lyrics sources into one simple, consistent interface so you don’t have to query each provider separately.

## What it does

- Searches across multiple open lyrics sources
- Returns synchronized LRC lyrics in a unified format
- Provides a clean, reliable way to fetch lyrics for any song

OpenLRC aims to be a simple, community-driven alternative to fragmented lyrics services.

## Development

```bash
pnpm install
cp .env.example .env
pnpm start:dev
```

Health probes: `GET /health/live`, `GET /health`, and `GET /health/ready`.

## Community

- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Support](SUPPORT.md)
- [Changelog](CHANGELOG.md)
- [Notice](NOTICE)

## License

OpenLRC is released under the [MIT License](LICENSE).