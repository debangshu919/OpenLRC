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

## Observability

OpenLRC exports traces, metrics, and logs with OpenTelemetry. Copy `.env.example` to `.env` for local defaults: traces print to the console, and health probes are omitted from traces.

To inspect traces in Jaeger:

```bash
docker run --rm -p 16686:16686 -p 4318:4318 jaegertracing/jaeger
```

Then set:

```bash
OTEL_TRACES_EXPORTER=otlp
OTEL_METRICS_EXPORTER=otlp
OTEL_LOGS_EXPORTER=otlp
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
```

Open `http://localhost:16686` and select the `OpenLRC` service. In production, keep the OTLP exporters and point `OTEL_EXPORTER_OTLP_ENDPOINT` at your collector. Set `OTEL_SDK_DISABLED=true` to turn the SDK off.

## Community

- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Support](SUPPORT.md)
- [Changelog](CHANGELOG.md)
- [Notice](NOTICE)

## License

OpenLRC is released under the [MIT License](LICENSE).