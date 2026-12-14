import type { ImportMap, MonacoLanguage } from '~/parser'

const JSDELIVR_PREFIX = 'https://cdn.jsdelivr.net/npm/'

export async function fetchVersion(pkg: string) {
  const raw = await fetch(`${JSDELIVR_PREFIX}${pkg}/package.json`).then((r) =>
    r.json(),
  )
  return raw.version as string
}

export function getJsdelivrUrl(pkg: string, path: string = '/+esm'): string {
  return `${JSDELIVR_PREFIX}${pkg}${path || ''}`
}

export function importJsdelivr<T = any>(
  pkg: string,
  path?: string,
): Promise<T> {
  return importModule(getJsdelivrUrl(pkg, path))
}

export function importModule<T = any>(
  url: string,
  {
    sandbox,
    patchWorker,
    importMap,
  }: {
    sandbox?: boolean
    importMap?: ImportMap
    /**
     * Lets the module start workers from a CDN, which browsers block as
     * cross-origin. Pass a function to also correct the URLs of the worker
     * scripts. Implies `sandbox`.
     */
    patchWorker?: boolean | ((url: string) => string)
  } = {},
): Promise<T> {
  if (sandbox || patchWorker) {
    const iframe = document.createElement('iframe')
    iframe.style.display = 'none'
    iframe.src = 'about:blank'
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin')
    document.body.parentElement!.append(iframe)
    const window = iframe.contentWindow as (Window & typeof globalThis) | null
    if (!window) throw new Error('Failed to create sandboxed iframe')

    if (importMap) {
      appendImportMap(window.document, importMap)
    }
    if (patchWorker) {
      proxyWorker(window, patchWorker === true ? undefined : patchWorker)
    }
    // Keep the iframe: the module may still use its globals, timers and
    // `fetch` later, e.g. the Go runtime of wasm parsers.
    return window.eval(`import(${JSON.stringify(url)})`)
  }

  if (importMap) {
    appendImportMap(document, importMap)
  }
  return import(/* @vite-ignore */ url)
}

/** Starts workers from a same-origin blob that loads the actual script. */
function proxyWorker(
  window: Window & typeof globalThis,
  resolveUrl: (url: string) => string = (url) => url,
) {
  window.Worker = new Proxy(window.Worker, {
    construct(Worker, [input, options]: [string | URL, WorkerOptions?]) {
      const url = resolveUrl(new URL(input, document.baseURI).href)
      const link = JSON.stringify(url)
      // A dynamic `import()` would lose messages sent before it resolves.
      const script =
        options?.type === 'module' ? `import ${link}` : `importScripts(${link})`
      const blob = new Blob([script], { type: 'text/javascript' })
      return new Worker(URL.createObjectURL(blob), options)
    },
  })
}

function appendImportMap(document: Document, importMap: ImportMap) {
  const script = document.createElement('script')
  script.type = 'importmap'
  script.textContent = JSON.stringify(importMap)
  document.head.append(script)
}

export async function compileWasm(url: string): Promise<WebAssembly.Module> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(
      `Failed to load WASM: ${response.status} ${response.statusText}`,
    )
  }
  // custom URLs (e.g. raw.githubusercontent.com) may not be served as
  // `application/wasm`, which `compileStreaming` requires
  return WebAssembly.compileStreaming(
    new Response(response.body, {
      headers: { 'Content-Type': 'application/wasm' },
    }),
  )
}

export function del<T extends Array<any>>(arr: T, values: T[number][]): T {
  return arr.filter((v) => !values.includes(v)) as T
}

export async function resolveDefault(p: Promise<any>) {
  return (await p).default
}

export function detectMonacoLanguage(filename?: string): MonacoLanguage {
  const extname = filename?.split('.').pop()
  // "typescript" | "ecmascript" | "flow"
  switch (extname) {
    case 'ts':
    case 'tsx':
    case 'dts':
    case 'typescript':
      return 'typescript'
    case 'js':
    case 'jsx':
    case 'ecmascript':
      return 'javascript'
    default:
      return 'text'
  }
}
