<template>
  <div>
    <!-- Loading State -->
    <div v-if="loading" class="min-h-screen flex items-center justify-center">
      <div class="text-center">
        <div
          class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"
        ></div>
        <p class="text-gray-600">Loading restaurants...</p>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="min-h-screen flex items-center justify-center"
    >
      <div class="text-center max-w-md">
        <div class="text-red-600 text-5xl mb-4">⚠️</div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">
          Error Loading Restaurants
        </h2>
        <p class="text-gray-600 mb-4">{{ error }}</p>
        <button
          @click="fetchRestaurants"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>

    <!-- Restaurant Archive Template -->
    <RestaurantArchive
      v-else
      :restaurants="restaurants"
      @restaurant-click="handleRestaurantClick"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import RestaurantArchive from "../../templates/RestaurantArchive/RestaurantArchive.vue";
import { get } from "../../../utils/api.js";

const restaurants = ref([]);
const loading = ref(true);
const error = ref(null);

/**
 * Fetch restaurants from the API
 */
const fetchRestaurants = async () => {
  loading.value = true;
  error.value = null;

  try {
    const response = await get("/restaurants");

    if (!response.ok) {
      throw new Error(
        `Failed to fetch restaurants: ${response.status} ${response.statusText}`,
      );
    }

    const data = await response.json();
    restaurants.value = data;
  } catch (err) {
    console.error("Error fetching restaurants:", err);
    error.value =
      err.message || "Failed to load restaurants. Please try again later.";
    restaurants.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * Handle restaurant click event
 * @param {number} restaurantId - The ID of the clicked restaurant
 */
const handleRestaurantClick = (restaurantId) => {
  // Navigate to restaurant detail page
  console.log("Restaurant clicked:", restaurantId);
  // Example: router.push(`/restaurants/${restaurantId}`);
};

// Fetch restaurants when component is mounted
onMounted(() => {
  fetchRestaurants();
});
</script>