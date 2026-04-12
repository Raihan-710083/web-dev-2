<script setup>
defineProps({
  adminStats: { type: Array, required: true },
  appState: { type: Object, required: true },
  adminEditingRestaurantId: { type: [Number, String, null], default: null },
  adminRestaurantForm: { type: Object, required: true },
  adminTimeslotForm: { type: Object, required: true },
  adminMenuForm: { type: Object, required: true },
  adminMenuItemForm: { type: Object, required: true },
  adminMenuOptions: { type: Array, required: true },
  formatDateTime: { type: Function, required: true },
})

const emit = defineEmits([
  'reset-admin-restaurant-form',
  'cancel-admin-restaurant-edit',
  'reset-admin-timeslot-form',
  'reset-admin-menu-form',
  'reset-admin-menu-item-form',
  'submit-restaurant-form',
  'begin-edit-restaurant',
  'upload-restaurant-image',
  'delete-restaurant',
  'add-timeslot',
  'submit-menu-form',
  'delete-menu',
  'submit-menu-item-form',
  'delete-menu-item',
  'update-reservation-status',
])

function onRestaurantImageChange(event) {
  const [file] = event.target.files ?? []
  if (file) {
    emit('upload-restaurant-image', file)
  }
  event.target.value = ''
}

function confirmRestaurantDelete(restaurantId, restaurantName) {
  if (window.confirm(`Delete ${restaurantName}? This will also remove its menus, timeslots, and related reservations.`)) {
    emit('delete-restaurant', restaurantId)
  }
}

