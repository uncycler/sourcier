# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
# helm: .containers.sourcier
# ------ Global scope variables ------

# Set of global build arguments.
# These are considered "public" and will be baked into the image.
# The convention is to prefix these with `NEXT_PUBLIC_` so that
# they can be optionally be passed as client-side environment variables
# in the webapp.
# @see: https://docs.docker.com/build/building/variables/#scoping

ARG NEXT_PUBLIC_BUILD_COMMIT_SHA

FROM node:26.15.1-alpine3.24@sha256:dd6f241b9c59c6b93629e3b597f4581a834bce342b9834a68cd6cb264abe113f AS node-alpine
# Node.js 26 images no longer bundle Yarn or Corepack. Provide a `yarn` command
# that runs the Yarn release committed to the repository (the `yarnPath` set in
# .yarnrc.yml). Every stage copies .yarnrc.yml and .yarn/releases into /app
# before running yarn, including the runner, whose entrypoint calls yarn.
# The single quotes are intentional: `$(...)` and `"$@"` must be written into
# the shim as-is and expand when it runs, not at build time.
# hadolint ignore=SC2016
RUN printf '#!/bin/sh\nexec node "/app/$(sed -n "s/^yarnPath: *//p" /app/.yarnrc.yml)" "$@"\n' \
        > /usr/local/bin/yarn && \
    chmod +x /usr/local/bin/yarn
# Do not send usage data to Vercel (Next.js) or Prisma. Every stage inherits this.
ENV NEXT_TELEMETRY_DISABLED=1
ENV CHECKPOINT_DISABLE=1

FROM golang:1.27-alpine@sha256:8a75a689dd0c842764e6df05ff6d8a06fd2c2824f3668352f747bef28e6b39fa AS go-alpine
# ----------------------------------

# ------ Build Zoekt ------
FROM go-alpine AS zoekt-builder
RUN apk add --no-cache ca-certificates
WORKDIR /zoekt
COPY vendor/zoekt/go.mod vendor/zoekt/go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod,id=gomod \
    go mod download
COPY vendor/zoekt ./
RUN --mount=type=cache,target=/go/pkg/mod,id=gomod \
    --mount=type=cache,target=/root/.cache/go-build,id=gobuild \
    CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /cmd/ \
    ./cmd/zoekt-git-index ./cmd/zoekt-webserver
# -------------------------

# ------ Build shared libraries ------
FROM node-alpine AS shared-libs-builder
WORKDIR /app
# Store fetched packages in Yarn's global cache (/root/.yarn/berry) so it can
# live in a BuildKit cache mount shared across builds, instead of the
# project-local .yarn/cache which Yarn prunes on every install.
ENV YARN_ENABLE_GLOBAL_CACHE=true

COPY package.json yarn.lock* .yarnrc.yml ./
COPY .yarn ./.yarn
COPY ./packages/db ./packages/db
COPY ./packages/schemas ./packages/schemas
COPY ./packages/shared ./packages/shared
COPY ./packages/queryLanguage ./packages/queryLanguage

# A Yarn install is project-wide, so a single install fetches and builds all of
# the workspaces copied above.
RUN --mount=type=cache,target=/root/.yarn,id=yarn \
    yarn install
# ------------------------------------

# ------ Build Web ------
FROM node-alpine AS web-builder
ENV SKIP_ENV_VALIDATION=1
# -----------
ARG NEXT_PUBLIC_BUILD_COMMIT_SHA
ENV NEXT_PUBLIC_BUILD_COMMIT_SHA=$NEXT_PUBLIC_BUILD_COMMIT_SHA
# -----------

RUN apk add --no-cache libc6-compat
WORKDIR /app
ENV YARN_ENABLE_GLOBAL_CACHE=true

