<script setup>
defineProps({
  dashboardStats: { type: Array, required: true },
  currentUserReservations: { type: Array, required: true },
  editingReservationId: { type: [Number, String, null], default: null },
  reservationEditForm: { type: Object, required: true },
  formatDateTime: { type: Function, required: true },
  getReservationTimeslotOptions: { type: Function, required: true },
})

defineEmits([
  'navigate',
  'begin-reservation-edit',
  'cancel-reservation-edit',
  'submit-reservation-edit',
  'update-reservation-status',
])
</script>

<template>
  <section class="space-y-8">
    <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <article v-for="stat in dashboardStats" :key="stat.label" class="glass-panel rounded-[28px] p-5">
        <p class="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">{{ stat.label }}</p>
        <p class="mt-4 font-serif text-3xl text-stone-900">{{ stat.value }}</p>
      </article>
    </div>

    <section class="glass-panel rounded-[32px] p-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Customer dashboard</p>
          <h1 class="mt-2 font-serif text-3xl text-stone-900">Reservation history</h1>
        </div>
        <button class="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700" @click="$emit('navigate', 'home')">
          Book another table
        </button>
      </div>

      <div class="mt-6 space-y-4">
        <article v-for="reservation in currentUserReservations" :key="reservation.id" class="rounded-[26px] bg-white p-5 shadow-[0_12px_34px_rgba(60,40,28,0.08)]">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div class="flex flex-wrap items-center gap-3">
                <h2 class="font-serif text-2xl text-stone-900">{{ reservation.restaurantName }}</h2>
                <span class="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-stone-600">{{ reservation.code }}</span>
              </div>
              <p class="mt-3 text-sm leading-6 text-stone-600">{{ formatDateTime(reservation.datetime) }} · {{ reservation.guests }} guests</p>
              <p class="mt-2 text-sm text-stone-500">{{ reservation.notes || 'No extra notes added.' }}</p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]" :class="reservation.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : reservation.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'">
                {{ reservation.status }}
              </span>
              <button v-if="reservation.status === 'confirmed'" class="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-900" @click="$emit('begin-reservation-edit', reservation)">
                Edit
              </button>
              <button v-if="reservation.status !== 'cancelled'" class="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-900" @click="$emit('update-reservation-status', reservation.id, 'cancelled')">
                Cancel
              </button>
              <button v-if="reservation.status === 'confirmed'" class="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-900" @click="$emit('update-reservation-status', reservation.id, 'completed')">
                Mark completed
              </button>
            </div>
          </div>

          <div v-if="String(editingReservationId) === String(reservation.id)" class="mt-5 grid gap-4 rounded-[22px] bg-stone-50 p-4">
            <div class="grid gap-4 md:grid-cols-2">
              <div class="grid gap-2">
                <label class="text-sm font-medium text-stone-700" :for="`edit-timeslot-${reservation.id}`">Timeslot</label>
                <select :id="`edit-timeslot-${reservation.id}`" v-model="reservationEditForm.timeslotId" class="field-input">
                  <option value="">Choose a timeslot</option>
                  <option v-for="option in getReservationTimeslotOptions(reservation)" :key="option.id" :value="option.id">{{ option.label }}</option>
                </select>
              </div>
              <div class="grid gap-2">
                <label class="text-sm font-medium text-stone-700" :for="`edit-guests-${reservation.id}`">Guests</label>
                <input :id="`edit-guests-${reservation.id}`" v-model="reservationEditForm.guests" class="field-input" type="number" min="1" max="12" />
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button class="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700" @click="$emit('submit-reservation-edit', reservation.id)">
                Save changes
              </button>
              <button class="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('cancel-reservation-edit')">
                Cancel edit
              </button>
            </div>
          </div>
        </article>

        <article v-if="currentUserReservations.length === 0" class="rounded-[26px] border border-dashed border-stone-300 p-8 text-center text-stone-600">
          No reservations yet. Browse the restaurants and create your first booking.
        </article>
      </div>
    </section>
  </section>
</template>
