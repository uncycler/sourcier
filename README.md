<h1 align="center">Sourcier</h1>

<h3 align="center">Self-hosted code search across all your repositories</h3>

This is a fork of [Sourcebot](https://github.com/sourcebot-dev/sourcebot). Index all your repos in one place so you can search and browse them.

## Features

- **Code search** across all indexed repos and branches, with regular expressions, boolean queries, and filters by repo, file, language, or symbol.
- **File browsing** with syntax highlighting, history, blame, and diffs.
- **Connections** to GitHub, GitLab, Bitbucket, Gitea, Gerrit, Azure DevOps, and generic Git hosts.
- **Authentication** with email and password, email codes, or anonymous access, plus API keys for the [REST API](docs/api-reference/sourcier-public.openapi.json).

## Supported Git providers

| Provider | Supported versions |
|---|---|
| [GitHub](docs/docs/connections/github.mdx) | GitHub.com, Enterprise Server, Enterprise Cloud |
| [GitLab](docs/docs/connections/gitlab.mdx) | GitLab.com, Self Managed (CE and EE), Dedicated |
| [Gitea](docs/docs/connections/gitea.mdx) | Gitea Cloud, self-hosted |
| Bitbucket | [Cloud](docs/docs/connections/bitbucket-cloud.mdx), [Data Center](docs/docs/connections/bitbucket-data-center.mdx) |
| Azure DevOps | [Cloud](docs/docs/connections/ado-cloud.mdx), [Server](docs/docs/connections/ado-server.mdx) |
| [Gerrit](docs/docs/connections/gerrit.mdx) | Self-hosted, without authentication |
| [Other Git hosts](docs/docs/connections/generic-git-host.mdx) | Any host, by clone URL |
| [Local repositories](docs/docs/connections/local-repos.mdx) | Git repositories in a local directory, read-only |

## Get started

Build the image from this repository:

```sh
git submodule update --init
docker build -t sourcier .
```

Then run it with [Docker Compose](docker-compose.yml). See the [configuration docs](https://github.com/uncycler/sourcier/blob/main/docs/docs/configuration/config-file.mdx) to set up your connections.

For local development, see [CONTRIBUTING.md](CONTRIBUTING.md).

## MCP access

You can give AI agents access to Sourcier over MCP with [agentgateway](https://agentgateway.dev/docs/standalone/latest/). Its [OpenAPI gateway](https://agentgateway.dev/docs/standalone/latest/integrations/mcp/servers/openapi/) reads the spec that Sourcier serves at `/api/openapi.json` and exposes each [REST API](docs/api-reference/sourcier-public.openapi.json) endpoint as an MCP tool, such as `search`, `getFileSource`, or `findReferences`.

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
