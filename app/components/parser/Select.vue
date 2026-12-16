<script setup lang="ts">
import { DropdownMenuItem } from 'reka-ui'
import DropdownItem from '~/components/DropdownItem.vue'
import DropdownMenu from '~/components/DropdownMenu.vue'
import IconPreview from '~/components/IconPreview.vue'
import {
  currentLanguage,
  currentParser,
  currentParserId,
  setParserId,
} from '~/state/parser/parser'

function changeParser(parser: string) {
  setParserId(parser)
}
</script>

<template>
  <DropdownMenu>
    <template #trigger="{ openFromPointer, schedulePointerClose }">
      <button
        class="flex flex-center gap1"
        @mouseenter="openFromPointer"
        @mouseleave="schedulePointerClose"
      >
        <IconPreview :value="currentParser.icon" />
        <span class="font-mono">{{ currentParser.label }}</span>
      </button>
    </template>

    <div class="flex flex-col">
      <!-- `preventDefault` keeps the menu open after a selection. -->
      <DropdownMenuItem
        v-for="parser of currentLanguage.parsers"
        :key="parser.id"
        as-child
        @select.prevent="changeParser(parser.id)"
      >
        <DropdownItem
          :icon="parser.icon"
          :text="parser.label"
          :checked="currentParserId === parser.id"
          class="font-mono"
        />
      </DropdownMenuItem>
    </div>
  </DropdownMenu>
</template>
