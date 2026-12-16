<script setup lang="ts">
import { makeUseOption } from '~/composables/options'
import type { TreeSitterOptions } from './tree-sitter'

const useOption = makeUseOption<TreeSitterOptions>()

const wasmUrl = useOption('wasmUrl')
</script>

<template>
  <div class="flex flex-col gap2 font-mono">
    <label class="flex flex-col gap1">
      <span>WASM:</span>
      <textarea
        v-model="wasmUrl"
        class="h-32 border rounded-md px1 py0.5 accent-current"
      />
    </label>
    <div class="text-right">
      <a
        href="https://github.com/tree-sitter/tree-sitter/wiki/List-of-parsers"
        target="_blank"
      >
        Parser List
      </a>
    </div>
  </div>
</template>
