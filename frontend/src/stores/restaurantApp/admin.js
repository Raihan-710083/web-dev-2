import { createSeedState } from '../../demoData.js'
import {
  FULL_CATALOG_SYNC_KEYS,
  MENU_ITEM_SYNC_KEYS,
  MENU_SYNC_KEYS,
  RESTAURANT_SYNC_KEYS,
  clone,
  normalizeNumericId,
} from './shared.js'

export function createAdminModule(ctx) {
  const {
    appState,
    currentRestaurantId,
    adminEditingRestaurantId,
    adminRestaurantForm,
    adminTimeslotForm,
    adminMenuForm,
    adminMenuItemForm,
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

  function resetAdminTimeslotForm() {
    adminTimeslotForm.restaurantId = ''
    adminTimeslotForm.date = ''
    adminTimeslotForm.time = ''
    adminTimeslotForm.availableSlots = 10
    setStatus('Timeslot form cleared.', 'info')
  }

  function resetAdminMenuForm() {
    Object.assign(adminMenuForm, ctx.blankMenu())
    setStatus('Menu form cleared.', 'info')
  }

  function resetAdminMenuItemForm() {
    Object.assign(adminMenuItemForm, ctx.blankMenuItem())
    setStatus('Menu item form cleared.', 'info')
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

  async function addTimeslot() {
    const restaurant = appState.restaurants.find((entry) => String(entry.id) === String(adminTimeslotForm.restaurantId))
    if (!restaurant || !adminTimeslotForm.date || !adminTimeslotForm.time) {
      setStatus('Choose a restaurant, date, and time before adding a slot.', 'warning')
      return
    }
    if (!requireBackendForWrite('Timeslot management')) return

    let createdId = appState.nextIds.timeslot++
    try {
      const response = await post('/timeslots', {
        restaurant_id: Number(adminTimeslotForm.restaurantId),
        date: adminTimeslotForm.date,
        time: adminTimeslotForm.time,
        available_slots: Number(adminTimeslotForm.availableSlots),
      })
      const created = await ctx.readSuccessfulJson(response, 'Backend timeslot creation failed.')
      createdId = created.id ?? createdId
    } catch (error) {
      setStatus(error.message || 'Timeslot could not be created in the backend.', 'error')
      return
    }
    ctx.invalidateApiCache(['list:/restaurants', 'list:/timeslots'])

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

  async function submitMenuForm() {
    if (!adminMenuForm.restaurantId || !adminMenuForm.name.trim()) {
      setStatus('Choose a restaurant and provide a menu name.', 'warning')
      return
    }
    if (!requireBackendForWrite('Menu management')) return

    const restaurantId = Number(adminMenuForm.restaurantId)
    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === restaurantId)
    if (!restaurant) {
      setStatus('Selected restaurant was not found.', 'error')
      return
    }

    let createdId = Date.now()
    try {
      const response = await post('/menus', {
        restaurant_id: restaurantId,
        name: adminMenuForm.name.trim(),
      })
      const created = await ctx.readSuccessfulJson(response, 'Backend menu creation failed.')
      createdId = Number(created?.id ?? createdId)
    } catch (error) {
      setStatus(error.message || 'Menu could not be created in the backend.', 'error')
      return
    }
    ctx.invalidateApiCache(MENU_SYNC_KEYS)

    restaurant.menuSections = restaurant.menuSections ?? []
    restaurant.menuSections.push({
      id: createdId,
      title: adminMenuForm.name.trim(),
      items: [],
    })
    resetAdminMenuForm()
    setStatus('Menu created successfully.', 'success')
  }

  async function deleteMenu(restaurantId, menuId) {
    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === Number(restaurantId))
    if (!restaurant) return
    if (!requireBackendForWrite('Menu deletion')) return

    try {
      const response = await del(`/menus/${menuId}`)
      await ctx.ensureSuccessfulResponse(response, 'Backend menu deletion failed')
    } catch (error) {
      setStatus(error.message || 'Menu could not be deleted from the backend.', 'error')
      return
    }
    ctx.invalidateApiCache(['list:/restaurants', 'list:/menus', 'list:/menu-items'])

    restaurant.menuSections = (restaurant.menuSections ?? []).filter((menu) => Number(menu.id) !== Number(menuId))
    if (String(adminMenuItemForm.menuId) === String(menuId)) {
      adminMenuItemForm.menuId = ''
    }
    setStatus('Menu deleted successfully.', 'success')
  }

  async function submitMenuItemForm() {
    if (!adminMenuItemForm.restaurantId || !adminMenuItemForm.menuId || !adminMenuItemForm.name.trim() || !adminMenuItemForm.description.trim() || !adminMenuItemForm.price) {
      setStatus('Choose a restaurant and menu, then complete the menu item details.', 'warning')
      return
    }
    if (!requireBackendForWrite('Menu item management')) return

    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === Number(adminMenuItemForm.restaurantId))
    const menu = restaurant?.menuSections?.find((entry) => String(entry.id) === String(adminMenuItemForm.menuId))
    if (!restaurant || !menu) {
      setStatus('Selected menu could not be found.', 'error')
      return
    }

    const price = Number(adminMenuItemForm.price)
    if (!Number.isFinite(price) || price <= 0) {
      setStatus('Menu item price must be greater than 0.', 'warning')
      return
    }

    let createdId = Date.now()
    try {
      const response = await post('/menu-items', {
        menu_id: Number(adminMenuItemForm.menuId),
        name: adminMenuItemForm.name.trim(),
        description: adminMenuItemForm.description.trim(),
        price,
      })
      const created = await ctx.readSuccessfulJson(response, 'Backend menu item creation failed.')
      createdId = Number(created?.id ?? createdId)
    } catch (error) {
      setStatus(error.message || 'Menu item could not be created in the backend.', 'error')
      return
    }
    ctx.invalidateApiCache(MENU_ITEM_SYNC_KEYS)

    menu.items = menu.items ?? []
    menu.items.push({
      id: createdId,
      name: adminMenuItemForm.name.trim(),
      description: adminMenuItemForm.description.trim(),
      price: price.toFixed(2),
    })
    resetAdminMenuItemForm()
    setStatus('Menu item created successfully.', 'success')
  }

  async function deleteMenuItem(restaurantId, menuId, itemId) {
    const normalizedRestaurantId = normalizeNumericId(restaurantId)
    const normalizedMenuId = normalizeNumericId(menuId)
    const normalizedItemId = normalizeNumericId(itemId)

    if (normalizedRestaurantId === null || normalizedMenuId === null || normalizedItemId === null) {
      setStatus('That menu item could not be identified for deletion.', 'error')
      return
    }

    const restaurant = appState.restaurants.find((entry) => Number(entry.id) === normalizedRestaurantId)
    const menu = restaurant?.menuSections?.find((entry) => Number(entry.id) === normalizedMenuId)
    if (!restaurant || !menu) return
    if (!requireBackendForWrite('Menu item deletion')) return

    try {
      const response = await del(`/menu-items/${normalizedItemId}`)
      await ctx.ensureSuccessfulResponse(response, 'Backend menu item deletion failed')
    } catch (error) {
      setStatus(error.message || 'Menu item could not be deleted from the backend.', 'error')
      return
    }
    ctx.invalidateApiCache(MENU_ITEM_SYNC_KEYS)

    menu.items = (menu.items ?? []).filter((item) => Number(item.id) !== normalizedItemId)
    await ctx.hydrateRestaurants({ force: true })
    setStatus('Menu item deleted successfully.', 'success')
  }

  return {
    addTimeslot,
    beginEditRestaurant,
    cancelAdminRestaurantEdit,
    deleteMenu,
    deleteMenuItem,
    deleteRestaurant,
    resetAdminMenuForm,
    resetAdminMenuItemForm,
    resetAdminRestaurantForm,
    resetAdminTimeslotForm,
    submitMenuForm,
    submitMenuItemForm,
    submitRestaurantForm,
    uploadRestaurantImage,
  }
}
