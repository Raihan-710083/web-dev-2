<script setup>
defineProps({
  currentUser: { type: Object, default: null },
  isAdmin: { type: Boolean, default: false },
  currentRestaurantId: { type: [Number, String], default: null },
})

defineEmits(['navigate', 'logout'])
</script>

<template>
  <header class="glass-panel sticky top-4 z-20 mb-6 flex flex-col gap-4 rounded-[28px] px-5 py-4 shadow-[0_24px_70px_rgba(63,43,32,0.15)] md:flex-row md:items-center md:justify-between">
    <div>
      <button class="font-serif text-2xl font-semibold tracking-[0.2em] text-stone-900 uppercase" @click="$emit('navigate', 'home')">
        TableTrail
      </button>
      <p class="mt-1 max-w-xl text-sm text-stone-600">
        Restaurant reservations, menus, and admin management in one full-stack assignment experience.
      </p>
    </div>

    <nav class="flex flex-wrap items-center gap-2 text-sm font-medium text-stone-700">
      <button class="nav-chip" @click="$emit('navigate', 'home')">Browse</button>
      <button class="nav-chip" @click="$emit('navigate', 'restaurant', currentRestaurantId)">Restaurant</button>
      <button class="nav-chip" @click="$emit('navigate', currentUser ? 'reservations' : 'auth')">
        {{ currentUser ? 'My Reservations' : 'Sign In' }}
      </button>
      <button v-if="isAdmin" class="nav-chip" @click="$emit('navigate', 'admin')">Admin Panel</button>
      <button
        v-if="currentUser"
        class="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700"
        @click="$emit('logout')"
      >
        Log Out
      </button>
    </nav>
  </header>
</template>
