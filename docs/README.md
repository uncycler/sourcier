# Sourcier docs

This folder contains the Sourcier documentation, built with [Mintlify](https://mintlify.com) and published at [sourcier.mautadine.com](https://sourcier.mautadine.com/docs/overview).

- `docs.json`: site configuration and navigation. Add new pages here so they appear in the sidebar.
- `docs/`: documentation pages (`.mdx`).
- `api-reference/`: the generated OpenAPI spec. Do not edit it by hand.
- `images/`, `logo/` and `snippets/`: shared assets and reusable content.

## Preview locally

Install the [Mintlify CLI](https://www.npmjs.com/package/mintlify), then run it from this folder:

```bash
npm i -g mintlify
mintlify dev
```

## Regenerate the API reference

From the repository root:

```bash
yarn workspace @sourcier/web openapi:generate
```

See `CLAUDE.md` in the repository root for the documentation writing style.
