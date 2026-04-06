<script setup>
defineProps({
  tone: { type: String, required: true },
  message: { type: String, required: true },
  statusClass: { type: Function, required: true },
})
</script>

<template>
  <div class="mb-6 rounded-[24px] border px-4 py-3 text-sm" :class="statusClass(tone)">
    {{ message }}
  </div>
</template>
