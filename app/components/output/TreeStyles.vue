<script setup lang="ts">
import json5 from 'json5'
import { ref, watchEffect } from 'vue'
import AppDialog from '~/components/AppDialog.vue'
import CodeEditor from '~/components/CodeEditor.vue'
import {
  astTreeStyles,
  showAstTreeStyles,
  type EditorSettings,
} from '~/state/editor'

const raw = ref(JSON.stringify(astTreeStyles.value, null, 2))

watchEffect(() => {
  let parsed: EditorSettings
  try {
    parsed = json5.parse(raw.value)
  } catch {
    return
  }
  astTreeStyles.value = parsed
})
</script>

<template>
  <AppDialog
    v-model="showAstTreeStyles"
    class="h-100 w-200"
    title="AST Tree Styles"
    docs="https://developer.mozilla.org/en-US/docs/Web/CSS/Reference#index"
  >
    <CodeEditor v-model="raw" language="json" class="min-h-0 w-full flex-1" />
  </AppDialog>
</template>
