<script setup lang="ts">
import ansiRegex from 'ansi-regex'
import { computed, watch } from 'vue'
import AppSwitch from '~/components/AppSwitch.vue'
import AppTooltip from '~/components/AppTooltip.vue'
import Loading from '~/components/Loading.vue'
import OutputHideKeys from '~/components/output/HideKeys.vue'
import OutputJson from '~/components/output/Json.vue'
import OutputTree from '~/components/output/Tree.vue'
import { isSafari } from '~/composables/constants'
import { autoFocus, hideEmptyKeys, hideLocationData } from '~/state/output'
import { ast, error, loading } from '~/state/parser/module'
import { outputView } from '~/state/ui'

const tabClass =
  'flex-center flex w-7.5 h-7 items-center justify-center rounded-md text-soft hover:text-base transition-colors'
const tabSelectedClass = 'bg-$c-bg-base text-base shadow-sm'

const errorString = computed(() => {
  if (!error.value) return ''
  const str = String(error.value).replace(ansiRegex(), '')
  let stack: string | undefined
  if (error.value instanceof Error) {
    stack = error.value.stack
    if (isSafari)
      stack = stack
        ?.split('\n')
        .map((line) => {
          const [fn, file] = line.split('@', 2)
          return `${' '.repeat(4)}at ${fn} (${file})`
        })
        .join('\n')
  }

  if (stack?.startsWith(str)) {
    return stack
  }
  return `${str}\n\n${stack && str !== stack ? `${stack}\n` : ''}`
})

function toggleView(view: 'tree' | 'json') {
  outputView.value = view
}

function print() {
  console.info(ast.value)
}

function toggleAutoFocus() {
  autoFocus.value = !autoFocus.value
  if (
    outputView.value === 'json' &&
    hideLocationData.value &&
    autoFocus.value
  ) {
    hideLocationData.value = false
  }
}

function toggleHideLocationData() {
  hideLocationData.value = !hideLocationData.value
  if (
    outputView.value === 'json' &&
    autoFocus.value &&
    hideLocationData.value
  ) {
    autoFocus.value = false
  }
}

watch(outputView, (view) => {
  if (view === 'json' && autoFocus.value) {
    hideLocationData.value = false
  }
})
</script>

<template>
  <div class="flex flex-col gap2">
    <div class="output-form flex flex-wrap flex-y-center gap3 px2 text-sm">
      <div class="flex gap0.5 border border-base rounded-lg bg-sunk p0.5">
        <AppTooltip text="Tree view">
          <button
            aria-label="Tree view"
            :aria-pressed="outputView === 'tree'"
            :class="[tabClass, outputView === 'tree' && tabSelectedClass]"
            @click="toggleView('tree')"
          >
            <div class="i-ri:node-tree" />
          </button>
        </AppTooltip>
        <AppTooltip text="JSON view">
          <button
            aria-label="JSON view"
            :aria-pressed="outputView === 'json'"
            :class="[tabClass, outputView === 'json' && tabSelectedClass]"
            @click="toggleView('json')"
          >
            <div class="i-ri:braces-line" />
          </button>
        </AppTooltip>
      </div>
      <span class="h-4 w-px bg-$c-border" />
      <label>
        <AppSwitch :model-value="autoFocus" @change="toggleAutoFocus" />
        <span>Auto focus</span>
      </label>
      <label>
        <AppSwitch v-model="hideEmptyKeys" />
        <span>Hide empty keys</span>
      </label>
      <label>
        <AppSwitch
          :model-value="hideLocationData"
          @change="toggleHideLocationData"
        />
        <span>Hide location data</span>
      </label>
    </div>
    <div
      data-testid="output"
      :aria-busy="!!loading"
      class="min-h-0 min-w-0 flex flex-1"
    >
      <Loading v-if="loading">
        {{ loading === 'module' ? 'Loading parser' : 'Parsing' }}
      </Loading>
      <div
        v-else-if="error"
        class="flex flex-col gap2 overflow-scroll p3 text-sm text-red-600 dark:text-red-400"
      >
        <span class="font-semibold">Parser error</span>
        <pre class="font-mono" v-text="errorString" />
      </div>
      <div v-show="!loading && !error" class="h-full min-w-0 w-full flex">
        <OutputJson
          v-if="outputView === 'json'"
          class="h-full min-w-0 w-full max-sm:min-h-50vh"
        />
        <OutputTree v-else />
      </div>
    </div>
    <div class="flex flex-y-center gap3 px2 pb1">
      <OutputHideKeys class="min-w-0 flex-1" />
      <button class="pill-button shrink-0" @click="print">
        <div class="i-ri:printer-line" />
        Print in console
      </button>
    </div>
  </div>
</template>

<style scoped>
.output-form label {
  --at-apply: 'flex flex-y-center gap1.5 cursor-pointer text-soft';
}
.output-form label:has([data-state='checked']) {
  --at-apply: 'text-base';
}
</style>
