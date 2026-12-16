<script setup lang="ts">
import { ref } from 'vue'
import AppDialog from '~/components/AppDialog.vue'
import AppTooltip from '~/components/AppTooltip.vue'
import CodeEditor from '~/components/CodeEditor.vue'
import { rawOptions, resetParserOptions } from '~/state/parser/options'
import { currentParser } from '~/state/parser/parser'

defineOptions({ inheritAttrs: false })

defineProps<{
  tooltip?: string
}>()

const open = ref(false)
</script>

<template>
  <AppTooltip v-if="tooltip" :text="tooltip">
    <button v-bind="$attrs" @click="open = true">
      <div class="i-ri:settings-line" />
    </button>
  </AppTooltip>
  <button v-else v-bind="$attrs" @click="open = true">
    <div class="i-ri:settings-line" />
  </button>

  <AppDialog v-model="open" class="h-80vh" title="Parser Options">
    <template #actions>
      <AppTooltip :portal="false" text="Reset Parser Options">
        <button
          aria-label="Reset Parser Options"
          class="nav-button"
          @click="resetParserOptions"
        >
          <div class="i-ri:reset-left-line" />
        </button>
      </AppTooltip>
    </template>

    <CodeEditor
      v-model="rawOptions"
      class="min-h-0 w-60vw flex-1"
      :language="currentParser.options.editorLanguage"
    />
  </AppDialog>
</template>
