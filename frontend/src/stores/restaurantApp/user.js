import { createSeedState } from '../../demoData.js'
import {
  RESERVATION_SYNC_KEYS,
  createNormalizedReservationRecord,
  formatDate,
  formatTime,
  isUpcomingTimeslot,
} from './shared.js'

export function createUserModule(ctx) {
  const {
    appState,
    authMode,
    authForm,
    editingReservationId,
    reservationEditForm,
    reservationForm,
    currentRestaurant,
    setStatus,
    requireBackendForWrite,
    navigate,
    post,
    put,
    setAuthToken,
    adminSeedUser,
    isLoading,
  } = ctx

  function resetReservationForm() {
    reservationForm.date = ''
    reservationForm.timeslotId = ''
    reservationForm.guests = 2
    reservationForm.notes = ''
  }

  function resetReservationEditForm() {
    reservationEditForm.timeslotId = ''
    reservationEditForm.guests = 2
    editingReservationId.value = null
  }

  function resetAuthForm() {
    authForm.name = ''
    authForm.email = ''
    authForm.password = ''
    authForm.confirmPassword = ''
  }

  function setAuthMode(mode) {
    authMode.value = mode === 'register' ? 'register' : 'login'
  }

  function resolveTimeslot(restaurant, timeslotId) {
    return restaurant?.timeslots.find((slot) => String(slot.id) === String(timeslotId) && isUpcomingTimeslot(slot)) ?? null
  }

  function getReservationTimeslotOptions(reservation) {
    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === Number(reservation.restaurantId))
    if (!restaurant) return []

    return (restaurant.timeslots ?? []).filter(isUpcomingTimeslot).map((slot) => ({
      id: String(slot.id),
      label: `${formatDate(slot.date)} · ${formatTime(slot.time)} · ${slot.availableSlots} seats`,
    }))
  }

  async function registerUser() {
    if (!authForm.name) throw new Error('Please add your full name before registering.')
    if (authForm.password !== authForm.confirmPassword) throw new Error('Password confirmation does not match.')
    if (!requireBackendForWrite('Registration')) return false

    const response = await post('/register', {
      name: authForm.name,
      email: authForm.email,
      password: authForm.password,
      role: 'user',
    })
    const payload = await ctx.readSuccessfulJson(response, 'Registration failed.')
    appState.currentUser = payload.user ?? null
    appState.token = payload.token ?? null
    setAuthToken(appState.token)
    ctx.invalidateApiCache(['profile', 'list:/users', 'list:/reservations'])

    setStatus('Your account is ready. You can now make reservations.', 'success')
    await ctx.hydrateUsers()
    await ctx.hydrateReservations()
    navigate(appState.currentUser?.role === 'admin' ? 'admin' : 'reservations')
    return true
  }

  async function loginUser() {
    if (!requireBackendForWrite('Login')) return false

    const response = await post('/login', { email: authForm.email, password: authForm.password })
    const payload = await ctx.readSuccessfulJson(response, 'Login failed.')
    appState.currentUser = payload.user ?? null
    appState.token = payload.token ?? null
    setAuthToken(appState.token)
    ctx.invalidateApiCache(['profile', 'list:/users', 'list:/reservations'])

    await ctx.hydrateUsers()
    await ctx.hydrateReservations()
    navigate(appState.currentUser?.role === 'admin' ? 'admin' : 'reservations')
    setStatus(`Welcome back, ${appState.currentUser?.name || 'guest'}.`, 'success')
    return true
  }

  async function submitAuth() {
    if (!authForm.email || !authForm.password) {
      setStatus('Email and password are required.', 'warning')
      return
    }
    isLoading.value = true

    try {
      const completed = authMode.value === 'register' ? await registerUser() : await loginUser()
      if (!completed) return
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
    }
    appState.currentUser = null
    appState.token = null
    appState.users = createSeedState().users
    if (appState.currentUser?.email === adminSeedUser.email && !appState.currentUser?.name) {
      appState.currentUser.name = adminSeedUser.name
    }
    ctx.invalidateApiCache()
    setAuthToken(null)
    navigate('home')
    setStatus('You have been logged out.', 'info')
  }

  function selectRestaurant(restaurantId) {
    ctx.currentRestaurantId.value = restaurantId
    navigate('restaurant', restaurantId)
  }

  function beginReservationEdit(reservation) {
    editingReservationId.value = reservation.id
    reservationEditForm.timeslotId = String(reservation.timeslotId)
    reservationEditForm.guests = Number(reservation.guests)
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
    if (!requireBackendForWrite('Reservation creation')) return

    const slot = resolveTimeslot(currentRestaurant.value, reservationForm.timeslotId)
    if (!slot) {
      setStatus('That timeslot is no longer available.', 'error')
      return
    }

    try {
      const response = await post('/reservations', {
        restaurant_id: currentRestaurant.value.id,
        timeslot_id: slot.id,
        guests: Number(reservationForm.guests),
        status: 'confirmed',
      })
      await ctx.ensureSuccessfulResponse(response, 'Backend reservation failed')
      ctx.invalidateApiCache(RESERVATION_SYNC_KEYS)
      await ctx.refreshRestaurantsAndReservations()
    } catch (error) {
      setStatus(error.message || 'Reservation could not be saved to the backend.', 'error')
      return
    }

    slot.availableSlots = Math.max(0, slot.availableSlots - Number(reservationForm.guests))
    resetReservationForm()
    navigate('reservations')
    setStatus(`Reservation confirmed for ${currentRestaurant.value.name}.`, 'success')
  }

  async function updateReservationStatus(reservationId, status) {
    const reservation = appState.reservations.find((entry) => entry.id === reservationId)
    if (!reservation) return
    if (!requireBackendForWrite('Reservation updates')) return
    const previousStatus = reservation.status

    try {
      const response = await put(`/reservations/${reservationId}`, { status })
      const updatedReservation = await ctx.readSuccessfulJson(response, 'Backend reservation update failed', null)
      ctx.invalidateApiCache(RESERVATION_SYNC_KEYS)
      if (updatedReservation?.id) {
        const normalized = createNormalizedReservationRecord(updatedReservation, appState.restaurants)
        appState.reservations = appState.reservations.map((entry) => (entry.id === reservationId ? { ...entry, ...normalized } : entry))
      }
      await ctx.refreshRestaurantsAndReservations()
    } catch (error) {
      setStatus(error.message || 'Reservation status could not be updated in the backend.', 'error')
      return
    }

    if (previousStatus === 'cancelled' && status !== 'cancelled') {
      const restaurant = appState.restaurants.find((entry) => entry.id === reservation.restaurantId)
      const slot = resolveTimeslot(restaurant, reservation.timeslotId)
      if (slot) slot.availableSlots = Math.max(0, slot.availableSlots - reservation.guests)
    }
    if (previousStatus !== 'cancelled' && status === 'cancelled') {
      const restaurant = appState.restaurants.find((entry) => entry.id === reservation.restaurantId)
      const slot = resolveTimeslot(restaurant, reservation.timeslotId)
      if (slot) slot.availableSlots += reservation.guests
    }
    setStatus(`Reservation ${reservation.code} updated to ${status}.`, 'success')
  }

  async function submitReservationEdit(reservationId) {
    const reservation = appState.reservations.find((entry) => entry.id === reservationId)
    if (!reservation) return
    if (!requireBackendForWrite('Reservation editing')) return

    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === Number(reservation.restaurantId))
    const nextTimeslot = resolveTimeslot(restaurant, reservationEditForm.timeslotId)
    const nextGuests = Number(reservationEditForm.guests)

    if (!nextTimeslot) {
      setStatus('Choose a valid timeslot before saving changes.', 'warning')
      return
    }

    if (!Number.isInteger(nextGuests) || nextGuests < 1) {
      setStatus('Guests must be at least 1.', 'warning')
      return
    }

    try {
      const response = await put(`/reservations/${reservationId}`, {
        restaurant_id: Number(reservation.restaurantId),
        timeslot_id: Number(reservationEditForm.timeslotId),
        guests: nextGuests,
        status: reservation.status,
      })
      const updatedReservation = await ctx.readSuccessfulJson(response, 'Reservation update failed.', null)
      ctx.invalidateApiCache(RESERVATION_SYNC_KEYS)
      if (updatedReservation?.id) {
        const normalized = createNormalizedReservationRecord(updatedReservation, appState.restaurants)
        appState.reservations = appState.reservations.map((entry) => (entry.id === reservationId ? { ...entry, ...normalized } : entry))
      }
      await ctx.refreshRestaurantsAndReservations()
    } catch (error) {
      setStatus(error.message || 'Reservation could not be updated in the backend.', 'error')
      return
    }

    resetReservationEditForm()
    setStatus(`Reservation ${reservation.code} was updated successfully.`, 'success')
  }

  return {
    beginReservationEdit,
    createReservation,
    getReservationTimeslotOptions,
    logout,
    resetAuthForm,
    resetReservationEditForm,
    resetReservationForm,
    resolveTimeslot,
    selectRestaurant,
    setAuthMode,
    submitAuth,
    submitReservationEdit,
    updateReservationStatus,
  }
}
