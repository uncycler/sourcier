// THIS IS A AUTO-GENERATED FILE. DO NOT MODIFY MANUALLY!

export type BitbucketConnectionConfig = (
  | {
      deploymentType: "cloud";
    }
  | {
      deploymentType?: "server";
      /**
       * Bitbucket URL
       */
      url: string;
    }
) & {
  /**
   * Bitbucket configuration
   */
  type: "bitbucket";
  /**
   * The username to use for API authentication. For app passwords, this is your Bitbucket username. For API tokens, this is your Bitbucket account email address.
   */
  user?: string;
  /**
   * The username to use for git clone authentication over HTTPS. If not set, falls back to 'user'. For API tokens, this is your Bitbucket username
   */
  gitUser?: string;
  /**
   * An authentication token.
   */
  token?: Token;
  /**
   * Bitbucket URL
   *
   * @default "https://api.bitbucket.org/2.0"
   */
  url?: string;
  /**
   * The type of Bitbucket deployment
   *
   * @default "cloud"
   */
  deploymentType?: "cloud" | "server";
  /**
   * Sync all repositories visible to the provided `token` (if any) in the Bitbucket Server instance. This option is ignored if `deploymentType` is `cloud`.
   *
   * @default false
   */
  all?: boolean;
  /**
   * List of workspaces to sync. Ignored if deploymentType is server.
   */
  workspaces?: string[];
  /**
   * List of projects to sync
   */
  projects?: string[];
  /**
   * List of repos to sync
   */
  repos?: string[];
  exclude?: {
    /**
     * Exclude archived repositories from syncing.
     *
     * @default false
     */
    archived?: boolean;
    /**
     * Exclude forked repositories from syncing.
     *
     * @default false
     */
    forks?: boolean;
    /**
     * List of specific repos to exclude from syncing.
     */
    repos?: string[];
  };
  revisions?: GitRevisions;
};

export interface Token {
  /**
   * The name of the environment variable that contains the token.
   */
  env: string;
}
/**
 * The revisions (branches, tags) that should be included when indexing. The default branch (HEAD) is always indexed. A maximum of 64 revisions can be indexed, with any additional revisions being ignored.
 */
export interface GitRevisions {
  /**
   * List of branches to include when indexing. For a given repo, only the branches that exist on the repo's remote *and* match at least one of the provided `branches` will be indexed. The default branch (HEAD) is always indexed. Glob patterns are supported. A maximum of 64 branches can be indexed, with any additional branches being ignored.
   *
   * @default []
   */
  branches?: string[];
  /**
   * List of tags to include when indexing. For a given repo, only the tags that exist on the repo's remote *and* match at least one of the provided `tags` will be indexed. Glob patterns are supported. A maximum of 64 tags can be indexed, with any additional tags being ignored.
   *
   * @default []
   */
  tags?: string[];
}
