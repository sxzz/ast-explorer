<script setup lang="ts">
import { DropdownMenuItem } from 'reka-ui'
import DropdownItem from '~/components/DropdownItem.vue'
import DropdownMenu from '~/components/DropdownMenu.vue'
import { LANGUAGES, type Language } from '~/parser'
import { currentLanguage, currentLanguageId } from '~/state/parser/parser'

function changeLanguage(language: Language) {
  currentLanguageId.value = language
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
        <div :class="currentLanguage.icon" />
        {{ currentLanguage.label }}
      </button>
    </template>

    <div class="flex flex-col">
      <!-- `preventDefault` keeps the menu open after a selection. -->
      <DropdownMenuItem
        v-for="(lang, id) in LANGUAGES"
        :key="id"
        as-child
        @select.prevent="changeLanguage(id)"
      >
        <DropdownItem
          :icon="lang.icon"
          :text="lang.label"
          :checked="currentLanguageId === id"
        />
      </DropdownMenuItem>
    </div>
  </DropdownMenu>
</template>
