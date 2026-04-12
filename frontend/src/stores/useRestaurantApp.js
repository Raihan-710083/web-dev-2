import { computed, reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { get, post, put, del, postForm, setAuthToken } from '../utils/api.js'
import { queryClient } from '../utils/queryClient.js'
import { adminSeedUser } from '../demoData.js'
import { createAdminModule } from './restaurantApp/admin.js'
import { createCatalogModule } from './restaurantApp/catalog.js'
import {
  STORAGE_KEY,
  blankMenu,
  blankMenuItem,
  blankRestaurant,
  buildTimeslotGroups,
  createEmptyState,
  formatDate,
  formatDateTime,
  formatTime,
  nextUpcomingReservation,
  normalizeRestaurantId,
  readErrorMessage,
  readJsonResponse,
  userReservationsFor,
} from './restaurantApp/shared.js'
import { createUserModule } from './restaurantApp/user.js'

export const useRestaurantApp = defineStore('restaurantApp', () => {
  const router = useRouter()
  const route = useRoute()

  const appState = reactive(createEmptyState())
  const currentRestaurantId = ref(normalizeRestaurantId(route.params.id) ?? null)
  const runtimeMode = ref('checking')
  const authMode = ref('login')
  const isLoading = ref(false)
  const statusMessage = ref('Checking backend connection and loading restaurant data.')
  const statusTone = ref('info')
  const locationFilter = ref('All')
  const cuisineFilter = ref('All')
  const searchQuery = ref('')
  const adminEditingRestaurantId = ref(null)
  const editingReservationId = ref(null)
  const initialized = ref(false)

  const authForm = reactive({ name: '', email: '', password: '', confirmPassword: '' })
  const reservationForm = reactive({ date: '', timeslotId: '', guests: 2, notes: '' })
  const reservationEditForm = reactive({ timeslotId: '', guests: 2 })
  const adminRestaurantForm = reactive(blankRestaurant())
  const adminTimeslotForm = reactive({ restaurantId: '', date: '', time: '', availableSlots: 10 })
  const adminMenuForm = reactive(blankMenu())
  const adminMenuItemForm = reactive(blankMenuItem())

  function setStatus(message, tone = 'info') {
    statusMessage.value = message
    statusTone.value = tone
  }

  function isBackendMode() {
    return runtimeMode.value === 'backend'
  }

  function requireBackendForWrite(featureLabel) {
    if (isBackendMode()) return true

    setStatus(`${featureLabel} requires the backend API and database connection. Start the backend to use this action.`, 'warning')
    return false
  }

  function resolveCurrentView() {
    switch (route.name) {
      case 'auth':
        return 'auth'
      case 'reservations':
        return 'reservations'
      case 'admin':
        return 'admin'
      case 'restaurant':
      case 'restaurant-list':
        return 'restaurant'
      case 'home':
      default:
        return 'home'
    }
  }

  const currentView = computed(() => resolveCurrentView())
  const currentRestaurant = computed(() => appState.restaurants.find((restaurant) => restaurant.id === currentRestaurantId.value) ?? null)
  const currentRestaurantGroups = computed(() => (currentRestaurant.value ? buildTimeslotGroups(currentRestaurant.value) : []))
  const currentRestaurantOptions = computed(() =>
    currentRestaurantGroups.value.flatMap((group) =>
      group.slots.map((slot) => ({
        id: String(slot.id),
        label: `${formatDate(group.date)} · ${formatTime(slot.time)} · ${slot.availableSlots} seats`,
      })),
    ),
  )
  const currentUserReservations = computed(() => (appState.currentUser ? userReservationsFor(appState.reservations, appState.currentUser.id) : []))
  const isAdmin = computed(() => appState.currentUser?.role === 'admin')
  const cuisineOptions = computed(() => ['All', ...new Set(appState.restaurants.map((restaurant) => restaurant.cuisine))])
  const locationOptions = computed(() => ['All', ...new Set(appState.restaurants.map((restaurant) => restaurant.location))])
  const filteredRestaurants = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return appState.restaurants.filter((restaurant) => {
      const matchesQuery =
        query.length === 0 ||
        [restaurant.name, restaurant.description, restaurant.location, restaurant.cuisine].join(' ').toLowerCase().includes(query)

      return (
        matchesQuery &&
        (cuisineFilter.value === 'All' || restaurant.cuisine === cuisineFilter.value) &&
        (locationFilter.value === 'All' || restaurant.location === locationFilter.value)
      )
    })
  })
  const featuredRestaurants = computed(() => filteredRestaurants.value.slice(0, 3))
  const adminMenuOptions = computed(() => {
    const restaurantId = Number(adminMenuItemForm.restaurantId)
    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === restaurantId)
    return restaurant?.menuSections ?? []
  })
  const dashboardStats = computed(() => {
    if (!appState.currentUser) return []
    const reservations = currentUserReservations.value
    const nextBooking = nextUpcomingReservation(reservations)
    return [
      { label: 'Upcoming bookings', value: reservations.filter((reservation) => reservation.status !== 'cancelled' && new Date(reservation.datetime) >= new Date()).length },
      { label: 'Completed visits', value: reservations.filter((reservation) => reservation.status === 'completed').length },
      { label: 'Saved favorites', value: appState.restaurants.length },
      { label: 'Next booking', value: nextBooking ? formatDateTime(nextBooking.datetime) : 'None scheduled' },
    ]
  })
  const adminStats = computed(() => [
    { label: 'Restaurants', value: appState.restaurants.length },
    { label: 'Active timeslots', value: appState.restaurants.reduce((total, restaurant) => total + restaurant.timeslots.length, 0) },
    { label: 'Reservations', value: appState.reservations.filter((reservation) => reservation.status !== 'cancelled').length },
    { label: 'Registered users', value: appState.users.filter((user) => user.role === 'user').length },
  ])

  function navigate(view, restaurantId = null, replace = false) {
    const normalizedRestaurantId = normalizeRestaurantId(restaurantId)
    if (normalizedRestaurantId !== null) currentRestaurantId.value = normalizedRestaurantId

    const target =
      view === 'restaurant'
        ? normalizedRestaurantId ?? currentRestaurantId.value
          ? { name: 'restaurant', params: { id: String(normalizedRestaurantId ?? currentRestaurantId.value) } }
          : { name: 'restaurant-list' }
        : view === 'reservations'
          ? { name: 'reservations' }
          : view === 'admin'
            ? { name: 'admin' }
            : view === 'auth'
              ? { name: 'auth' }
              : { name: 'home' }

    router[replace ? 'replace' : 'push'](target)
  }

  function syncRouteState() {
    const nextView = currentView.value
    const routeRestaurantId = normalizeRestaurantId(route.params.id)

    if (nextView === 'restaurant' && routeRestaurantId !== null) {
      currentRestaurantId.value = routeRestaurantId
    } else if (nextView === 'restaurant' && !currentRestaurant.value && appState.restaurants.length > 0) {
      currentRestaurantId.value = appState.restaurants[0].id
    }

    if (nextView === 'admin' && !isAdmin.value) {
      navigate(appState.currentUser ? 'home' : 'auth', null, true)
      return
    }

    if (nextView === 'reservations' && !appState.currentUser) {
      navigate('auth', null, true)
    }
  }

  const ctx = {
    STORAGE_KEY,
    adminSeedUser,
    adminEditingRestaurantId,
    adminMenuForm,
    adminMenuItemForm,
    adminRestaurantForm,
    adminTimeslotForm,
    appState,
    authForm,
    authMode,
    blankMenu,
    blankMenuItem,
    blankRestaurant,
    cuisineFilter,
    currentRestaurant,
    currentRestaurantId,
    currentView,
    del,
    editingReservationId,
    get,
    isAdmin,
    isLoading,
    locationFilter,
    navigate,
    post,
    postForm,
    put,
    queryClient,
    readErrorMessage: null,
    readJsonResponse: null,
    requireBackendForWrite,
    reservationEditForm,
    reservationForm,
    runtimeMode,
    searchQuery,
    setAuthToken,
    setStatus,
  }

  const catalog = createCatalogModule({
    ...ctx,
    readErrorMessage,
    readJsonResponse,
  })
  Object.assign(ctx, catalog)

  const user = createUserModule(ctx)
  Object.assign(ctx, user)

  const admin = createAdminModule(ctx)
  Object.assign(ctx, admin)

  function statusClass(tone) {
    return {
      info: 'border-sand-200 bg-white/80 text-stone-700',
      success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      warning: 'border-amber-200 bg-amber-50 text-amber-900',
      error: 'border-rose-200 bg-rose-50 text-rose-900',
    }[tone]
  }

  watch(() => [appState.restaurants, appState.reservations, appState.users, appState.currentUser, appState.token, appState.nextIds], catalog.saveState, { deep: true })
  watch(() => route.fullPath, syncRouteState, { immediate: true })
  watch(() => [appState.currentUser?.id, appState.currentUser?.role, appState.restaurants.length], syncRouteState)
  watch(
    () => currentView.value,
    async (view) => {
      if (view === 'admin' && isAdmin.value) {
        await catalog.hydrateRestaurants({ force: true, adminFullCatalog: true })
      }
    },
  )

  async function initialize() {
    if (initialized.value) return
    initialized.value = true
    catalog.loadPersistedState()
    if (appState.currentUser?.email === adminSeedUser.email && !appState.currentUser.name) appState.currentUser.name = adminSeedUser.name
    await Promise.allSettled([catalog.hydrateRestaurants(), catalog.hydrateCurrentUser()])
    await Promise.allSettled([catalog.hydrateUsers(), catalog.hydrateReservations()])
    syncRouteState()
  }

  return {
    appState,
    currentView,
    currentRestaurantId,
    authMode,
    isLoading,
    statusMessage,
    statusTone,
    runtimeMode,
    locationFilter,
    cuisineFilter,
    searchQuery,
    authForm,
    reservationForm,
    reservationEditForm,
    adminRestaurantForm,
    adminTimeslotForm,
    adminMenuForm,
    adminMenuItemForm,
    adminEditingRestaurantId,
    editingReservationId,
    cuisineOptions,
    locationOptions,
    filteredRestaurants,
    featuredRestaurants,
    currentRestaurant,
    currentRestaurantGroups,
    currentRestaurantOptions,
    currentUserReservations,
    isAdmin,
    adminMenuOptions,
    dashboardStats,
    adminStats,
    applyRestaurantFilters: catalog.applyRestaurantFilters,
    setSearchQuery: catalog.setSearchQuery,
    setCuisineFilter: catalog.setCuisineFilter,
    setLocationFilter: catalog.setLocationFilter,
    submitRestaurantSearch: catalog.submitRestaurantSearch,
    initialize,
    navigate,
    setAuthMode: user.setAuthMode,
    selectRestaurant: user.selectRestaurant,
    beginReservationEdit: user.beginReservationEdit,
    submitAuth: user.submitAuth,
    logout: user.logout,
    createReservation: user.createReservation,
    updateReservationStatus: user.updateReservationStatus,
    submitReservationEdit: user.submitReservationEdit,
    resetReservationEditForm: user.resetReservationEditForm,
    beginEditRestaurant: admin.beginEditRestaurant,
    uploadRestaurantImage: admin.uploadRestaurantImage,
    resetAdminRestaurantForm: admin.resetAdminRestaurantForm,
    cancelAdminRestaurantEdit: admin.cancelAdminRestaurantEdit,
    resetAdminTimeslotForm: admin.resetAdminTimeslotForm,
    resetAdminMenuForm: admin.resetAdminMenuForm,
    resetAdminMenuItemForm: admin.resetAdminMenuItemForm,
    submitRestaurantForm: admin.submitRestaurantForm,
    deleteRestaurant: admin.deleteRestaurant,
    addTimeslot: admin.addTimeslot,
    submitMenuForm: admin.submitMenuForm,
    deleteMenu: admin.deleteMenu,
    submitMenuItemForm: admin.submitMenuItemForm,
    deleteMenuItem: admin.deleteMenuItem,
    formatDate,
    formatTime,
    formatDateTime,
    getReservationTimeslotOptions: user.getReservationTimeslotOptions,
    statusClass,
  }
})
