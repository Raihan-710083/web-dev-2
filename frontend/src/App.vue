<script setup>
import { onMounted, unref } from 'vue'
import AppHeader from './components/layout/AppHeader.vue'
import StatusBanner from './components/layout/StatusBanner.vue'
import HomePage from './components/pages/HomePage.vue'
import RestaurantPage from './components/pages/RestaurantPage.vue'
import ReservationsPage from './components/pages/ReservationsPage.vue'
import AdminPage from './components/pages/AdminPage.vue'
import AuthPage from './components/pages/AuthPage.vue'
import { useRestaurantApp } from './stores/useRestaurantApp.js'

const app = useRestaurantApp()

onMounted(() => {
  app.initialize()
})
</script>

<template>
  <div class="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,248,235,0.95),_rgba(245,239,231,0.84)_38%,_rgba(230,224,216,0.88)_100%)] text-stone-900">
    <div class="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <AppHeader
        :current-user="app.appState.currentUser"
        :is-admin="unref(app.isAdmin)"
        :current-restaurant-id="unref(app.currentRestaurantId)"
        @navigate="app.navigate"
        @logout="app.logout"
      />

      <StatusBanner
        :tone="unref(app.statusTone)"
        :message="unref(app.statusMessage)"
        :runtime-mode="unref(app.runtimeMode)"
        :status-class="app.statusClass"
      />

      <main class="flex-1">
        <HomePage
          v-if="unref(app.currentView) === 'home'"
          :app-state="app.appState"
          :featured-restaurants="unref(app.featuredRestaurants)"
          :filtered-restaurants="unref(app.filteredRestaurants)"
          :search-query="unref(app.searchQuery)"
          :cuisine-filter="unref(app.cuisineFilter)"
          :location-filter="unref(app.locationFilter)"
          :cuisine-options="unref(app.cuisineOptions)"
          :location-options="unref(app.locationOptions)"
          @navigate="app.navigate"
          @select-restaurant="app.selectRestaurant"
          @update-search-query="app.setSearchQuery"
          @update-cuisine-filter="app.setCuisineFilter($event); app.applyRestaurantFilters()"
          @update-location-filter="app.setLocationFilter($event); app.applyRestaurantFilters()"
          @submit-search="app.submitRestaurantSearch"
        />

        <RestaurantPage
          v-else-if="unref(app.currentView) === 'restaurant' && unref(app.currentRestaurant)"
          :current-restaurant="unref(app.currentRestaurant)"
          :current-restaurant-groups="unref(app.currentRestaurantGroups)"
          :current-restaurant-options="unref(app.currentRestaurantOptions)"
          :reservation-form="app.reservationForm"
          :format-date="app.formatDate"
          :format-time="app.formatTime"
          @create-reservation="app.createReservation"
        />

        <ReservationsPage
          v-else-if="unref(app.currentView) === 'reservations'"
          :dashboard-stats="unref(app.dashboardStats)"
          :current-user-reservations="unref(app.currentUserReservations)"
          :editing-reservation-id="unref(app.editingReservationId)"
          :reservation-edit-form="app.reservationEditForm"
          :format-date-time="app.formatDateTime"
          :get-reservation-timeslot-options="app.getReservationTimeslotOptions"
          @navigate="app.navigate"
          @begin-reservation-edit="app.beginReservationEdit"
          @cancel-reservation-edit="app.resetReservationEditForm"
          @submit-reservation-edit="app.submitReservationEdit"
          @update-reservation-status="app.updateReservationStatus"
        />

        <AdminPage
          v-else-if="unref(app.currentView) === 'admin' && unref(app.isAdmin)"
          :admin-stats="unref(app.adminStats)"
          :app-state="app.appState"
          :admin-editing-restaurant-id="unref(app.adminEditingRestaurantId)"
          :admin-restaurant-form="app.adminRestaurantForm"
          :admin-timeslot-form="app.adminTimeslotForm"
          :admin-menu-form="app.adminMenuForm"
          :admin-menu-item-form="app.adminMenuItemForm"
          :admin-menu-options="unref(app.adminMenuOptions)"
          :format-date-time="app.formatDateTime"
          @reset-admin-restaurant-form="app.resetAdminRestaurantForm"
          @cancel-admin-restaurant-edit="app.cancelAdminRestaurantEdit"
          @reset-admin-timeslot-form="app.resetAdminTimeslotForm"
          @reset-admin-menu-form="app.resetAdminMenuForm"
          @reset-admin-menu-item-form="app.resetAdminMenuItemForm"
          @submit-restaurant-form="app.submitRestaurantForm"
          @begin-edit-restaurant="app.beginEditRestaurant"
          @upload-restaurant-image="app.uploadRestaurantImage"
          @delete-restaurant="app.deleteRestaurant"
          @add-timeslot="app.addTimeslot"
          @submit-menu-form="app.submitMenuForm"
          @delete-menu="app.deleteMenu"
          @submit-menu-item-form="app.submitMenuItemForm"
          @delete-menu-item="app.deleteMenuItem"
          @update-reservation-status="app.updateReservationStatus"
        />

        <AuthPage
          v-else
          :auth-mode="unref(app.authMode)"
          :auth-form="app.authForm"
          :is-loading="unref(app.isLoading)"
          @set-auth-mode="app.setAuthMode"
          @submit-auth="app.submitAuth"
        />
      </main>
    </div>
  </div>
</template>

<style scoped>
.glass-panel {
  background: rgba(255, 252, 248, 0.78);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(148, 126, 106, 0.15);
}

:global(.glass-panel) {
  background: rgba(255, 252, 248, 0.78);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(148, 126, 106, 0.15);
}

:global(.hero-panel) {
  background:
    linear-gradient(135deg, rgba(93, 46, 30, 0.95), rgba(159, 86, 49, 0.87)),
    radial-gradient(circle at top right, rgba(255, 226, 169, 0.28), transparent 38%);
}

:global(.restaurant-card) {
  transition:
    transform 180ms ease,
    box-shadow 180ms ease;
}

:global(.restaurant-card:hover) {
  transform: translateY(-4px);
  box-shadow: 0 26px 56px rgba(60, 40, 28, 0.16);
}

:global(.field-input) {
  width: 100%;
  border-radius: 20px;
  border: 1px solid rgba(89, 72, 56, 0.12);
  background: rgba(249, 247, 243, 0.96);
  padding: 0.9rem 1rem;
  font-size: 0.95rem;
  color: #29211b;
  outline: none;
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease,
    background-color 160ms ease;
}

:global(.field-input:focus) {
  border-color: rgba(89, 72, 56, 0.5);
  box-shadow: 0 0 0 4px rgba(214, 180, 130, 0.18);
  background: #fff;
}

:global(.nav-chip) {
  border-radius: 9999px;
  padding: 0.65rem 0.95rem;
  transition:
    background-color 160ms ease,
    color 160ms ease;
}

:global(.nav-chip:hover) {
  background: rgba(34, 24, 16, 0.08);
  color: #1d1209;
}
</style>