COPY package.json yarn.lock* .yarnrc.yml ./
COPY .yarn ./.yarn
COPY --from=shared-libs-builder /app/node_modules ./node_modules
COPY --from=shared-libs-builder /app/packages/db ./packages/db
COPY --from=shared-libs-builder /app/packages/schemas ./packages/schemas
COPY --from=shared-libs-builder /app/packages/shared ./packages/shared
COPY --from=shared-libs-builder /app/packages/queryLanguage ./packages/queryLanguage
# Only the manifest is needed to install dependencies. Copying the sources
# afterwards keeps this layer cached when only web code changes.
COPY ./packages/web/package.json ./packages/web/package.json

# Fixes arm64 timeouts
RUN --mount=type=cache,target=/root/.yarn,id=yarn \
    yarn workspace @sourcier/web install

COPY ./packages/web ./packages/web

# .next/cache holds the Turbopack/Next.js build cache, reused across builds.
# - sharing=private: Turbopack's persistent cache is not safe for concurrent
#   writers, so parallel builds on the same builder each get their own cache
#   instance instead of corrupting a shared one.
# - If the build fails (e.g. a corrupt cache from an interrupted build makes
#   Turbopack panic with "Restore failures"), retry once with a clean cache.
RUN --mount=type=cache,target=/app/packages/web/.next/cache,id=sourcier-next,sharing=private \
    yarn workspace @sourcier/web build \
    || { echo "Web build failed; retrying with a clean Turbopack cache"; \
         rm -rf /app/packages/web/.next/cache/turbopack; \
         yarn workspace @sourcier/web build; }
ENV SKIP_ENV_VALIDATION=0
# ------------------------------

# ------ Build Backend ------
FROM node-alpine AS backend-builder
ENV SKIP_ENV_VALIDATION=1

WORKDIR /app
ENV YARN_ENABLE_GLOBAL_CACHE=true

COPY package.json yarn.lock* .yarnrc.yml ./
COPY .yarn ./.yarn
COPY --from=shared-libs-builder /app/node_modules ./node_modules
COPY --from=shared-libs-builder /app/packages/db ./packages/db
COPY --from=shared-libs-builder /app/packages/schemas ./packages/schemas
COPY --from=shared-libs-builder /app/packages/shared ./packages/shared
COPY --from=shared-libs-builder /app/packages/queryLanguage ./packages/queryLanguage
# Install from the manifest only, then copy sources, so backend code changes
# don't invalidate the install layer.
COPY ./packages/backend/package.json ./packages/backend/package.json
RUN --mount=type=cache,target=/root/.yarn,id=yarn \
    yarn workspace @sourcier/backend install
COPY ./schemas ./schemas
COPY ./packages/backend ./packages/backend
RUN yarn workspace @sourcier/backend build

ENV SKIP_ENV_VALIDATION=0
# ------------------------------

# ------ Runner ------
FROM node-alpine AS runner
# -----------
ARG NEXT_PUBLIC_BUILD_COMMIT_SHA
ENV NEXT_PUBLIC_BUILD_COMMIT_SHA=$NEXT_PUBLIC_BUILD_COMMIT_SHA
# -----------

WORKDIR /app
ENV NODE_ENV=production
ENV DATA_DIR=/data
ENV DATA_CACHE_DIR=$DATA_DIR/.sourcier
# Valid values are: debug, info, warn, error
ENV SOURCIER_LOG_LEVEL=info


# Configure dependencies
RUN apk add --no-cache git ca-certificates bind-tools tini jansson wget supervisor curl perl openssl util-linux unzip && \
    apk upgrade --no-cache

# Remove npm (unused — we use Yarn). The Node.js base image bundles npm
# with its own transitive dependencies (minimatch, tar, picomatch, etc.)
# that Trivy flags as vulnerable. Since npm is never invoked at runtime,
# removing it eliminates these false positives and reduces image size.
RUN rm -rf /usr/local/lib/node_modules/npm && \
    rm -rf /usr/local/bin/npm && \
    rm -rf /usr/local/bin/npx && \
    rm -rf /root/.npm && \
    rm -rf /root/.node-gyp

