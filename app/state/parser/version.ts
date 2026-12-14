import { computed, ref, watch } from 'vue'
import {
  isUrl,
  resolvePackageSource,
  type PackageSource,
} from '~/parser/package'
import { currentParser, overrideVersion } from './parser'

export const isUrlVersion = computed(() => isUrl(overrideVersion.value || ''))

export const versionOverridable = computed(
  () => currentParser.value.package?.overridable !== false,
)

export const packageUrl = computed(() =>
  isUrlVersion.value
    ? overrideVersion.value!
    : `https://npmx.dev/package/${currentParser.value.package?.name}`,
)

const sourceCache = new Map<string, Promise<PackageSource>>()

/** What the current parser loads, shared by the module and the navbar. */
export const parserSource = computed<Promise<PackageSource | undefined>>(() => {
  const { id, package: pkg } = currentParser.value
  if (!pkg) return Promise.resolve(undefined)

  const override = versionOverridable.value ? overrideVersion.value : ''
  const key = `${id}@${override || ''}`
  let source = sourceCache.get(key)
  if (!source) {
    source = resolvePackageSource(pkg, override)
    source.catch(() => sourceCache.delete(key))
    sourceCache.set(key, source)
  }
  return source
})

export const displayVersion = ref<string>()

export function initParserVersionState() {
  watch(
    parserSource,
    async (promise) => {
      displayVersion.value =
        overrideVersion.value || currentParser.value.versionLabel || ''

      let source: PackageSource | undefined
      try {
        source = await promise
      } catch (error) {
        console.error(error)
        return
      }
      if (source && promise === parserSource.value) {
        displayVersion.value =
          source.type === 'url' ? source.entryUrl : source.version
      }
    },
    { immediate: true },
  )
}
