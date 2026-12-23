<script setup lang="ts">
import AppLogo from '~/components/app/Logo.vue'
import AppTooltip from '~/components/AppTooltip.vue'
import NavbarLanguageSelect from '~/components/navbar/LanguageSelect.vue'
import ParserOptions from '~/components/parser/Options.vue'
import ParserSelect from '~/components/parser/Select.vue'
import { code } from '~/state/editor'
import { parseCost } from '~/state/parser/module'
import { resetParserOptions } from '~/state/parser/options'
import {
  currentCodeTemplate,
  currentParser,
  overrideVersion,
} from '~/state/parser/parser'
import {
  displayVersion,
  isUrlVersion,
  packageUrl,
  versionOverridable,
} from '~/state/parser/version'
import { toggleDark } from '~/state/theme'
import {
  showInputEditor,
  showOutput,
  showSidebar,
  sidebarAvailable,
  toggleInputEditor,
  toggleOutput,
  toggleSidebar,
} from '~/state/ui'
import { version } from '../../../package.json'
import { useAppConfig } from '#app'

const { branch } = useAppConfig()

function editVersion() {
  // eslint-disable-next-line no-alert
  const newVersion = prompt(
    'Enter a version, tag, or the URL of the package root or entry file (e.g. 1.0.0, ^1.2.3, next, https://cdn.jsdelivr.net/npm/pkg@1.0.0/):',
    displayVersion.value,
  )
  overrideVersion.value = newVersion || undefined
}

function reset() {
  // Replacing the code clears the editor's undo history.
  const hasUserCode =
    code.value.trim() !== '' && code.value !== currentCodeTemplate.value
  if (
    hasUserCode &&
    // eslint-disable-next-line no-alert
    !confirm('Reset the code and parser options? Your code will be lost.')
  ) {
    return
  }
  code.value = currentCodeTemplate.value
  resetParserOptions()
}
</script>

<template>
  <header
    class="relative flex flex-wrap flex-y-center justify-between gap3 px4 py2.5"
  >
    <div
      class="flex flex-wrap flex-y-center gap5 max-sm:w-full max-sm:flex-col max-sm:items-start max-sm:gap3"
    >
      <div class="flex flex-y-center gap2">
        <AppLogo />
        <h1 class="text-lg font-semibold leading-none tracking-tight">
          AST Explorer
        </h1>
        <span
          class="ml-1 border border-base rounded-full bg-elev px-2 py-0.5 text-[0.6875rem] text-mute font-mono"
        >
          {{ branch === 'release' ? `v${version}` : 'dev' }}
        </span>
      </div>

      <div class="h-5 w-px bg-$c-border max-sm:hidden" />

      <div class="flex flex-wrap flex-y-center gap3">
        <NavbarLanguageSelect />
        <span class="text-mute op50">/</span>
        <ParserSelect />
        <ParserOptions
          v-if="currentParser.options.configurable"
          aria-label="Parser Options"
          class="nav-button"
          tooltip="Parser Options"
        />
        <AppTooltip text="Reset Code and Parser Options">
          <button
            aria-label="Reset Code and Parser Options"
            class="nav-button"
            @click="reset"
          >
            <div class="i-ri:reset-left-line" />
          </button>
        </AppTooltip>
      </div>
    </div>

    <div
      class="flex flex-wrap flex-y-center gap3 max-sm:w-full max-sm:flex-col max-sm:items-start"
    >
      <div class="flex flex-y-center gap3 text-sm">
        <span
          class="inline-flex items-center gap-1 rounded-full bg-$c-accent-tint px-2 py-0.5 text-[0.8125rem] text-accent font-mono"
        >
          <span class="i-ri:flashlight-line text-[0.85em]" />
          {{ +parseCost.toFixed(1) }} ms
        </span>
        <a
          v-if="currentParser.package"
          class="flex flex-y-center gap0.5 text-soft font-mono transition-colors hover:text-base"
          :href="packageUrl"
          target="_blank"
        >
          <span>{{ currentParser.package.name }}</span>
          <template v-if="displayVersion">
            <span class="op50">@</span>
            <span
              :class="[
                isUrlVersion && 'text-blue-500 dark:text-blue-400',
                overrideVersion && !isUrlVersion && 'text-accent',
                'max-w50 inline-block truncate align-middle',
              ]"
              >{{ displayVersion }}</span
            >
            <small
              v-if="overrideVersion && overrideVersion !== displayVersion"
              class="op50"
            >
              ({{ overrideVersion }})
            </small>
          </template>
        </a>
      </div>

      <div class="flex flex-y-center gap0.5">
        <AppTooltip v-if="currentParser.package" text="Change Version">
          <button
            aria-label="Change Version"
            :disabled="!versionOverridable"
            :class="!versionOverridable && 'cursor-not-allowed op30'"
            class="nav-button"
            @click="editVersion"
          >
            <div class="i-ri:edit-line" />
          </button>
        </AppTooltip>
        <AppTooltip v-if="currentParser.link" text="Open Documentation">
          <a
            aria-label="Open Documentation"
            :href="currentParser.link"
            target="_blank"
            class="flex nav-button flex-center"
          >
            <div class="i-ri:book-2-line" />
          </a>
        </AppTooltip>

        <span class="mx-1 h-4 w-px bg-$c-border" />

        <AppTooltip text="Toggle Side Bar">
          <button
            aria-label="Toggle Side Bar"
            :class="(!showSidebar || !sidebarAvailable) && 'op-40'"
            :disabled="!sidebarAvailable"
            class="nav-button"
            @click="toggleSidebar()"
          >
            <div class="i-ri:list-settings-line" />
          </button>
        </AppTooltip>
        <AppTooltip text="Toggle Input Editor">
          <button
            aria-label="Toggle Input Editor"
            :class="!showInputEditor && 'op-40'"
            class="nav-button"
            @click="toggleInputEditor()"
          >
            <div class="i-ri:code-block" />
          </button>
        </AppTooltip>
        <AppTooltip text="Toggle Output Result">
          <button
            aria-label="Toggle Output Result"
            :class="!showOutput && 'op-40'"
            class="nav-button"
            @click="toggleOutput()"
          >
            <div class="i-ri:node-tree" />
          </button>
        </AppTooltip>

        <span class="mx-1 h-4 w-px bg-$c-border" />

        <AppTooltip text="Toggle Dark Mode">
          <button
            aria-label="Toggle Dark Mode"
            class="nav-button"
            @click="toggleDark"
          >
            <div class="i-ri:sun-line dark:i-ri:moon-line" />
          </button>
        </AppTooltip>
        <AppTooltip text="GitHub">
          <a
            href="https://github.com/sxzz/ast-explorer"
            target="_blank"
            aria-label="GitHub"
            class="nav-button"
          >
            <div class="i-ri:github-line" />
          </a>
        </AppTooltip>
        <AppTooltip text="Sponsor">
          <a
            href="https://github.com/sponsors/sxzz"
            target="_blank"
            class="group flex nav-button flex-center"
            aria-label="Sponsor"
          >
            <div
              class="i-ri:heart-3-line group-hover:i-ri:heart-3-fill text-pink-400 group-hover:text-pink-400"
            />
          </a>
        </AppTooltip>
      </div>
    </div>
  </header>
</template>
