<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  appState: { type: Object, required: true },
  featuredRestaurants: { type: Array, required: true },
  filteredRestaurants: { type: Array, required: true },
  searchQuery: { type: String, required: true },
  cuisineFilter: { type: String, required: true },
  locationFilter: { type: String, required: true },
  cuisineOptions: { type: Array, required: true },
  locationOptions: { type: Array, required: true },
})

const emit = defineEmits(['navigate', 'select-restaurant', 'update-search-query', 'update-cuisine-filter', 'update-location-filter', 'submit-search'])

const searchDraft = ref(props.searchQuery)

watch(
  () => props.searchQuery,
  (value) => {
    searchDraft.value = value
  },
)

function submitSearch() {
  emit('submit-search', searchDraft.value)
}
</script>

<template>
  <section class="space-y-8">
    <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <article class="hero-panel overflow-hidden rounded-[36px] p-8 text-white shadow-[0_30px_90px_rgba(104,52,32,0.22)] sm:p-10">
        <p class="text-xs font-semibold uppercase tracking-[0.35em] text-amber-100">Web Development 2 Project</p>
        <h1 class="mt-4 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">
          Restaurant Reservation and Menu Management System
        </h1>
        <p class="mt-5 max-w-2xl text-base leading-7 text-amber-50/90">
          Visitors can browse venues, explore menus, find open timeslots, and manage online reservations, while administrators handle restaurants, schedules, and bookings from one protected dashboard.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <button class="rounded-full bg-white px-5 py-3 text-sm font-semibold text-stone-900 transition hover:bg-amber-100" @click="$emit('navigate', 'restaurant', featuredRestaurants[0]?.id || appState.restaurants[0]?.id)">
            Explore restaurants
          </button>
          <button class="rounded-full border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10" @click="$emit('navigate', appState.currentUser ? 'reservations' : 'auth')">
            {{ appState.currentUser ? 'Open dashboard' : 'Create account' }}
          </button>
        </div>
      </article>

      <aside class="glass-panel rounded-[32px] p-6">
        <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Core capabilities</p>
        <ul class="mt-5 space-y-4 text-sm leading-6 text-stone-700">
          <li>Customer registration and secure sign-in flow with token-aware backend requests.</li>
          <li>Restaurant browsing, menu previews, cuisine and location filtering, and detailed profile pages.</li>
          <li>Reservation creation, editing, and cancellation with availability tracking.</li>
          <li>Administrator tools for managing restaurants, timeslots, and reservation statuses.</li>
        </ul>

        <div class="mt-8 grid grid-cols-2 gap-3">
          <div class="rounded-[22px] bg-stone-900 p-4 text-white">
            <p class="text-xs uppercase tracking-[0.2em] text-stone-300">Restaurants</p>
            <p class="mt-2 text-3xl font-semibold">{{ appState.restaurants.length }}</p>
          </div>
          <div class="rounded-[22px] bg-amber-100 p-4 text-stone-900">
            <p class="text-xs uppercase tracking-[0.2em] text-amber-900/70">Reservations</p>
            <p class="mt-2 text-3xl font-semibold">{{ appState.reservations.length }}</p>
          </div>
        </div>
      </aside>
    </div>

    <section class="glass-panel rounded-[32px] p-6">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Discover restaurants</p>
          <h2 class="mt-2 font-serif text-3xl text-stone-900">Find a restaurant that fits your plans</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
            Use the search box for names or keywords, then narrow the results by cuisine and location.
          </p>
        </div>
        <div class="grid gap-3 md:grid-cols-3">
          <form class="grid gap-2" @submit.prevent="submitSearch">
            <label class="text-sm font-medium text-stone-700" for="restaurant-search">Search by name or keyword</label>
            <div class="flex min-w-[220px] gap-2">
              <input
                id="restaurant-search"
                v-model="searchDraft"
                class="field-input"
                type="search"
                placeholder="Example: Ember, sushi, waterfront"
              />
              <button
                type="submit"
                class="rounded-[20px] bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-700"
              >
                Search
              </button>
            </div>
          </form>
          <div class="grid gap-2">
            <label class="text-sm font-medium text-stone-700" for="cuisine-filter">Filter by cuisine</label>
            <select id="cuisine-filter" :value="cuisineFilter" class="field-input" @change="$emit('update-cuisine-filter', $event.target.value)">
              <option v-for="option in cuisineOptions" :key="option" :value="option">{{ option }}</option>
            </select>
          </div>
          <div class="grid gap-2">
            <label class="text-sm font-medium text-stone-700" for="location-filter">Filter by location</label>
            <select id="location-filter" :value="locationFilter" class="field-input" @change="$emit('update-location-filter', $event.target.value)">
              <option v-for="option in locationOptions" :key="option" :value="option">{{ option }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="mt-6 grid gap-5 lg:grid-cols-3">
        <article v-for="restaurant in filteredRestaurants" :key="restaurant.id" class="restaurant-card overflow-hidden rounded-[28px] bg-white shadow-[0_20px_50px_rgba(60,40,28,0.09)]">
          <img :src="restaurant.image_url" :alt="restaurant.name" class="h-52 w-full object-cover" />
          <div class="p-5">
            <div class="flex items-center justify-between gap-3">
              <span class="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-900">{{ restaurant.heroTag }}</span>
              <span class="text-sm font-semibold text-stone-500">{{ restaurant.rating }} / 5</span>
            </div>
            <h3 class="mt-4 font-serif text-2xl text-stone-900">{{ restaurant.name }}</h3>
            <p class="mt-2 text-sm text-stone-600">{{ restaurant.cuisine }} · {{ restaurant.location }} · {{ restaurant.priceRange }}</p>
            <p class="mt-4 line-clamp-3 text-sm leading-6 text-stone-600">{{ restaurant.description }}</p>
            <div class="mt-5 flex items-center justify-between gap-3">
              <span class="text-sm text-stone-500">{{ restaurant.timeslots.length }} future timeslots</span>
              <button class="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700" @click="$emit('select-restaurant', restaurant.id)">
                View details
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  </section>
</template>
