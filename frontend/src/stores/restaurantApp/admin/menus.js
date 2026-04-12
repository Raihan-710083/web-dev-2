import {
  MENU_ITEM_SYNC_KEYS,
  MENU_SYNC_KEYS,
  normalizeNumericId,
} from '../shared.js'

export function createAdminMenuModule(ctx) {
  const {
    appState,
    adminMenuForm,
    adminMenuItemForm,
    setStatus,
    requireBackendForWrite,
    post,
    del,
  } = ctx

  function resetAdminMenuForm() {
    Object.assign(adminMenuForm, ctx.blankMenu())
    setStatus('Menu form cleared.', 'info')
  }

  function resetAdminMenuItemForm() {
    Object.assign(adminMenuItemForm, ctx.blankMenuItem())
    setStatus('Menu item form cleared.', 'info')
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
    deleteMenu,
    deleteMenuItem,
    resetAdminMenuForm,
    resetAdminMenuItemForm,
    submitMenuForm,
    submitMenuItemForm,
  }
}
