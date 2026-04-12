<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  tone: { type: String, required: true },
  message: { type: String, required: true },
  runtimeMode: { type: String, default: 'checking' },
  statusClass: { type: Function, required: true },
})

const isVisible = ref(true)
let hideTimer = null

const toastClass = computed(() => props.statusClass(props.tone))

function clearHideTimer() {
  if (hideTimer) {
    window.clearTimeout(hideTimer)
    hideTimer = null
  }
}

function dismissToast() {
  isVisible.value = false
  clearHideTimer()
}

watch(
  () => [props.message, props.tone, props.runtimeMode],
  () => {
    isVisible.value = true
    clearHideTimer()

    if (props.runtimeMode === 'checking') return

    hideTimer = window.setTimeout(() => {
      isVisible.value = false
      hideTimer = null
    }, 4200)
  },
  { immediate: true },
)
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="translate-y-2 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-2 opacity-0"
  >
    <div
      v-if="isVisible"
      class="fixed right-4 top-4 z-50 w-[min(420px,calc(100vw-2rem))] rounded-[24px] border px-4 py-4 shadow-[0_20px_50px_rgba(44,29,18,0.16)] backdrop-blur"
      :class="toastClass"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-3">
          <span
            class="inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]"
            :class="
              runtimeMode === 'backend'
                ? 'bg-emerald-100 text-emerald-800'
                : runtimeMode === 'demo'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-stone-200 text-stone-700'
            "
          >
            {{
              runtimeMode === 'backend'
                ? 'Backend mode'
                : runtimeMode === 'demo'
                  ? 'Demo mode'
                  : 'Checking backend'
            }}
          </span>
          <p class="pr-4 text-sm leading-6">{{ message }}</p>
        </div>

        <button
          type="button"
          class="rounded-full border border-current/10 px-2.5 py-1 text-xs font-semibold opacity-70 transition hover:opacity-100"
          @click="dismissToast"
        >
          Close
        </button>
      </div>
    </div>
  </Transition>
</template>
