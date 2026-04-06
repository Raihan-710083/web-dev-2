<script setup>
defineProps({
  adminStats: { type: Array, required: true },
  appState: { type: Object, required: true },
  adminEditingRestaurantId: { type: [Number, String, null], default: null },
  adminRestaurantForm: { type: Object, required: true },
  adminTimeslotForm: { type: Object, required: true },
  formatDateTime: { type: Function, required: true },
})

defineEmits([
  'reset-admin-restaurant-form',
  'submit-restaurant-form',
  'begin-edit-restaurant',
  'delete-restaurant',
  'add-timeslot',
  'update-reservation-status',
])
</script>

<template>
  <section class="space-y-8">
    <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <article v-for="stat in adminStats" :key="stat.label" class="glass-panel rounded-[28px] p-5">
        <p class="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">{{ stat.label }}</p>
        <p class="mt-4 font-serif text-3xl text-stone-900">{{ stat.value }}</p>
      </article>
    </div>

    <div class="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <section class="glass-panel rounded-[32px] p-6">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Admin tools</p>
            <h1 class="mt-2 font-serif text-3xl text-stone-900">{{ adminEditingRestaurantId ? 'Edit restaurant' : 'Add restaurant' }}</h1>
          </div>
          <button v-if="adminEditingRestaurantId" class="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('reset-admin-restaurant-form')">
            Cancel edit
          </button>
        </div>

        <div class="mt-5 grid gap-4">
          <input v-model="adminRestaurantForm.name" class="field-input" type="text" placeholder="Restaurant name" />
          <div class="grid gap-4 md:grid-cols-2">
            <input v-model="adminRestaurantForm.cuisine" class="field-input" type="text" placeholder="Cuisine type" />
            <input v-model="adminRestaurantForm.location" class="field-input" type="text" placeholder="Location" />
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            <input v-model="adminRestaurantForm.contact" class="field-input" type="text" placeholder="Contact details" />
            <input v-model="adminRestaurantForm.priceRange" class="field-input" type="text" placeholder="Price range" />
          </div>
          <input v-model="adminRestaurantForm.heroTag" class="field-input" type="text" placeholder="Short tag line" />
          <input v-model="adminRestaurantForm.image_url" class="field-input" type="url" placeholder="Image URL" />
          <textarea v-model="adminRestaurantForm.description" class="field-input min-h-[140px]" placeholder="Description"></textarea>
          <button class="rounded-[20px] bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700" @click="$emit('submit-restaurant-form')">
            {{ adminEditingRestaurantId ? 'Save restaurant changes' : 'Create restaurant' }}
          </button>
        </div>
      </section>

      <section class="space-y-6">
        <section class="glass-panel rounded-[32px] p-6">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Timeslot management</p>
          <h2 class="mt-2 font-serif text-3xl text-stone-900">Create a reservation slot</h2>
          <div class="mt-5 grid gap-4 md:grid-cols-2">
            <select v-model="adminTimeslotForm.restaurantId" class="field-input">
              <option value="">Choose restaurant</option>
              <option v-for="restaurant in appState.restaurants" :key="restaurant.id" :value="String(restaurant.id)">{{ restaurant.name }}</option>
            </select>
            <input v-model="adminTimeslotForm.date" class="field-input" type="date" />
            <input v-model="adminTimeslotForm.time" class="field-input" type="time" />
            <input v-model="adminTimeslotForm.availableSlots" class="field-input" type="number" min="1" max="40" />
          </div>
          <button class="mt-4 rounded-[20px] bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400" @click="$emit('add-timeslot')">
            Add timeslot
          </button>
        </section>

        <section class="glass-panel rounded-[32px] p-6">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Restaurant list</p>
          <div class="mt-5 space-y-4">
            <article v-for="restaurant in appState.restaurants" :key="restaurant.id" class="rounded-[24px] bg-white p-4 shadow-[0_12px_34px_rgba(60,40,28,0.08)]">
              <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h3 class="font-serif text-2xl text-stone-900">{{ restaurant.name }}</h3>
                  <p class="mt-2 text-sm text-stone-600">{{ restaurant.cuisine }} · {{ restaurant.location }}</p>
                  <p class="mt-2 text-sm text-stone-500">{{ restaurant.timeslots.length }} timeslots available</p>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button class="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('begin-edit-restaurant', restaurant)">Edit</button>
                  <button class="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50" @click="$emit('delete-restaurant', restaurant.id)">Delete</button>
                </div>
              </div>
            </article>
          </div>
        </section>
      </section>
    </div>

    <section class="glass-panel rounded-[32px] p-6">
      <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Reservation oversight</p>
      <h2 class="mt-2 font-serif text-3xl text-stone-900">Customer reservations</h2>
      <div class="mt-6 overflow-x-auto">
        <table class="min-w-full text-left text-sm text-stone-700">
          <thead class="text-xs uppercase tracking-[0.2em] text-stone-500">
            <tr>
              <th class="pb-3 pr-4">Code</th>
              <th class="pb-3 pr-4">Restaurant</th>
              <th class="pb-3 pr-4">Date</th>
              <th class="pb-3 pr-4">Guests</th>
              <th class="pb-3 pr-4">Status</th>
              <th class="pb-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="reservation in appState.reservations" :key="reservation.id" class="border-t border-stone-200/70">
              <td class="py-4 pr-4 font-semibold text-stone-900">{{ reservation.code }}</td>
              <td class="py-4 pr-4">{{ reservation.restaurantName }}</td>
              <td class="py-4 pr-4">{{ formatDateTime(reservation.datetime) }}</td>
              <td class="py-4 pr-4">{{ reservation.guests }}</td>
              <td class="py-4 pr-4 capitalize">{{ reservation.status }}</td>
              <td class="py-4">
                <div class="flex flex-wrap gap-2">
                  <button class="rounded-full border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('update-reservation-status', reservation.id, 'confirmed')">Confirm</button>
                  <button class="rounded-full border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('update-reservation-status', reservation.id, 'completed')">Complete</button>
                  <button class="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50" @click="$emit('update-reservation-status', reservation.id, 'cancelled')">Cancel</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>
