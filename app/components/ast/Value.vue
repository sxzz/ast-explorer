<script setup lang="ts">
import { useClipboard, useTemplateRefsList } from '@vueuse/core'
import { computed, watchEffect } from 'vue'
import AstBrackets from '~/components/ast/Brackets.vue'
import { isRegExp } from '~/composables/location'
import { shouldHideKey } from '~/state/output'
import { astModule, astParser } from '~/state/parser/module'
import type { AstProperty } from '#components'

const props = defineProps<{
  id?: string | number
  data: any
}>()
const emit = defineEmits<{
  'update:focus': [value: boolean]
}>()

const rawValue = computed(() => {
  const onValue = astParser.value?.onValue
  let value = onValue ? onValue.call(astModule.value, props.data) : props.data

  if (value?.toJSON && typeof value.toJSON === 'function') {
    value = value.toJSON()
  }

  return value
})

const hasChildren = computed(
  () =>
    typeof rawValue.value === 'object' &&
    rawValue.value != null &&
    Object.keys(rawValue.value).length > 0,
)

const isLiteral = computed(
  () =>
    typeof rawValue.value !== 'object' ||
    rawValue.value == null ||
    isRegExp(rawValue.value),
)

// Color by the runtime type instead of tokenizing each value with Shiki:
// it's much cheaper, and colors are available before Shiki loads.
const literal = computed<{ text: string; color: string } | undefined>(() => {
  if (!isLiteral.value) return

  const data = rawValue.value
  switch (typeof data) {
    case 'string':
      return { text: JSON.stringify(data), color: 'string' }
    case 'number':
      return { text: String(data), color: 'number' }
    case 'bigint':
      return { text: `${String(data)}n`, color: 'number' }
    case 'boolean':
      return { text: String(data), color: 'boolean' }
    case 'symbol':
      return { text: String(data), color: 'function' }
    case 'function':
      return { text: data.name, color: 'function' }
  }
  if (isRegExp(data)) return { text: String(data), color: 'regexp' }
  return { text: String(data), color: 'nullish' }
})
const isFunction = computed(() => typeof rawValue.value === 'function')

const valueHint = computed(() => {
  const valueHint = astParser.value?.valueHint
  if (!valueHint) return
  return valueHint.call(astModule.value, props.id, rawValue.value)
})

// Use `Object.keys()` for array, so that extra properties on array can display
// Not using `Array#keys()` on array, so the holes can be skipped
// Eg:
// - `NodeArray` in typescript https://github.com/sxzz/ast-explorer/pull/225
// - Empty docs in yaml https://github.com/sxzz/ast-explorer/pull/216
const rawValueKeys = computed(() => Object.keys(rawValue.value))

const { copy, copied } = useClipboard()
function copyHint() {
  valueHint.value && copy(valueHint.value)
}

const properties = useTemplateRefsList<InstanceType<typeof AstProperty>>()
watchEffect(() => {
  const focusing = properties.value.some((p) => p.isFocusing)
  emit('update:focus', focusing)
})
</script>

<template>
  <template v-if="!isLiteral">
    <AstBrackets :data="rawValue" open>
      <div v-if="hasChildren" class="ml6">
        <template v-for="key of rawValueKeys" :key="key">
          <AstProperty
            v-if="!shouldHideKey(key)"
            :id="key"
            :ref="properties.set"
            :value="rawValue[key]"
          />
        </template>
      </div>
    </AstBrackets>
  </template>
  <span v-else>
    <span v-if="isFunction" class="whitespace-pre"
      ><span class="text-$c-ast-keyword italic">ƒ</span>&nbsp;<span
        class="text-$c-ast-function"
        v-text="literal!.text"
      /><span class="op70">()</span></span
    >
    <span
      v-else
      :style="{ color: `var(--c-ast-${literal!.color})` }"
      class="whitespace-pre"
      v-text="literal!.text"
    />
    <span
      v-if="valueHint"
      title="Copy"
      class="inline-flex cursor-copy select-none items-center gap1 whitespace-pre op40"
      @click="copyHint"
    >
      <span> ({{ valueHint }})</span>
      <div v-if="copied" class="i-ri:check-line inline-block text-green" />
    </span>
    <span class="op70">,</span>
  </span>
</template>
