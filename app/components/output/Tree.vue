<script setup lang="ts">
import AppTooltip from '~/components/AppTooltip.vue'
import AstProperty from '~/components/ast/Property.vue'
import OutputTreeStyles from '~/components/output/TreeStyles.vue'
import { useAstTokenColors } from '~/composables/shiki'
import { astTreeStyles, showAstTreeStyles } from '~/state/editor'
import { ast } from '~/state/parser/module'

const astTokenColors = useAstTokenColors()

function showDialog() {
  showAstTreeStyles.value = true
}
</script>

<template>
  <div class="relative w-full">
    <div
      class="h-full w-full overflow-auto pl4 text-sm leading-relaxed font-mono"
      :style="[astTokenColors, astTreeStyles]"
    >
      <AstProperty :value="ast" open root />
    </div>
    <AppTooltip text="AST Tree Styles">
      <button
        aria-label="AST Tree Styles"
        class="absolute right-2 top-2 nav-button p-0.8"
        @click="showDialog"
      >
        <div class="i-ri:magic-line" />
      </button>
    </AppTooltip>
    <OutputTreeStyles />
  </div>
</template>
