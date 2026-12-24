<h1 align="center">Sourcier</h1>

<h3 align="center">Self-hosted code search across all your repositories</h3>

This is a fork of [Sourcebot](https://github.com/sourcebot-dev/sourcebot). Index all your repos in one place so you can search and browse them.

Read the documentation at [sourcier.mautadine.com](https://sourcier.mautadine.com/docs/overview).

## Features

- **Code search** across all indexed repos and branches, with regular expressions, boolean queries, and filters by repo, file, language, or symbol.
- **File browsing** with syntax highlighting, history, blame, and diffs.
- **Connections** to GitHub, GitLab, Bitbucket, Gitea, Gerrit, Azure DevOps, and generic Git hosts.
- **Authentication** with email and password, or anonymous access, plus API keys for the [REST API](https://sourcier.mautadine.com/docs/api-reference/authentication).

## Supported Git providers

| Provider | Supported versions |
|---|---|
| [GitHub](https://sourcier.mautadine.com/docs/connections/github) | GitHub.com, Enterprise Server, Enterprise Cloud |
| [GitLab](https://sourcier.mautadine.com/docs/connections/gitlab) | GitLab.com, Self Managed (CE and EE), Dedicated |
| [Gitea](https://sourcier.mautadine.com/docs/connections/gitea) | Gitea Cloud, self-hosted |
| Bitbucket | [Cloud](https://sourcier.mautadine.com/docs/connections/bitbucket-cloud), [Data Center](https://sourcier.mautadine.com/docs/connections/bitbucket-data-center) |
| Azure DevOps | [Cloud](https://sourcier.mautadine.com/docs/connections/ado-cloud), [Server](https://sourcier.mautadine.com/docs/connections/ado-server) |
| [Gerrit](https://sourcier.mautadine.com/docs/connections/gerrit) | Self-hosted, without authentication |
| [Other Git hosts](https://sourcier.mautadine.com/docs/connections/generic-git-host) | Any host, by clone URL |
| [Local repositories](https://sourcier.mautadine.com/docs/connections/local-repos) | Git repositories in a local directory, read-only |

## Get started

Build the image from this repository:

```sh
git submodule update --init
docker build -t sourcier .
```

Then run it with [Docker Compose](docker-compose.yml). See the [configuration docs](https://sourcier.mautadine.com/docs/configuration/config-file) to set up your connections.

For local development, see [CONTRIBUTING.md](CONTRIBUTING.md).

## MCP access

You can give AI agents access to Sourcier over MCP with [agentgateway](https://agentgateway.dev/docs/standalone/latest/). Its [OpenAPI gateway](https://agentgateway.dev/docs/standalone/latest/integrations/mcp/servers/openapi/) reads the spec that Sourcier serves at `/api/openapi.json` and exposes each [REST API](https://sourcier.mautadine.com/docs/api-reference/authentication) endpoint as an MCP tool, such as `search`, `getFileSource`, or `findReferences`.

```yaml
# config.yaml
mcp:
  port: 4000
  targets:
    - name: sourcier
      openapi:
        schema:
          url: http://localhost:3000/api/openapi.json
        host: localhost:3000
```

Start Sourcier, run `agentgateway -f config.yaml`, and connect your MCP client to `http://localhost:4000/mcp`. Unless anonymous access is enabled, set the `Authorization: Bearer <API key>` header in the client. agentgateway forwards it to Sourcier.

## License

This project is distributed under the [Functional Source License, Version 1.1, ALv2 Future License](LICENSE.md). Third-party components, such as [zoekt](vendor/zoekt), keep their original licenses.
