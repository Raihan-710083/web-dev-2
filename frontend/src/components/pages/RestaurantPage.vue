<script setup>
defineProps({
  currentRestaurant: { type: Object, required: true },
  currentRestaurantGroups: { type: Array, required: true },
  currentRestaurantOptions: { type: Array, required: true },
  reservationForm: { type: Object, required: true },
  formatDate: { type: Function, required: true },
  formatTime: { type: Function, required: true },
})

defineEmits(['create-reservation'])
</script>

<template>
  <section class="space-y-8">
    <article class="overflow-hidden rounded-[36px] bg-stone-900 text-white shadow-[0_30px_90px_rgba(32,20,12,0.28)]">
      <div class="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
        <div class="p-8 sm:p-10">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">{{ currentRestaurant.heroTag }}</p>
          <h1 class="mt-4 font-serif text-4xl sm:text-5xl">{{ currentRestaurant.name }}</h1>
          <p class="mt-4 max-w-2xl text-base leading-7 text-stone-200">{{ currentRestaurant.description }}</p>
          <div class="mt-6 flex flex-wrap gap-3 text-sm text-stone-100">
            <span class="rounded-full border border-white/15 px-4 py-2">{{ currentRestaurant.cuisine }}</span>
            <span class="rounded-full border border-white/15 px-4 py-2">{{ currentRestaurant.location }}</span>
            <span class="rounded-full border border-white/15 px-4 py-2">{{ currentRestaurant.contact }}</span>
          </div>
        </div>
        <img :src="currentRestaurant.image_url" :alt="currentRestaurant.name" class="h-72 w-full object-cover sm:h-80 lg:h-full lg:max-h-[420px]" />
      </div>
    </article>

    <div class="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <section class="glass-panel rounded-[32px] p-6">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Menu management preview</p>
            <h2 class="mt-2 font-serif text-3xl text-stone-900">Restaurant menu</h2>
          </div>
          <p class="text-sm text-stone-500">Responsive card layout built from reusable Vue components.</p>
        </div>

        <div class="mt-6 space-y-6">
          <section v-for="section in currentRestaurant.menuSections" :key="section.title" class="rounded-[24px] bg-white p-5 shadow-[0_12px_34px_rgba(60,40,28,0.08)]">
            <div class="flex items-center justify-between gap-3">
              <h3 class="font-serif text-2xl text-stone-900">{{ section.title }}</h3>
              <span class="text-sm text-stone-500">{{ section.items.length }} items</span>
            </div>
            <div class="mt-5 grid gap-4 md:grid-cols-2">
              <article v-for="item in section.items" :key="item.name" class="rounded-[22px] border border-stone-100 bg-stone-50/80 p-4">
                <div class="flex items-start justify-between gap-3">
                  <h4 class="text-lg font-semibold text-stone-900">{{ item.name }}</h4>
                  <span class="text-base font-semibold text-amber-900">€{{ item.price }}</span>
                </div>
                <p class="mt-2 text-sm leading-6 text-stone-600">{{ item.description }}</p>
              </article>
            </div>
          </section>
        </div>
      </section>

      <aside class="space-y-6">
        <section class="glass-panel rounded-[32px] p-6">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Reservations</p>
          <h2 class="mt-2 font-serif text-3xl text-stone-900">Available timeslots</h2>
          <div class="mt-5 space-y-4">
            <section v-for="group in currentRestaurantGroups" :key="group.date" class="rounded-[24px] bg-white p-4 shadow-[0_12px_34px_rgba(60,40,28,0.08)]">
              <div class="flex items-center justify-between gap-3">
                <h3 class="text-lg font-semibold text-stone-900">{{ formatDate(group.date) }}</h3>
                <span class="text-xs uppercase tracking-[0.2em] text-stone-400">{{ group.slots.length }} slots</span>
              </div>
              <div class="mt-4 flex flex-wrap gap-2">
                <button
                  v-for="slot in group.slots"
                  :key="slot.id"
                  class="rounded-full border px-4 py-2 text-sm font-semibold transition"
                  :class="String(reservationForm.timeslotId) === String(slot.id) ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-900 hover:bg-stone-100'"
                  @click="reservationForm.date = slot.date; reservationForm.timeslotId = String(slot.id)"
                >
                  {{ formatTime(slot.time) }} · {{ slot.availableSlots }} seats
                </button>
              </div>
            </section>
            <article v-if="currentRestaurantGroups.length === 0" class="rounded-[24px] border border-dashed border-stone-300 bg-white/70 p-5 text-sm leading-6 text-stone-600">
              No future booking times are available for this restaurant right now. Please choose another restaurant or add a new future timeslot from the admin panel.
            </article>
          </div>
        </section>

        <section class="glass-panel rounded-[32px] p-6">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Book a table</p>
          <h2 class="mt-2 font-serif text-3xl text-stone-900">Reservation form</h2>
          <div class="mt-5 grid gap-4">
            <div class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="reservation-date">Date</label>
              <input id="reservation-date" v-model="reservationForm.date" class="field-input" type="date" />
            </div>
            <div class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="reservation-timeslot">Timeslot</label>
              <select id="reservation-timeslot" v-model="reservationForm.timeslotId" class="field-input" :disabled="currentRestaurantOptions.length === 0">
                <option value="">{{ currentRestaurantOptions.length === 0 ? 'No future timeslots available' : 'Select a timeslot' }}</option>
                <option v-for="option in currentRestaurantOptions" :key="option.id" :value="option.id">{{ option.label }}</option>
              </select>
            </div>
            <div class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="reservation-guests">Number of guests</label>
              <input id="reservation-guests" v-model="reservationForm.guests" class="field-input" type="number" min="1" max="12" />
            </div>
            <div class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="reservation-notes">Special notes</label>
              <textarea id="reservation-notes" v-model="reservationForm.notes" class="field-input min-h-[110px]" placeholder="Accessibility, celebration notes, or seating preference"></textarea>
            </div>
            <button
              class="rounded-[20px] bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="currentRestaurantOptions.length === 0"
              @click="$emit('create-reservation')"
            >
              Confirm reservation
            </button>
          </div>
        </section>
      </aside>
    </div>
  </section>
</template>
