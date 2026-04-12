import { createSeedState } from '../../../demoData.js'
import {
  FULL_CATALOG_SYNC_KEYS,
  RESTAURANT_SYNC_KEYS,
  clone,
  normalizeNumericId,
} from '../shared.js'

export function createAdminRestaurantModule(ctx) {
  const {
    appState,
    currentRestaurantId,
    adminEditingRestaurantId,
    adminRestaurantForm,
    setStatus,
    requireBackendForWrite,
    post,
    put,
    del,
    postForm,
  } = ctx

  function resetAdminRestaurantForm() {
    Object.assign(adminRestaurantForm, ctx.blankRestaurant())
    adminEditingRestaurantId.value = null
  }

  function cancelAdminRestaurantEdit() {
    resetAdminRestaurantForm()
    setStatus('Restaurant editing was cancelled. The form is back to add mode.', 'info')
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
    setStatus(`Editing ${restaurant.name}. Update the fields and save when you are ready.`, 'info')
  }

  async function uploadRestaurantImage(file) {
    if (!(file instanceof File)) {
      setStatus('Choose an image file from your computer first.', 'warning')
      return
    }
    if (!requireBackendForWrite('Restaurant image upload')) return

    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await postForm('/uploads/restaurant-image', formData, { timeoutMs: 15000 })
      const payload = await ctx.readSuccessfulJson(response, 'Image upload failed.')
      adminRestaurantForm.image_url = payload?.url ?? ''
      setStatus(`${file.name} uploaded successfully.`, 'success')
    } catch (error) {
      setStatus(error.message || 'Image could not be uploaded.', 'error')
    }
  }

  async function updateExistingRestaurant() {
    const restaurant = appState.restaurants.find((entry) => entry.id === adminEditingRestaurantId.value)
    if (!restaurant) return false

    const response = await put(`/restaurants/${restaurant.id}`, clone(adminRestaurantForm))
    await ctx.ensureSuccessfulResponse(response, 'Backend restaurant update failed')

    ctx.invalidateApiCache(RESTAURANT_SYNC_KEYS)
    Object.assign(restaurant, clone(adminRestaurantForm))
    setStatus(`${restaurant.name} was updated successfully.`, 'success')
    return true
  }

  async function createRestaurant() {
    const response = await post('/restaurants', clone(adminRestaurantForm))
    const created = await ctx.readSuccessfulJson(response, 'Backend restaurant creation failed.')
    const restaurantName = adminRestaurantForm.name

    ctx.invalidateApiCache(RESTAURANT_SYNC_KEYS)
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
    setStatus(`${restaurantName} was added to the platform.`, 'success')
    return true
  }

  async function submitRestaurantForm() {
    if (!adminRestaurantForm.name || !adminRestaurantForm.cuisine || !adminRestaurantForm.location) {
      setStatus('Name, cuisine, and location are required for restaurants.', 'warning')
      return
    }
    if (!requireBackendForWrite('Restaurant management')) return

    try {
      const completed = adminEditingRestaurantId.value ? await updateExistingRestaurant() : await createRestaurant()
      if (!completed || !adminEditingRestaurantId.value) return
    } catch (error) {
      setStatus(error.message || `Restaurant could not be ${adminEditingRestaurantId.value ? 'updated' : 'created'} in the backend.`, 'error')
      return
    }
    resetAdminRestaurantForm()
  }

  async function deleteRestaurant(restaurantId) {
    const normalizedRestaurantId = normalizeNumericId(restaurantId)
    if (normalizedRestaurantId === null) {
      setStatus('That restaurant could not be identified for deletion.', 'error')
      return
    }
    if (!requireBackendForWrite('Restaurant deletion')) return
    try {
      const response = await del(`/restaurants/${normalizedRestaurantId}`)
      await ctx.ensureSuccessfulResponse(response, 'Backend restaurant deletion failed')
    } catch (error) {
      setStatus(error.message || 'Restaurant could not be deleted from the backend.', 'error')
      return
    }
    ctx.invalidateApiCache(FULL_CATALOG_SYNC_KEYS)
    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === normalizedRestaurantId)
    appState.restaurants = appState.restaurants.filter((entry) => Number(entry.id) !== normalizedRestaurantId)
    appState.reservations = appState.reservations.filter((entry) => Number(entry.restaurantId) !== normalizedRestaurantId)
    if (Number(currentRestaurantId.value) === normalizedRestaurantId) currentRestaurantId.value = appState.restaurants[0]?.id ?? null
    await ctx.refreshRestaurantsAndReservations()
    setStatus(`${restaurant?.name || 'Restaurant'} and its related reservations were removed.`, 'success')
  }

  return {
    beginEditRestaurant,
    cancelAdminRestaurantEdit,
    deleteRestaurant,
    resetAdminRestaurantForm,
    submitRestaurantForm,
    uploadRestaurantImage,
  }
}