# Configure zoekt
# Built from source, so keep it ahead of any COPY of frequently-changing files
# (package.json, yarn.lock, ...) to keep this layer cached.
COPY vendor/zoekt/install-ctags-alpine.sh .
RUN ./install-ctags-alpine.sh && rm install-ctags-alpine.sh && \
    # Clean up ctags build artifacts
    rm -rf /tmp/*

ARG UID=1500
ARG GID=1500

# Always create the non-root user to support runtime user switching
# The container can be run as root (default) or as sourcier user using docker run --user
RUN addgroup -g $GID sourcier && \
    adduser -D -u $UID -h /app -S sourcier && \
    chown -R sourcier /app && \
    adduser sourcier node && \
    mkdir /var/log/sourcier && \
    chown sourcier /var/log/sourcier

# The app directory must be accessible to both root and the sourcier user, so
# files belong to sourcier and group 0, with the same permissions for both. Set
# this on each COPY: a recursive chown or chmod in a later RUN would store every
# file a second time in a new layer.
COPY --chown=sourcier:0 --chmod=g=u package.json yarn.lock* .yarnrc.yml ./
COPY --chown=sourcier:0 --chmod=g=u .yarn ./.yarn

RUN mkdir -p ${DATA_CACHE_DIR}
COPY --from=zoekt-builder \
/cmd/zoekt-git-index \
/cmd/zoekt-webserver \
/usr/local/bin/

# Copy zoekt proto files (needed for gRPC client at runtime)
COPY --chown=sourcier:0 --chmod=g=u vendor/zoekt/grpc/protos /app/vendor/zoekt/grpc/protos

# Copy OpenAPI docs
COPY --chown=sourcier:0 --chmod=g=u docs/api-reference/sourcier-public.openapi.json /app/docs/api-reference/sourcier-public.openapi.json

# Copy all of the things
COPY --chown=sourcier:0 --chmod=g=u --from=web-builder /app/packages/web/public ./packages/web/public
COPY --chown=sourcier:0 --chmod=g=u --from=web-builder /app/packages/web/.next/standalone ./
COPY --chown=sourcier:0 --chmod=g=u --from=web-builder /app/packages/web/.next/static ./packages/web/.next/static

COPY --chown=sourcier:0 --chmod=g=u --from=backend-builder /app/node_modules ./node_modules
COPY --chown=sourcier:0 --chmod=g=u --from=backend-builder /app/packages/backend ./packages/backend

COPY --chown=sourcier:0 --chmod=g=u --from=shared-libs-builder /app/packages/db ./packages/db
COPY --chown=sourcier:0 --chmod=g=u --from=shared-libs-builder /app/packages/schemas ./packages/schemas
COPY --chown=sourcier:0 --chmod=g=u --from=shared-libs-builder /app/packages/shared ./packages/shared
COPY --chown=sourcier:0 --chmod=g=u --from=shared-libs-builder /app/packages/queryLanguage ./packages/queryLanguage

# Fixes git "dubious ownership" issues when the volume is mounted with different permissions to the container.
RUN git config --system safe.directory "*"

# COPY does not apply --chmod to the parent directories it creates. Fix only the
# directories, which adds no file contents to the layer.
RUN find /app -type d \( ! -user sourcier -o ! -group 0 -o ! -perm -020 \) \
    -exec chown sourcier:0 {} + -exec chmod g=u {} +
# Make data directory accessible to both root and sourcier user
RUN chown -R sourcier /data

COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY prefix-output.sh ./prefix-output.sh
RUN chmod +x ./prefix-output.sh
COPY entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh

# Note: for back-compat cases, we do _not_ set the USER directive here.
# Instead, the user can be overridden at runtime with --user flag.
# USER sourcier

# The git tag of a release build. Declared last, so that a new version does not
# invalidate the cache of the layers above.
ARG SOURCIER_VERSION
ENV SOURCIER_VERSION=$SOURCIER_VERSION

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENTRYPOINT ["/sbin/tini", "--", "./entrypoint.sh"]
# ------------------------------