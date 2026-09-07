export interface MarkdownServerOptions {
  /** Directory to browse. Defaults to the current working directory. */
  root?: string;
  /** Listening port. Use 0 to let the OS choose a free port. */
  port?: number;
  /** Bind address. Defaults to loopback. */
  host?: string;
  /** Directory names to skip at any depth. Defaults to .git and node_modules. */
  ignore?: string[];
}

export interface ResolvedOptions {
  root: string;
  port: number;
  host: string;
  ignore: string[];
}

export const SERVER_OPTIONS = Symbol('MARKDOWN_SERVER_OPTIONS');
export const DEFAULT_IGNORES = ['.git', 'node_modules'];
