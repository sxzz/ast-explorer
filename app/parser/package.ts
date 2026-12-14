import {
  compileWasm,
  fetchVersion,
  getJsdelivrUrl,
  importModule,
} from './utils'
import type { ImportMap, Parser } from './index'

export interface ParserPackage {
  /** npm package name */
  name: string
  /** Version range or tag loaded by default. Defaults to `latest`. */
  version?: string
  /**
   * The module imported by default: a path in the package served by jsDelivr
   * (default `/+esm`), or a URL builder for other CDNs, which gets
   * `name@version` with the resolved version.
   */
  entry?: string | ((pkgId: string, version: string) => string)
  /** `false` for parsers bundled into the app. */
  overridable?: false
  /** Import map for the entry, which is then imported in a sandbox. */
  importMap?: ImportMap
  /** Use the `default` export of what `load` returns, or of the entry. */
  interopDefault?: boolean
}

export type PackageSource =
  | { type: 'npm'; name: string; version: string }
  | {
      type: 'url'
      name: string
      /** Read from the package's `package.json`, if it has one. */
      version: string | undefined
      entryUrl: string
      baseUrl: string
    }

export interface PackageContext {
  name: string
  /** The exact version. Unknown for a URL that has no `package.json`. */
  version: string | undefined
  source: PackageSource['type']
  /** URL of a file in the package, or of the entry if `path` is omitted. */
  url: (path?: string) => string
  /**
   * Imports a module of the package, or the entry if `path` is omitted. The
   * entry gets the package's import map.
   */
  import: <T = any>(
    path?: string,
    options?: Parameters<typeof importModule>[1],
  ) => Promise<T>
  /** Compiles a WebAssembly file of the package. */
  wasm: (path?: string) => Promise<WebAssembly.Module>
  /**
   * `name@version` of another package released in lockstep with this one.
   * Throws for a URL source, whose version is unknown.
   */
  sibling: (name: string) => string
}

const DEFAULT_ENTRY = '/+esm'
const URL_RE = /^https?:\/\//
const LEADING_SLASH_RE = /^\/+/
const EXACT_VERSION_RE = /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/

export function isUrl(text: string): boolean {
  return URL_RE.test(text)
}

/**
 * Resolves a version range, tag or URL to what is loaded. npm versions are
 * pinned first, so every file of the package comes from the same release.
 */
export async function resolvePackageSource(
  pkg: ParserPackage,
  override?: string,
): Promise<PackageSource> {
  if (override && isUrl(override)) return resolveUrlSource(pkg, override)

  const range = override || pkg.version
  const version =
    range && EXACT_VERSION_RE.test(range)
      ? range
      : await fetchVersion(range ? `${pkg.name}@${range}` : pkg.name)
  return { type: 'npm', name: pkg.name, version }
}

/**
 * A URL ending with `/` is the package root. Any other URL is the entry, and
 * the root is found by removing the entry's path from it.
 */
async function resolveUrlSource(
  pkg: ParserPackage,
  url: string,
): Promise<PackageSource> {
  const entryPath =
    typeof pkg.entry === 'function'
      ? undefined
      : relativePath(pkg.entry ?? DEFAULT_ENTRY)

  let entryUrl: string
  let baseUrl: string
  if (url.endsWith('/')) {
    if (entryPath === undefined) {
      throw new Error(
        `Enter the URL of the entry file of ${pkg.name}, not of a directory.`,
      )
    }
    baseUrl = url
    entryUrl = new URL(entryPath, url).href
  } else {
    entryUrl = url
    baseUrl =
      entryPath && url.endsWith(`/${entryPath}`)
        ? url.slice(0, -entryPath.length)
        : new URL('./', url).href
  }

  const version = await fetch(new URL('package.json', baseUrl))
    .then((r) => (r.ok ? r.json() : undefined))
    .then((json) => json?.version as string | undefined)
    .catch(() => undefined)
  return { type: 'url', name: pkg.name, version, entryUrl, baseUrl }
}

export function getPackageSourceKey(source: PackageSource): string {
  return source.type === 'npm'
    ? `${source.name}@${source.version}`
    : source.entryUrl
}

export function createPackageContext(
  pkg: ParserPackage,
  source: PackageSource,
): PackageContext {
  const pkgId = `${source.name}@${source.version}`
  let entryUrl: string
  if (source.type === 'url') {
    entryUrl = source.entryUrl
  } else if (typeof pkg.entry === 'function') {
    entryUrl = pkg.entry(pkgId, source.version)
  } else {
    entryUrl = getJsdelivrUrl(pkgId, pkg.entry ?? DEFAULT_ENTRY)
  }

  function url(path?: string): string {
    if (path === undefined) return entryUrl
    return source.type === 'npm'
      ? getJsdelivrUrl(pkgId, path)
      : new URL(relativePath(path), source.baseUrl).href
  }

  return {
    name: source.name,
    version: source.version,
    source: source.type,
    url,
    import(path, options) {
      if (path === undefined && pkg.importMap) {
        options = { sandbox: true, importMap: pkg.importMap, ...options }
      }
      return importModule(url(path), options)
    },
    wasm: (path) => compileWasm(url(path)),
    sibling(name) {
      if (source.type === 'url') {
        throw new Error(
          `${name} can't be matched to a URL of ${source.name}. Use a version number or tag instead.`,
        )
      }
      return `${name}@${source.version}`
    },
  }
}

export async function loadParserModule(
  parser: Parser,
  source: PackageSource | undefined,
): Promise<any> {
  if (!parser.package || !source) return

  const pkg = createPackageContext(parser.package, source)
  let module: any = parser.load ? await parser.load(pkg) : await pkg.import()
  if (parser.package.interopDefault && module && 'default' in module) {
    module = module.default
  }
  return module
}

/** `load` for wasm-bindgen output: the default export instantiates the wasm. */
export async function loadWasmBindgen(pkg: PackageContext): Promise<any> {
  const mod = await pkg.import()
  await mod.default()
  return mod
}

function relativePath(path: string): string {
  return path.replace(LEADING_SLASH_RE, '')
}
