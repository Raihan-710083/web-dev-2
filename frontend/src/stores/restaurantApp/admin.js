import { createAdminMenuModule } from './admin/menus.js'
import { createAdminRestaurantModule } from './admin/restaurants.js'
import { createAdminTimeslotModule } from './admin/timeslots.js'

export function createAdminModule(ctx) {
  return {
    ...createAdminRestaurantModule(ctx),
    ...createAdminTimeslotModule(ctx),
    ...createAdminMenuModule(ctx),
  }
}
