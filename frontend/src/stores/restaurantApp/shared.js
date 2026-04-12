import { createSeedState } from '../../demoData.js'

export const STORAGE_KEY = 'restaurant-reservation-system-state'
export const RESERVATION_SYNC_KEYS = ['list:/reservations', 'list:/restaurants', 'list:/timeslots']
export const RESTAURANT_SYNC_KEYS = ['list:/restaurants']
export const MENU_SYNC_KEYS = ['list:/restaurants', 'list:/menus']
export const MENU_ITEM_SYNC_KEYS = ['list:/restaurants', 'list:/menu-items']
export const FULL_CATALOG_SYNC_KEYS = ['list:/restaurants', 'list:/reservations', 'list:/timeslots', 'list:/menus', 'list:/menu-items']

export function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function createEmptyState() {
  const seed = createSeedState()
  return {
    restaurants: [],
    reservations: [],
    users: seed.users,
    currentUser: null,
    token: null,
    nextIds: clone(seed.nextIds),
  }
}

export function blankRestaurant() {
  return {
    name: '',
    cuisine: '',
    location: '',
    contact: '',
    image_url: '',
    heroTag: '',
    priceRange: '',
    description: '',
  }
}

export function blankMenu() {
  return {
    restaurantId: '',
    name: '',
  }
}

export function blankMenuItem() {
  return {
    restaurantId: '',
    menuId: '',
    name: '',
    description: '',
    price: '',
  }
}

export function normalizeRestaurantId(value) {
  if (value && typeof value === 'object' && 'value' in value) {
    return normalizeRestaurantId(value.value)
  }

  if (value === null || value === undefined || value === '') {
    return null
  }

  const parsed = Number(value)
  return Number.isNaN(parsed) ? value : parsed
}

export function normalizeNumericId(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function mergeUsersWithSeedUsers(users = [], seedUsers = []) {
  const byEmail = new Map()

  seedUsers.forEach((user) => {
    if (user?.email) byEmail.set(user.email, clone(user))
  })

  users.forEach((user) => {
    if (user?.email) byEmail.set(user.email, clone(user))
  })

  return Array.from(byEmail.values())
}

export async function readResponseText(response, timeoutMs = 2000) {
  return await Promise.race([
    response.text(),
    new Promise((_, reject) => {
      globalThis.setTimeout(() => {
        const error = new Error(`Response parsing timed out after ${timeoutMs}ms`)
        error.name = 'TimeoutError'
        reject(error)
      }, timeoutMs)
    }),
  ])
}

export async function readJsonResponse(response, fallbackValue = null) {
  try {
    const text = await readResponseText(response)
    return text ? JSON.parse(text) : fallbackValue
  } catch {
    return fallbackValue
  }
}

export async function readErrorMessage(response, fallbackMessage) {
  try {
    const payload = await readJsonResponse(response)
    return payload?.error || fallbackMessage
  } catch {
    return fallbackMessage
  }
}

export function fallbackRestaurantPresentation(restaurant) {
  return {
    ...restaurant,
    heroTag: restaurant.heroTag || restaurant.cuisine || 'TableTrail venue',
    priceRange: restaurant.priceRange || 'See venue details',
    menuSections: Array.isArray(restaurant.menuSections) ? restaurant.menuSections : [],
    timeslots: Array.isArray(restaurant.timeslots) ? restaurant.timeslots : [],
    gallery: Array.isArray(restaurant.gallery) && restaurant.gallery.length > 0 ? restaurant.gallery : [restaurant.image_url].filter(Boolean),
    rating: restaurant.rating || '4.7',
  }
}

export function buildRestaurantMap(restaurants) {
  return new Map(restaurants.map((restaurant) => [Number(restaurant.id), restaurant]))
}

export function buildTimeslotMap(restaurants) {
  return new Map(
    restaurants.flatMap((restaurant) =>
      (restaurant.timeslots ?? []).map((slot) => [Number(slot.id), { ...slot, restaurantId: Number(restaurant.id) }]),
    ),
  )
}

export function normalizeTimeslot(slot) {
  return {
    id: Number(slot.id),
    date: slot.date,
    time: String(slot.time || '').slice(0, 5),
    availableSlots: Number(slot.available_slots ?? slot.availableSlots ?? 0),
  }
}

export function normalizeMenuItem(item) {
  return {
    id: Number(item.id),
    name: item.name,
    description: item.description,
    price: Number(item.price).toFixed(2),
  }
}

export function normalizeReservation(reservation, restaurantById, timeslotById) {
  const restaurantId = Number(reservation.restaurant_id ?? reservation.restaurantId)
  const timeslotId = Number(reservation.timeslot_id ?? reservation.timeslotId)
  const guests = Number(reservation.guests ?? 1)
  const timeslot = timeslotById.get(timeslotId)
  const restaurant = restaurantById.get(restaurantId)

  return {
    id: Number(reservation.id),
    code: reservation.code || `RSV-${String(reservation.id).padStart(4, '0')}`,
    userId: Number(reservation.user_id ?? reservation.userId),
    restaurantId,
    restaurantName: restaurant?.name || `Restaurant #${restaurantId}`,
    timeslotId,
    guests,
    status: reservation.status || 'confirmed',
    notes: reservation.notes || '',
    datetime: timeslot ? `${timeslot.date}T${timeslot.time}` : '',
    createdAt: reservation.created_at || reservation.createdAt || new Date().toISOString(),
  }
}

export function createNormalizedReservationRecord(reservation, restaurants) {
  return normalizeReservation(reservation, buildRestaurantMap(restaurants), buildTimeslotMap(restaurants))
}

export function isUpcomingTimeslot(slot) {
  if (!slot?.date || !slot?.time) return false

  const normalizedTime = String(slot.time).length === 5 ? `${slot.time}:00` : String(slot.time)
  const slotDate = new Date(`${slot.date}T${normalizedTime}`)

  if (Number.isNaN(slotDate.getTime())) return false
  return slotDate.getTime() > Date.now()
}

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-US', options).format(new Date(value))
}

export function formatTime(value) {
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(`2026-01-01T${value}`))
}

export function formatDateTime(value) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export function buildTimeslotGroups(restaurant) {
  const grouped = new Map()
  restaurant.timeslots.filter(isUpcomingTimeslot).forEach((slot) => {
    const entries = grouped.get(slot.date) ?? []
    entries.push(slot)
    grouped.set(slot.date, entries)
  })
  return Array.from(grouped.entries()).map(([date, slots]) => ({
    date,
    slots: slots.sort((left, right) => left.time.localeCompare(right.time)),
  }))
}

export function userReservationsFor(reservations, userId) {
  return reservations.filter((reservation) => reservation.userId === userId)
}

export function nextUpcomingReservation(reservations) {
  return reservations
    .filter((reservation) => reservation.status !== 'cancelled')
    .sort((left, right) => new Date(left.datetime) - new Date(right.datetime))[0]
}
