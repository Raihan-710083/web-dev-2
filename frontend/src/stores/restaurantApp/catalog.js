import { createSeedState } from '../../demoData.js'
import {
  buildRestaurantMap,
  buildTimeslotMap,
  fallbackRestaurantPresentation,
  mergeUsersWithSeedUsers,
  normalizeMenuItem,
  normalizeReservation,
  normalizeTimeslot,
} from './shared.js'

export function createCatalogModule(ctx) {
  const {
    appState,
    currentRestaurant,
    currentRestaurantId,
    cuisineFilter,
    locationFilter,
    searchQuery,
    runtimeMode,
    currentView,
    isAdmin,
    setStatus,
    readErrorMessage,
    readJsonResponse,
    get,
    queryClient,
    setAuthToken,
  } = ctx

  function invalidateApiCache(matchers = []) {
    queryClient.invalidate(matchers)
  }

  async function ensureSuccessfulResponse(response, fallbackMessage) {
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, fallbackMessage))
    }

    return response
  }

  async function readSuccessfulJson(response, fallbackMessage, fallbackValue = {}) {
    await ensureSuccessfulResponse(response, fallbackMessage)
    return await readJsonResponse(response, fallbackValue)
  }

  async function refreshRestaurantsAndReservations(restaurantOptions = { force: true }) {
    await Promise.all([hydrateRestaurants(restaurantOptions), hydrateReservations()])
  }

  async function fetchPaginatedRows(endpoint, options = {}) {
    return queryClient.fetchQuery(
      `list:${endpoint}`,
      async () => {
        const response = await get(endpoint)
        if (!response.ok) {
          throw new Error(await readErrorMessage(response, `Request failed for ${endpoint}`))
        }

        const payload = await readJsonResponse(response, {})
        return Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []
      },
      options,
    )
  }

  async function hydrateRestaurantRelations(rows, options = {}) {
    return await Promise.all(
      rows.map(async (restaurant) => {
        const restaurantId = Number(restaurant.id)

        try {
          const [timeslots, menus] = await Promise.all([
            fetchPaginatedRows(`/timeslots?restaurant_id=${restaurantId}&page=1&per_page=100`, options),
            fetchPaginatedRows(`/menus?restaurant_id=${restaurantId}&page=1&per_page=20`, options),
          ])

          const menuSections = await Promise.all(
            menus.map(async (menu) => {
              const items = await fetchPaginatedRows(`/menu-items?menu_id=${menu.id}&page=1&per_page=100`, options)
              return {
                id: Number(menu.id),
                title: menu.name,
                items: items.map(normalizeMenuItem),
              }
            }),
          )

          return fallbackRestaurantPresentation({
            ...restaurant,
            timeslots: timeslots.map(normalizeTimeslot),
            menuSections,
          })
        } catch {
          return fallbackRestaurantPresentation(restaurant)
        }
      }),
    )
  }

  async function hydrateRestaurants(options = {}) {
    try {
      const useAdminCatalog = options.adminFullCatalog ?? (currentView.value === 'admin' && isAdmin.value)
      const searchParams = new URLSearchParams({ page: '1', per_page: useAdminCatalog ? '100' : '12' })

      if (!useAdminCatalog) {
        if (cuisineFilter.value !== 'All') searchParams.set('cuisine', cuisineFilter.value)
        if (locationFilter.value !== 'All') searchParams.set('location', locationFilter.value)
        if (searchQuery.value.trim()) searchParams.set('search', searchQuery.value.trim())
      }

      const endpoint = `/restaurants?${searchParams.toString()}`
      runtimeMode.value = 'backend'
      const rows = await fetchPaginatedRows(endpoint, options)
      if (rows.length === 0) {
        appState.restaurants = []
        currentRestaurantId.value = null
        setStatus('Backend connected, but no restaurants are stored in the database yet.', 'warning')
        return
      }

      appState.restaurants = await hydrateRestaurantRelations(rows, options)

      if (!currentRestaurant.value) currentRestaurantId.value = appState.restaurants[0]?.id ?? null
      setStatus('Restaurant catalog loaded from the backend API.', 'success')
    } catch (error) {
      if (runtimeMode.value === 'backend') {
        setStatus(error.message || 'Backend restaurant data could not be loaded.', 'error')
        return
      }

      runtimeMode.value = 'demo'
      if (appState.restaurants.length === 0) {
        const seed = createSeedState()
        appState.restaurants = seed.restaurants
        appState.reservations = seed.reservations
        appState.users = seed.users
        currentRestaurantId.value = currentRestaurantId.value ?? seed.restaurants[0]?.id ?? null
      }
      setStatus('Using seeded restaurant data because the backend is currently unavailable.', 'info')
    }
  }

  async function applyRestaurantFilters() {
    await hydrateRestaurants({ force: true })
  }

  function setSearchQuery(value) {
    searchQuery.value = typeof value === 'string' ? value : ''
  }

  function setCuisineFilter(value) {
    cuisineFilter.value = typeof value === 'string' && value ? value : 'All'
  }

  function setLocationFilter(value) {
    locationFilter.value = typeof value === 'string' && value ? value : 'All'
  }

  async function submitRestaurantSearch(value = searchQuery.value) {
    setSearchQuery(value)
    await applyRestaurantFilters()
  }

  async function hydrateReservations() {
    if (!appState.currentUser) return

    try {
      const rows = await fetchPaginatedRows('/reservations?page=1&per_page=100')
      const restaurantById = buildRestaurantMap(appState.restaurants)
      const timeslotById = buildTimeslotMap(appState.restaurants)
      appState.reservations = rows.map((reservation) => normalizeReservation(reservation, restaurantById, timeslotById))
    } catch {
    }
  }

  async function hydrateUsers() {
    const seedUsers = createSeedState().users

    if (!appState.currentUser || appState.currentUser.role !== 'admin') {
      appState.users = appState.currentUser ? mergeUsersWithSeedUsers([appState.currentUser], seedUsers) : seedUsers
      return
    }

    try {
      const rows = await fetchPaginatedRows('/users?page=1&per_page=100')
      appState.users = mergeUsersWithSeedUsers(rows, seedUsers)
    } catch {
    }
  }

  async function hydrateCurrentUser() {
    if (!appState.token) return

    try {
      const payload = await queryClient.fetchQuery('profile', async () => {
        const response = await get('/profile')
        if (!response.ok) {
          throw new Error('Session refresh failed.')
        }

        return await readJsonResponse(response, {})
      })

      if (payload?.id) {
        appState.currentUser = payload
      }
    } catch {
    }
  }

  function loadPersistedState() {
    const stored = localStorage.getItem(ctx.STORAGE_KEY)
    if (!stored) return

    try {
      const parsed = JSON.parse(stored)
      const seed = createSeedState()
      const shouldRestoreDemoState = parsed.runtimeMode === 'demo'
      appState.restaurants = shouldRestoreDemoState && Array.isArray(parsed.restaurants) ? parsed.restaurants : []
      appState.reservations = shouldRestoreDemoState && Array.isArray(parsed.reservations) ? parsed.reservations : []
      appState.users = shouldRestoreDemoState && Array.isArray(parsed.users) ? mergeUsersWithSeedUsers(parsed.users, seed.users) : seed.users
      appState.currentUser = parsed.currentUser ?? null
      appState.token = parsed.token ?? null
      appState.nextIds = parsed.nextIds ?? seed.nextIds
      setAuthToken(appState.token)
    } catch {
      localStorage.removeItem(ctx.STORAGE_KEY)
    }
  }

  function saveState() {
    localStorage.setItem(
      ctx.STORAGE_KEY,
      JSON.stringify({
        runtimeMode: runtimeMode.value,
        restaurants: runtimeMode.value === 'demo' ? appState.restaurants : [],
        reservations: runtimeMode.value === 'demo' ? appState.reservations : [],
        users: runtimeMode.value === 'demo' ? appState.users : [],
        currentUser: appState.currentUser,
        token: appState.token,
        nextIds: appState.nextIds,
      }),
    )
  }

  return {
    applyRestaurantFilters,
    ensureSuccessfulResponse,
    fetchPaginatedRows,
    hydrateCurrentUser,
    hydrateReservations,
    hydrateRestaurantRelations,
    hydrateRestaurants,
    hydrateUsers,
    invalidateApiCache,
    loadPersistedState,
    readSuccessfulJson,
    refreshRestaurantsAndReservations,
    saveState,
    setCuisineFilter,
    setLocationFilter,
    setSearchQuery,
    submitRestaurantSearch,
  }
}
