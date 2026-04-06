import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { get, post, put, del, setAuthToken } from '../utils/api.js'
import { adminSeedUser, createSeedState } from '../demoData.js'

const STORAGE_KEY = 'restaurant-reservation-system-state'

function blankRestaurant() {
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

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function normalizeRestaurantId(value) {
  if (value && typeof value === 'object' && 'value' in value) {
    return normalizeRestaurantId(value.value)
  }

  if (value === null || value === undefined || value === '') {
    return null
  }

  const parsed = Number(value)
  return Number.isNaN(parsed) ? value : parsed
}

function mergeUsersWithSeedUsers(users = [], seedUsers = []) {
  const byEmail = new Map()

  seedUsers.forEach((user) => {
    if (user?.email) byEmail.set(user.email, clone(user))
  })

  users.forEach((user) => {
    if (user?.email) byEmail.set(user.email, clone(user))
  })

  return Array.from(byEmail.values())
}

async function readResponseText(response, timeoutMs = 2000) {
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

async function readJsonResponse(response, fallbackValue = null) {
  try {
    const text = await readResponseText(response)
    return text ? JSON.parse(text) : fallbackValue
  } catch {
    return fallbackValue
  }
}

async function readErrorMessage(response, fallbackMessage) {
  try {
    const payload = await readJsonResponse(response)
    return payload?.error || fallbackMessage
  } catch {
    return fallbackMessage
  }
}

function isNetworkError(error) {
  return error instanceof TypeError || error?.name === 'AbortError' || error?.name === 'TimeoutError'
}

function findLocalUserByCredentials(users, email, password) {
  return users.find((user) => user.email === email && user.password === password) ?? null
}

function buildPath(view, restaurantId = null) {
  switch (view) {
    case 'restaurant':
      return restaurantId ? `#/restaurants/${restaurantId}` : '#/restaurants'
    case 'reservations':
      return '#/reservations'
    case 'admin':
      return '#/admin'
    case 'auth':
      return '#/auth'
    case 'home':
    default:
      return '#/'
  }
}

function parseLocation(hashValue) {
  const pathname = hashValue ? hashValue.replace(/^#/, '') : '/'

  if (pathname === '/auth') return { view: 'auth', restaurantId: null }
  if (pathname === '/reservations') return { view: 'reservations', restaurantId: null }
  if (pathname === '/admin') return { view: 'admin', restaurantId: null }

  const restaurantMatch = pathname.match(/^\/restaurants\/([^/]+)$/)
  if (restaurantMatch) {
    const parsedId = Number(restaurantMatch[1])
    return { view: 'restaurant', restaurantId: Number.isNaN(parsedId) ? null : parsedId }
  }

  if (pathname === '/restaurants') {
    return { view: 'restaurant', restaurantId: null }
  }

  return { view: 'home', restaurantId: null }
}

export function useRestaurantApp() {
  const appState = reactive(createSeedState())
  const currentView = ref('home')
  const currentRestaurantId = ref(appState.restaurants[0]?.id ?? null)
  const authMode = ref('login')
  const isLoading = ref(false)
  const statusMessage = ref('Demo mode is active until the backend endpoints are connected.')
  const statusTone = ref('info')
  const locationFilter = ref('All')
  const cuisineFilter = ref('All')
  const searchQuery = ref('')
  const adminEditingRestaurantId = ref(null)

  const authForm = reactive({ name: '', email: '', password: '', confirmPassword: '' })
  const reservationForm = reactive({ date: '', timeslotId: '', guests: 2, notes: '' })
  const adminRestaurantForm = reactive(blankRestaurant())
  const adminTimeslotForm = reactive({ restaurantId: '', date: '', time: '', availableSlots: 10 })

  function saveState() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        restaurants: appState.restaurants,
        reservations: appState.reservations,
        users: appState.users,
        currentUser: appState.currentUser,
        token: appState.token,
        nextIds: appState.nextIds,
      }),
    )
  }

  function loadPersistedState() {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return

    try {
      const parsed = JSON.parse(stored)
      const seed = createSeedState()
      appState.restaurants = Array.isArray(parsed.restaurants) ? parsed.restaurants : seed.restaurants
      appState.reservations = Array.isArray(parsed.reservations) ? parsed.reservations : seed.reservations
      appState.users = Array.isArray(parsed.users) ? mergeUsersWithSeedUsers(parsed.users, seed.users) : seed.users
      appState.currentUser = parsed.currentUser ?? null
      appState.token = parsed.token ?? null
      appState.nextIds = parsed.nextIds ?? seed.nextIds
      setAuthToken(appState.token)
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  function setStatus(message, tone = 'info') {
    statusMessage.value = message
    statusTone.value = tone
  }

  function syncRouteFromLocation() {
    const { view, restaurantId } = parseLocation(window.location.hash)
    const nextView = view

    if (nextView === 'restaurant' && !currentRestaurant.value && appState.restaurants.length > 0) {
      currentRestaurantId.value = restaurantId ?? appState.restaurants[0].id
    } else if (nextView === 'restaurant' && restaurantId !== null) {
      currentRestaurantId.value = restaurantId
    }
    if (nextView === 'admin' && !isAdmin.value) {
      navigate(appState.currentUser ? 'home' : 'auth', null, true)
      return
    }
    if (nextView === 'reservations' && !appState.currentUser) {
      navigate('auth', null, true)
      return
    }
    currentView.value = nextView
  }

  function navigate(view, restaurantId = null, replace = false) {
    const normalizedRestaurantId = normalizeRestaurantId(restaurantId)
    if (normalizedRestaurantId !== null) currentRestaurantId.value = normalizedRestaurantId
    const targetPath = buildPath(view, normalizedRestaurantId ?? currentRestaurantId.value)
    const normalizedHash = targetPath.startsWith('#') ? targetPath : `#${targetPath}`

    if (replace) {
      const nextUrl = new URL(window.location.href)
      nextUrl.hash = normalizedHash.slice(1)
      window.history.replaceState({}, '', nextUrl)
      syncRouteFromLocation()
      return
    }

    if (window.location.hash !== normalizedHash) {
      window.location.hash = normalizedHash
    }
    syncRouteFromLocation()
  }

  function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
    return new Intl.DateTimeFormat('en-US', options).format(new Date(value))
  }

  function formatTime(value) {
    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(`2026-01-01T${value}`))
  }

  function formatDateTime(value) {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(value))
  }

  function buildTimeslotGroups(restaurant) {
    const grouped = new Map()
    restaurant.timeslots.forEach((slot) => {
      const entries = grouped.get(slot.date) ?? []
      entries.push(slot)
      grouped.set(slot.date, entries)
    })
    return Array.from(grouped.entries()).map(([date, slots]) => ({
      date,
      slots: slots.sort((left, right) => left.time.localeCompare(right.time)),
    }))
  }

  async function hydrateRestaurants() {
    try {
      const searchParams = new URLSearchParams({ page: '1', per_page: '12' })
      if (cuisineFilter.value !== 'All') searchParams.set('cuisine', cuisineFilter.value)
      if (locationFilter.value !== 'All') searchParams.set('location', locationFilter.value)
      if (searchQuery.value.trim()) searchParams.set('search', searchQuery.value.trim())

      const response = await get(`/restaurants?${searchParams.toString()}`)
      if (!response.ok) throw new Error('Backend restaurant endpoint is not available.')
      const payload = await response.json()
      const rows = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []
      if (rows.length === 0) {
        setStatus('Backend connected, but no restaurants were returned yet. Seed data is still shown.', 'warning')
        return
      }

      const seedByIndex = createSeedState().restaurants
      appState.restaurants = rows.map((restaurant, index) => {
        const seedRestaurant = seedByIndex[index % seedByIndex.length]
        return {
          ...seedRestaurant,
          ...restaurant,
          heroTag: restaurant.heroTag || seedRestaurant.heroTag,
          priceRange: restaurant.priceRange || seedRestaurant.priceRange,
          menuSections: restaurant.menuSections || seedRestaurant.menuSections,
          timeslots: restaurant.timeslots || seedRestaurant.timeslots,
          gallery: restaurant.gallery || seedRestaurant.gallery,
          rating: restaurant.rating || seedRestaurant.rating,
        }
      })

      if (!currentRestaurant.value) currentRestaurantId.value = appState.restaurants[0]?.id ?? null
      setStatus('Restaurant catalog loaded from the backend API.', 'success')
    } catch {
      setStatus('Using seeded restaurant data because the backend is currently unavailable.', 'info')
    }
  }

  function makeReservationCode() {
    return `RSV-${String(appState.nextIds.reservation).padStart(4, '0')}`
  }

  function resetReservationForm() {
    reservationForm.date = ''
    reservationForm.timeslotId = ''
    reservationForm.guests = 2
    reservationForm.notes = ''
  }

  function resetAuthForm() {
    authForm.name = ''
    authForm.email = ''
    authForm.password = ''
    authForm.confirmPassword = ''
  }

  function resetAdminRestaurantForm() {
    Object.assign(adminRestaurantForm, blankRestaurant())
    adminEditingRestaurantId.value = null
  }

  function resolveTimeslot(restaurant, timeslotId) {
    return restaurant?.timeslots.find((slot) => String(slot.id) === String(timeslotId)) ?? null
  }

  function userReservationsFor(userId) {
    return appState.reservations.filter((reservation) => reservation.userId === userId)
  }

  function nextUpcomingReservation(userId) {
    return userReservationsFor(userId)
      .filter((reservation) => reservation.status !== 'cancelled')
      .sort((left, right) => new Date(left.datetime) - new Date(right.datetime))[0]
  }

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
  const currentUserReservations = computed(() => (appState.currentUser ? userReservationsFor(appState.currentUser.id) : []))
  const isAdmin = computed(() => appState.currentUser?.role === 'admin')
  const dashboardStats = computed(() => {
    if (!appState.currentUser) return []
    const reservations = currentUserReservations.value
    const nextBooking = nextUpcomingReservation(appState.currentUser.id)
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

  async function submitAuth() {
    if (!authForm.email || !authForm.password) {
      setStatus('Email and password are required.', 'warning')
      return
    }
    isLoading.value = true

    try {
      if (authMode.value === 'register') {
        if (!authForm.name) throw new Error('Please add your full name before registering.')
        if (authForm.password !== authForm.confirmPassword) throw new Error('Password confirmation does not match.')

        let usedDemoFallback = false
        try {
          const response = await post('/register', {
            name: authForm.name,
            email: authForm.email,
            password: authForm.password,
            role: 'user',
          })
          if (!response.ok) {
            throw new Error(await readErrorMessage(response, 'Registration failed.'))
          }
          const payload = await readJsonResponse(response, {})
          appState.currentUser = payload.user ?? null
          appState.token = payload.token ?? null
          setAuthToken(appState.token)
        } catch (error) {
          if (!isNetworkError(error)) throw error
          usedDemoFallback = true
          const existingUser = appState.users.find((user) => user.email === authForm.email)
          if (existingUser) throw new Error('An account with that email already exists.')

          const newUser = { id: appState.nextIds.user++, name: authForm.name, email: authForm.email, password: authForm.password, role: 'user' }
          appState.users.push(newUser)
          appState.currentUser = { ...newUser, password: undefined }
          appState.token = `demo-token-${Date.now()}`
          setAuthToken(appState.token)
        }

        setStatus(
          usedDemoFallback
            ? 'Backend registration is unavailable right now, so we created a local demo account for this browser session.'
            : 'Your account is ready. You can now make reservations.',
          usedDemoFallback ? 'warning' : 'success',
        )
      } else {
        const localUser = findLocalUserByCredentials(appState.users, authForm.email, authForm.password)
        if (localUser) {
          appState.currentUser = { ...localUser, password: undefined }
          appState.token = `demo-token-${Date.now()}`
          setAuthToken(appState.token)
          navigate(appState.currentUser.role === 'admin' ? 'admin' : 'reservations')
          setStatus(`Welcome back, ${appState.currentUser.name || 'guest'}.`, 'success')
          resetAuthForm()
          return
        }

        let usedDemoFallback = false
        try {
          const response = await post('/login', { email: authForm.email, password: authForm.password })
          if (!response.ok) {
            throw new Error(await readErrorMessage(response, 'Login failed.'))
          }
          const payload = await readJsonResponse(response, {})
          appState.currentUser = payload.user ?? null
          appState.token = payload.token ?? null
          setAuthToken(appState.token)
        } catch (error) {
          if (!isNetworkError(error)) throw error
          usedDemoFallback = true
          const demoUser = findLocalUserByCredentials(appState.users, authForm.email, authForm.password)
          if (!demoUser) throw new Error('Incorrect email or password.')
          appState.currentUser = { ...demoUser, password: undefined }
          appState.token = `demo-token-${Date.now()}`
          setAuthToken(appState.token)
        }

        navigate(appState.currentUser?.role === 'admin' ? 'admin' : 'reservations')
        setStatus(
          usedDemoFallback
            ? `Backend login is unavailable right now, so you were signed in with demo data as ${appState.currentUser?.name || 'guest'}.`
            : `Welcome back, ${appState.currentUser?.name || 'guest'}.`,
          usedDemoFallback ? 'warning' : 'success',
        )
      }
      resetAuthForm()
    } catch (error) {
      setStatus(error.message || 'Authentication could not be completed.', 'error')
    } finally {
      isLoading.value = false
    }
  }

  async function logout() {
    try {
      await post('/logout', {})
    } catch {
      // Logging out locally keeps the UI usable even if the backend is unreachable.
    }
    appState.currentUser = null
    appState.token = null
    setAuthToken(null)
    navigate('home')
    setStatus('You have been logged out.', 'info')
  }

  function selectRestaurant(restaurantId) {
    currentRestaurantId.value = restaurantId
    navigate('restaurant', restaurantId)
  }

  async function createReservation() {
    if (!appState.currentUser) {
      navigate('auth')
      setStatus('Please sign in before making a reservation.', 'warning')
      return
    }
    if (appState.currentUser.role === 'admin') {
      setStatus('Use a customer account to create a reservation flow.', 'warning')
      return
    }
    if (!currentRestaurant.value || !reservationForm.timeslotId) {
      setStatus('Choose a reservation date and time first.', 'warning')
      return
    }

    const slot = resolveTimeslot(currentRestaurant.value, reservationForm.timeslotId)
    if (!slot) {
      setStatus('That timeslot is no longer available.', 'error')
      return
    }

    const reservation = {
      id: appState.nextIds.reservation++,
      code: makeReservationCode(),
      userId: appState.currentUser.id,
      restaurantId: currentRestaurant.value.id,
      restaurantName: currentRestaurant.value.name,
      timeslotId: slot.id,
      guests: Number(reservationForm.guests),
      status: 'confirmed',
      notes: reservationForm.notes,
      datetime: `${slot.date}T${slot.time}`,
      createdAt: new Date().toISOString(),
    }

    try {
      const response = await post('/reservations', {
        restaurant_id: reservation.restaurantId,
        timeslot_id: reservation.timeslotId,
        guests: reservation.guests,
        status: reservation.status,
      })
      if (!response.ok) throw new Error('Backend reservation failed')
    } catch {
      // keep demo fallback
    }

    appState.reservations.unshift(reservation)
    slot.availableSlots = Math.max(0, slot.availableSlots - Number(reservationForm.guests))
    resetReservationForm()
    navigate('reservations')
    setStatus(`Reservation ${reservation.code} confirmed for ${currentRestaurant.value.name}.`, 'success')
  }

  async function updateReservationStatus(reservationId, status) {
    const reservation = appState.reservations.find((entry) => entry.id === reservationId)
    if (!reservation) return

    try {
      await put(`/reservations/${reservationId}`, { status })
    } catch {
      // fallback to local updates
    }

    if (reservation.status === 'cancelled' && status !== 'cancelled') {
      const restaurant = appState.restaurants.find((entry) => entry.id === reservation.restaurantId)
      const slot = resolveTimeslot(restaurant, reservation.timeslotId)
      if (slot) slot.availableSlots = Math.max(0, slot.availableSlots - reservation.guests)
    }
    if (reservation.status !== 'cancelled' && status === 'cancelled') {
      const restaurant = appState.restaurants.find((entry) => entry.id === reservation.restaurantId)
      const slot = resolveTimeslot(restaurant, reservation.timeslotId)
      if (slot) slot.availableSlots += reservation.guests
    }
    reservation.status = status
    setStatus(`Reservation ${reservation.code} updated to ${status}.`, 'success')
  }

  function beginEditRestaurant(restaurant) {
    adminEditingRestaurantId.value = restaurant.id
    Object.assign(adminRestaurantForm, {
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      location: restaurant.location,
      contact: restaurant.contact,
      image_url: restaurant.image_url,
      heroTag: restaurant.heroTag,
      priceRange: restaurant.priceRange,
      description: restaurant.description,
    })
  }

  async function submitRestaurantForm() {
    if (!adminRestaurantForm.name || !adminRestaurantForm.cuisine || !adminRestaurantForm.location) {
      setStatus('Name, cuisine, and location are required for restaurants.', 'warning')
      return
    }

    if (adminEditingRestaurantId.value) {
      const restaurant = appState.restaurants.find((entry) => entry.id === adminEditingRestaurantId.value)
      if (!restaurant) return
      try {
        await put(`/restaurants/${restaurant.id}`, clone(adminRestaurantForm))
      } catch {}
      Object.assign(restaurant, clone(adminRestaurantForm))
      setStatus(`${restaurant.name} was updated successfully.`, 'success')
    } else {
      try {
        const response = await post('/restaurants', clone(adminRestaurantForm))
        if (response.ok) {
          const created = await response.json()
          appState.restaurants.unshift({
            ...createSeedState().restaurants[0],
            ...created,
            heroTag: adminRestaurantForm.heroTag || 'New venue',
            priceRange: adminRestaurantForm.priceRange || 'EUR 30-60',
            gallery: [adminRestaurantForm.image_url].filter(Boolean),
            menuSections: [],
            timeslots: [],
            rating: '4.7',
          })
          resetAdminRestaurantForm()
          setStatus(`${adminRestaurantForm.name} was added to the platform.`, 'success')
          return
        }
      } catch {}

      appState.restaurants.unshift({
        id: appState.nextIds.restaurant++,
        ...clone(adminRestaurantForm),
        rating: '4.7',
        gallery: [adminRestaurantForm.image_url, adminRestaurantForm.image_url, adminRestaurantForm.image_url].filter(Boolean),
        menuSections: [{ title: 'Signature Selections', items: [{ name: 'Seasonal Chef Plate', description: 'Starter template item ready for the next menu edit.', price: '24' }] }],
        timeslots: [],
      })
      setStatus(`${adminRestaurantForm.name} was added to the platform.`, 'success')
    }
    resetAdminRestaurantForm()
  }

  async function deleteRestaurant(restaurantId) {
    try {
      await del(`/restaurants/${restaurantId}`)
    } catch {}
    const restaurant = appState.restaurants.find((entry) => entry.id === restaurantId)
    appState.restaurants = appState.restaurants.filter((entry) => entry.id !== restaurantId)
    appState.reservations = appState.reservations.filter((entry) => entry.restaurantId !== restaurantId)
    if (currentRestaurantId.value === restaurantId) currentRestaurantId.value = appState.restaurants[0]?.id ?? null
    setStatus(`${restaurant?.name || 'Restaurant'} and its related reservations were removed.`, 'success')
  }

  async function addTimeslot() {
    const restaurant = appState.restaurants.find((entry) => String(entry.id) === String(adminTimeslotForm.restaurantId))
    if (!restaurant || !adminTimeslotForm.date || !adminTimeslotForm.time) {
      setStatus('Choose a restaurant, date, and time before adding a slot.', 'warning')
      return
    }

    let createdId = appState.nextIds.timeslot++
    try {
      const response = await post('/timeslots', {
        restaurant_id: Number(adminTimeslotForm.restaurantId),
        date: adminTimeslotForm.date,
        time: adminTimeslotForm.time,
        available_slots: Number(adminTimeslotForm.availableSlots),
      })
      if (response.ok) {
        const created = await response.json()
        createdId = created.id ?? createdId
      }
    } catch {}

    restaurant.timeslots.push({
      id: createdId,
      date: adminTimeslotForm.date,
      time: adminTimeslotForm.time,
      availableSlots: Number(adminTimeslotForm.availableSlots),
    })
    restaurant.timeslots.sort((left, right) => `${left.date}${left.time}`.localeCompare(`${right.date}${right.time}`))
    adminTimeslotForm.restaurantId = ''
    adminTimeslotForm.date = ''
    adminTimeslotForm.time = ''
    adminTimeslotForm.availableSlots = 10
    setStatus(`A new timeslot was added for ${restaurant.name}.`, 'success')
  }

  function statusClass(tone) {
    return {
      info: 'border-sand-200 bg-white/80 text-stone-700',
      success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      warning: 'border-amber-200 bg-amber-50 text-amber-900',
      error: 'border-rose-200 bg-rose-50 text-rose-900',
    }[tone]
  }

  watch(() => [appState.restaurants, appState.reservations, appState.users, appState.currentUser, appState.token, appState.nextIds], saveState, { deep: true })

  onMounted(async () => {
    loadPersistedState()
    if (!window.location.hash) window.location.hash = '/'
    syncRouteFromLocation()
    window.addEventListener('hashchange', syncRouteFromLocation)
    if (appState.currentUser?.email === adminSeedUser.email && !appState.currentUser.name) appState.currentUser.name = adminSeedUser.name
    await hydrateRestaurants()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('hashchange', syncRouteFromLocation)
  })

  return {
    appState,
    currentView,
    currentRestaurantId,
    authMode,
    isLoading,
    statusMessage,
    statusTone,
    locationFilter,
    cuisineFilter,
    searchQuery,
    authForm,
    reservationForm,
    adminRestaurantForm,
    adminTimeslotForm,
    adminEditingRestaurantId,
    cuisineOptions,
    locationOptions,
    filteredRestaurants,
    featuredRestaurants,
    currentRestaurant,
    currentRestaurantGroups,
    currentRestaurantOptions,
    currentUserReservations,
    isAdmin,
    dashboardStats,
    adminStats,
    navigate,
    selectRestaurant,
    submitAuth,
    logout,
    createReservation,
    updateReservationStatus,
    beginEditRestaurant,
    resetAdminRestaurantForm,
    submitRestaurantForm,
    deleteRestaurant,
    addTimeslot,
    formatDate,
    formatTime,
    formatDateTime,
    statusClass,
  }
}
