<script setup lang="ts">
import AppSwitch from '~/components/AppSwitch.vue'
import { makeUseOption } from '~/composables/options'
import type * as Momoa from '@humanwhocodes/momoa'

const useOption = makeUseOption<Momoa.ParseOptions>()

const mode = useOption('mode', 'json', true)
const ranges = useOption('ranges')
const tokens = useOption('tokens')
const allowTrailingCommas = useOption('allowTrailingCommas')
</script>

<template>
  <div class="flex flex-col gap2 text-sm font-mono">
    <label>
      <span>mode</span>
      <select v-model="mode" class="w-full">
        <option value="json">json</option>
        <option value="jsonc">jsonc</option>
        <option value="json5">json5</option>
      </select>
    </label>

    <label>
      <AppSwitch v-model="ranges" />
      <span>ranges</span>
    </label>

    <label>
      <AppSwitch v-model="tokens" />
      <span>tokens</span>
    </label>

    <label v-show="mode !== 'json5'">
      <AppSwitch v-model="allowTrailingCommas" />
      <span>allowTrailingCommas</span>
    </label>
  </div>
</template>

<style scoped>
label {
  --at-apply: 'flex flex-y-center gap2';
}
</style>