function confirmMenuItemDelete(restaurantId, menuId, itemId, itemName) {
  if (window.confirm(`Delete menu item "${itemName}"?`)) {
    emit('delete-menu-item', restaurantId, menuId, itemId)
  }
}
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
            <p class="mt-2 text-sm text-stone-500">
              {{ adminEditingRestaurantId ? 'You are editing an existing restaurant. Cancel edit to return to a blank form.' : 'Fill in the form below to add a new restaurant to the platform.' }}
            </p>
          </div>
          <button v-if="adminEditingRestaurantId" class="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('cancel-admin-restaurant-edit')">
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
          <div class="grid gap-3">
            <label class="text-sm font-medium text-stone-700" for="restaurant-image-upload">Restaurant image</label>
            <input id="restaurant-image-upload" class="field-input file:mr-4 file:rounded-full file:border-0 file:bg-stone-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-stone-700" type="file" accept="image/png,image/jpeg,image/webp,image/gif" @change="onRestaurantImageChange" />
            <p class="text-xs text-stone-500">Choose an image from your computer. The uploaded image will be saved and linked automatically.</p>
            <div v-if="adminRestaurantForm.image_url" class="overflow-hidden rounded-[24px] border border-stone-200 bg-stone-50">
              <img :src="adminRestaurantForm.image_url" alt="Restaurant preview" class="h-44 w-full object-cover" />
            </div>
          </div>
          <textarea v-model="adminRestaurantForm.description" class="field-input min-h-[140px]" placeholder="Description"></textarea>
          <div class="flex flex-wrap gap-3">
            <button class="rounded-[20px] bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700" @click="$emit('submit-restaurant-form')">
              {{ adminEditingRestaurantId ? 'Save restaurant changes' : 'Create restaurant' }}
            </button>
            <button class="rounded-[20px] border border-stone-200 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit(adminEditingRestaurantId ? 'cancel-admin-restaurant-edit' : 'reset-admin-restaurant-form')">
              {{ adminEditingRestaurantId ? 'Cancel edit' : 'Clear form' }}
            </button>
          </div>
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
          <div class="mt-4 flex flex-wrap gap-3">
            <button class="rounded-[20px] bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400" @click="$emit('add-timeslot')">
              Add timeslot
            </button>
            <button class="rounded-[20px] border border-stone-200 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('reset-admin-timeslot-form')">
              Clear form
            </button>
          </div>
        </section>

        <section class="glass-panel rounded-[32px] p-6">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Menu management</p>
          <h2 class="mt-2 font-serif text-3xl text-stone-900">Create menus and menu items</h2>

          <div class="mt-5 grid gap-4">
            <div class="grid gap-4 md:grid-cols-2">
              <select v-model="adminMenuForm.restaurantId" class="field-input">
                <option value="">Choose restaurant for menu</option>
                <option v-for="restaurant in appState.restaurants" :key="restaurant.id" :value="String(restaurant.id)">{{ restaurant.name }}</option>
              </select>
              <input v-model="adminMenuForm.name" class="field-input" type="text" placeholder="Menu name" />
            </div>
            <button class="rounded-[20px] bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700" @click="$emit('submit-menu-form')">
              Create menu
            </button>
            <button class="rounded-[20px] border border-stone-200 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('reset-admin-menu-form')">
              Clear form
            </button>
          </div>

          <div class="mt-8 grid gap-4">
            <div class="grid gap-4 md:grid-cols-2">
              <select v-model="adminMenuItemForm.restaurantId" class="field-input">
                <option value="">Choose restaurant for item</option>
                <option v-for="restaurant in appState.restaurants" :key="restaurant.id" :value="String(restaurant.id)">{{ restaurant.name }}</option>
              </select>
              <select v-model="adminMenuItemForm.menuId" class="field-input">
                <option value="">Choose menu</option>
                <option v-for="menu in adminMenuOptions" :key="menu.id" :value="String(menu.id)">{{ menu.title }}</option>
              </select>
            </div>
            <input v-model="adminMenuItemForm.name" class="field-input" type="text" placeholder="Menu item name" />
            <textarea v-model="adminMenuItemForm.description" class="field-input min-h-[110px]" placeholder="Menu item description"></textarea>
            <input v-model="adminMenuItemForm.price" class="field-input" type="number" min="0.01" step="0.01" placeholder="Price" />
            <div class="flex flex-wrap gap-3">
              <button class="rounded-[20px] bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400" @click="$emit('submit-menu-item-form')">
                Add menu item
              </button>
              <button class="rounded-[20px] border border-stone-200 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-900" @click="$emit('reset-admin-menu-item-form')">
                Clear form
              </button>
            </div>
          </div>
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
                  <button class="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50" @click="confirmRestaurantDelete(restaurant.id, restaurant.name)">Delete</button>
                </div>
              </div>

              <div class="mt-5 space-y-3" v-if="restaurant.menuSections?.length">
                <section v-for="menu in restaurant.menuSections" :key="menu.id || menu.title" class="rounded-[20px] border border-stone-100 bg-stone-50/80 p-4">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 class="font-semibold text-stone-900">{{ menu.title }}</h4>
                      <p class="mt-1 text-xs uppercase tracking-[0.18em] text-stone-500">{{ menu.items?.length || 0 }} items</p>
                    </div>
                    <button class="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50" @click="$emit('delete-menu', restaurant.id, menu.id)">
                      Delete menu
                    </button>
                  </div>

                  <div class="mt-3 space-y-2" v-if="menu.items?.length">
                    <article v-for="item in menu.items" :key="item.id || item.name" class="flex flex-col gap-3 rounded-[18px] bg-white p-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p class="font-medium text-stone-900">{{ item.name }}</p>
                        <p class="mt-1 text-sm text-stone-600">{{ item.description }}</p>
                        <p class="mt-2 text-sm font-semibold text-amber-900">€{{ item.price }}</p>
                      </div>
                      <button class="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50" @click="confirmMenuItemDelete(restaurant.id, menu.id, item.id, item.name)">
                        Delete item
                      </button>
                    </article>
                  </div>
                </section>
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
              <td class="py-4 pr-4">
                <span
                  class="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]"
                  :class="reservation.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : reservation.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'"
                >
                  {{ reservation.status }}
                </span>
              </td>
              <td class="py-4">
                <div class="flex flex-wrap gap-2">
                  <button class="rounded-full px-3 py-2 text-xs font-semibold transition" :class="reservation.status === 'confirmed' ? 'border border-emerald-300 bg-emerald-50 text-emerald-800' : 'border border-stone-200 text-stone-700 hover:border-stone-900'" @click="$emit('update-reservation-status', reservation.id, 'confirmed')">Confirm</button>
                  <button class="rounded-full px-3 py-2 text-xs font-semibold transition" :class="reservation.status === 'completed' ? 'border border-amber-300 bg-amber-50 text-amber-900' : 'border border-stone-200 text-stone-700 hover:border-stone-900'" @click="$emit('update-reservation-status', reservation.id, 'completed')">Complete</button>
                  <button class="rounded-full px-3 py-2 text-xs font-semibold transition" :class="reservation.status === 'cancelled' ? 'border border-rose-300 bg-rose-50 text-rose-800' : 'border border-rose-200 text-rose-700 hover:bg-rose-50'" @click="$emit('update-reservation-status', reservation.id, 'cancelled')">Cancel</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>
