<script setup lang="ts">
import { useTemplateRef, watchEffect } from 'vue'
import AppTooltip from '~/components/AppTooltip.vue'

const dialog = useTemplateRef('dialog')

defineProps<{
  title: string
  docs?: string
}>()
const open = defineModel<boolean>()

watchEffect(() => {
  if (open.value) {
    dialog.value?.showModal()
    dialog.value?.focus({ preventScroll: true })
  } else {
    dialog.value?.close()
  }
})

function handleDialogClick(evt: MouseEvent) {
  if (evt.target === evt.currentTarget) closeDialog()
}

function closeDialog() {
  open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="title"
    class="flex-col gap-0.5 border border-base rounded-xl bg-elev shadow-2xl outline-none open:flex backdrop:bg-black:50 backdrop:backdrop-blur-md"
    tabindex="-1"
    @click="handleDialogClick"
    @close="closeDialog"
  >
    <div class="flex flex-y-center gap2 border-b border-base px5 py3">
      <h2 class="text-base font-semibold">{{ title }}</h2>
      <AppTooltip v-if="docs" :portal="false" text="Reference Documentation">
        <a
          aria-label="Reference Documentation"
          :href="docs"
          target="_blank"
          class="nav-button"
        >
          <div class="i-ri:book-2-line" />
        </a>
      </AppTooltip>
      <div class="ml-auto flex flex-y-center gap0.5">
        <slot name="actions" />
        <AppTooltip :portal="false" text="Close">
          <button aria-label="Close" class="nav-button" @click="closeDialog">
            <div class="i-ri:close-line" />
          </button>
        </AppTooltip>
      </div>
    </div>

    <slot />
  </dialog>
</template>
