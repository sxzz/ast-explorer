import { watchEffect } from 'vue'
import { STORAGE_PREFIX } from '~/state/constants'
import { code } from '~/state/editor'
import { atou, utoa } from '~/utils/url'
import { rawOptions, setDefaultOptions } from './parser/options'
import {
  currentCodeTemplate,
  currentLanguageId,
  currentParser,
  currentParserId,
  overrideVersion,
} from './parser/parser'

const LAST_STATE_KEY = `${STORAGE_PREFIX}last-state`

export function initUrlState() {
  const serializedUrl = atou(location.hash!.slice(1))
  let state = serializedUrl && JSON.parse(serializedUrl)
  if (!state) {
    const serialized = localStorage.getItem(LAST_STATE_KEY)
    if (serialized) state = JSON.parse(serialized)
  }
  if (state) {
    currentLanguageId.value = state.l
    currentParserId.value = state.p
    overrideVersion.value = state.v
    // Hand-written links may leave out the options.
    if (state.o == null) setDefaultOptions()
    else rawOptions.value = state.o
  } else {
    setDefaultOptions()
  }
  code.value = state?.c || currentCodeTemplate.value

  watchEffect(() => {
    const c = code.value === currentCodeTemplate.value ? '' : code.value
    const serialized = JSON.stringify({
      l: currentLanguageId.value,
      p: currentParser.value.id,
      c,
      o: rawOptions.value,
      v: overrideVersion.value,
    })
    location.hash = utoa(serialized)
    localStorage.setItem(LAST_STATE_KEY, serialized)
  })
}
