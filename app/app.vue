<script setup lang="ts">
import {
  SplitterGroup,
  SplitterPanel,
  SplitterResizeHandle,
  TooltipProvider,
} from 'reka-ui'
import AppSideBar from '~/components/app/SideBar.vue'
import InputContainer from '~/components/InputContainer.vue'
import Loading from '~/components/Loading.vue'
import Navbar from '~/components/navbar/Navbar.vue'
import OutputContainer from '~/components/output/Container.vue'
import {
  isMobile,
  showInputEditor,
  showOutput,
  showSidebar,
  sidebarAvailable,
} from '~/state/ui'
</script>

<template>
  <Suspense>
    <main class="flex flex-col lg:h-screen">
      <TooltipProvider
        :delay-duration="500"
        :skip-delay-duration="150"
        disable-hoverable-content
      >
        <Navbar class="border-b border-base" />

        <div class="min-h-0 flex flex-1 flex-col gap0 lg:flex-row">
          <SplitterGroup
            v-if="!isMobile"
            id="ast-layout"
            class="ast-splitter"
            direction="horizontal"
          >
            <SplitterPanel
              v-if="showSidebar && sidebarAvailable"
              id="ast-layout-sidebar"
              :default-size="24"
              :order="1"
              :min-size="12"
              :max-size="40"
              class="ast-splitter-panel"
            >
              <AppSideBar class="h-full overflow-auto bg-elev" />
            </SplitterPanel>
            <SplitterResizeHandle
              v-if="showSidebar && sidebarAvailable"
              id="ast-layout-sidebar-handle"
              class="ast-splitter-handle"
            />
            <SplitterPanel
              id="ast-layout-workspace"
              :order="2"
              class="ast-splitter-panel"
            >
              <SplitterGroup
                id="ast-workspace-layout"
                class="ast-splitter"
                direction="horizontal"
              >
                <SplitterPanel
                  v-if="showInputEditor"
                  id="ast-workspace-input"
                  :order="1"
                  :min-size="15"
                  class="ast-splitter-panel"
                >
                  <InputContainer class="h-full min-w-0 py1" />
                </SplitterPanel>
                <SplitterResizeHandle
                  v-if="showInputEditor && showOutput"
                  id="ast-workspace-handle"
                  class="ast-splitter-handle"
                />
                <SplitterPanel
                  v-if="showOutput"
                  id="ast-workspace-output"
                  :order="2"
                  :min-size="15"
                  class="ast-splitter-panel"
                >
                  <OutputContainer class="h-full min-w-0 py1" />
                </SplitterPanel>
              </SplitterGroup>
            </SplitterPanel>
          </SplitterGroup>

          <template v-else>
            <AppSideBar
              v-show="showSidebar && sidebarAvailable"
              class="overflow-auto border-b border-base bg-elev"
            />
            <InputContainer
              v-show="showInputEditor"
              class="min-w-0 flex-1 py1"
            />
            <div
              v-show="showInputEditor && showOutput"
              class="border-t border-base"
            />
            <OutputContainer v-show="showOutput" class="min-w-0 flex-1 py1" />
          </template>
        </div>
      </TooltipProvider>
    </main>

    <template #fallback>
      <div class="h-screen w-screen">
        <Loading />
      </div>
    </template>
  </Suspense>
</template>
