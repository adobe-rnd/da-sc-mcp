## [0.7.1](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.7.0...v0.7.1) (2026-12-18)


### Bug Fixes

* **deps:** address security findings ([#17](https://github.com/adobe-rnd/da-sc-mcp/issues/17)) ([95e73e6](https://github.com/adobe-rnd/da-sc-mcp/commit/95e73e6b68d7017b8d6d33a37690652dff14a78e))

# [0.7.0](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.6.0...v0.7.0) (2026-12-08)


### Features

* **deps:** bump @adobe/da-sc-sdk to 0.9.0 ([b9b4d12](https://github.com/adobe-rnd/da-sc-mcp/commit/b9b4d12d9becb0b21dcc11b9e7e668c81ab7c9d4))

# [0.6.0](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.5.1...v0.6.0) (2026-12-08)


### Features

* **mcp:** add sc_deserialize_document tool ([892c8d1](https://github.com/adobe-rnd/da-sc-mcp/commit/892c8d1ac72ac7edbb89b768c03bb3bddbb1ed53)), closes [#15](https://github.com/adobe-rnd/da-sc-mcp/issues/15)

## [0.5.1](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.5.0...v0.5.1) (2026-12-02)


### Bug Fixes

* **deps:** bump @adobe/da-sc-sdk to 0.8.0 ([#13](https://github.com/adobe-rnd/da-sc-mcp/issues/13)) ([8b1286a](https://github.com/adobe-rnd/da-sc-mcp/commit/8b1286a744952890da601ee950e725c7c2172ee9))

# [0.5.0](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.4.0...v0.5.0) (2026-11-23)


### Features

* **mcp:** accept an optional schema in sc_serialize_document ([#10](https://github.com/adobe-rnd/da-sc-mcp/issues/10)) ([65eb440](https://github.com/adobe-rnd/da-sc-mcp/commit/65eb440adab92da740b3d5720851f303058b88f0))

# [0.4.0](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.3.0...v0.4.0) (2026-11-23)


### Features

* **deps:** bump @adobe/da-sc-sdk to 0.6.1 ([#9](https://github.com/adobe-rnd/da-sc-mcp/issues/9)) ([90b1e5b](https://github.com/adobe-rnd/da-sc-mcp/commit/90b1e5b0fe21853b250a99caa8b65d7b381f1657))

# [0.3.0](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.2.1...v0.3.0) (2026-09-04)


### Features

* adopt @adobe/da-sc-sdk 0.5.0 ([#8](https://github.com/adobe-rnd/da-sc-mcp/issues/8)) ([b8fa0cd](https://github.com/adobe-rnd/da-sc-mcp/commit/b8fa0cdcd3724984a318606717a2a98ee5630a92))

## [0.2.1](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.2.0...v0.2.1) (2026-08-14)


### Bug Fixes

* correct /health example response in README ([#7](https://github.com/adobe-rnd/da-sc-mcp/issues/7)) ([a978c2a](https://github.com/adobe-rnd/da-sc-mcp/commit/a978c2adb158737e344e2dcbb87ab4fa3c517524)), closes [#6](https://github.com/adobe-rnd/da-sc-mcp/issues/6)

# [0.2.0](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.1.2...v0.2.0) (2026-08-05)


### Features

* adopt @adobe/da-sc-sdk 0.3.0 (restructured schemaIssues) ([#5](https://github.com/adobe-rnd/da-sc-mcp/issues/5)) ([66a411a](https://github.com/adobe-rnd/da-sc-mcp/commit/66a411a36f3cd1fc0e4204580f662bef4fa5cd47))

## [0.1.2](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.1.1...v0.1.2) (2026-07-29)


### Bug Fixes

* update @adobe/da-sc-sdk to 0.2.0 ([#4](https://github.com/adobe-rnd/da-sc-mcp/issues/4)) ([9b888ca](https://github.com/adobe-rnd/da-sc-mcp/commit/9b888cac2479f9338e6c9ec83d86d9eb400a0710))

## [0.1.1](https://github.com/adobe-rnd/da-sc-mcp/compare/v0.1.0...v0.1.1) (2026-06-23)


### Bug Fixes

* update @adobe/da-sc-sdk to 0.1.2 ([#3](https://github.com/adobe-rnd/da-sc-mcp/issues/3)) ([5777052](https://github.com/adobe-rnd/da-sc-mcp/commit/577705246e916fec47d4c7774fe8d06eb30cfc99))

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Releases from this point forward are produced by [semantic-release](https://github.com/semantic-release/semantic-release) and appended above this entry.

## [0.1.0] - 2026-06-01

Initial release of the remote MCP server for DA Structured Content on Cloudflare Workers.

### Added

- MCP server over Streamable HTTP exposing four tools backed by `@adobe/da-sc-sdk`:
  - `sc_compile_schema` — compile a schema against DA form constraints
  - `sc_validate_document` — validate document data against a schema
  - `sc_serialize_schema` — convert schema JSON into DA schema-editor HTML
  - `sc_serialize_document` — convert document JSON into DA EDS HTML
- `GET /health` endpoint and CORS handling for `OPTIONS /*`.
- Cloudflare Workers deployment via Wrangler, with `dev`, `deploy`, `deploy:ci`, and `deploy:production` scripts.
- Companion skills: `author-structured-content`, `compute-editor-urls`, `generate-schema`, `import-structured-content`, `serialize-structured-content`, `validate-structured-content`.
- Vitest unit tests and real-SDK integration tests covering MCP response shapes.
- semantic-release pipeline with changelog, git, and exec plugins driving versioned Wrangler deploys.
