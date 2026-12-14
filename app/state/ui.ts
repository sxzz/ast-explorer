import { useLocalStorage, useMediaQuery, useToggle } from '@vueuse/core'
import { computed, shallowRef } from 'vue'
import { STORAGE_PREFIX } from '~/state/constants'
import { currentParser, currentParserGui } from './parser/parser'

export const showSidebar = useLocalStorage(
  `${STORAGE_PREFIX}show-sidebar`,
  true,
)
export const showInputEditor = useLocalStorage(
  `${STORAGE_PREFIX}show-input-editor`,
  true,
)
export const showOutput = useLocalStorage(`${STORAGE_PREFIX}show-output`, true)
export const toggleSidebar = useToggle(showSidebar)
export const toggleInputEditor = useToggle(showInputEditor)
export const toggleOutput = useToggle(showOutput)

export const isMobile = useMediaQuery('(max-width: 1023px)')

/** The open dropdown menu, so opening one closes the others. */
export const openDropdown = shallowRef<symbol>()

export const outputView = useLocalStorage<'tree' | 'json'>(
  `${STORAGE_PREFIX}output-view`,
  'tree',
)

export const sidebarAvailable = computed(
  () => currentParser.value.options.configurable && !!currentParserGui.value,
)
