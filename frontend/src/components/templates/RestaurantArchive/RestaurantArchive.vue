<template>
  <div class="min-h-screen flex flex-col bg-gray-50">
    <Header :navigation-links="navigationLinks" />
    
    <main class="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div class="mb-8">
        <Heading :level="1" size="3xl" class="mb-2">
          Restaurant Directory
        </Heading>
        <Text as="p" size="lg" color="muted">
          Discover and book reservations at the best restaurants
        </Text>
      </div>
      
      
      <!-- Restaurant Grid -->
      <div v-if="restaurants && restaurants.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <RestaurantCard
          v-for="restaurant in restaurants"
          :key="restaurant.id"
          :restaurant="restaurant"
          @click="handleRestaurantClick"
        />
      </div>
      
      <!-- Empty State -->
      <div v-else class="text-center py-12">
        <Text as="p" size="lg" color="muted">
          No restaurants found.
        </Text>
      </div>
      
    </main>
    
    <Footer 
      :quick-links="footerQuickLinks"
      :legal-links="footerLegalLinks"
    />
  </div>
</template>

<script setup>
import Header from '../../organisms/Header/Header.vue';
import Footer from '../../organisms/Footer/Footer.vue';
import RestaurantCard from '../../organisms/RestaurantCard/RestaurantCard.vue';
import Heading from '../../atoms/Heading/Heading.vue';
import Text from '../../atoms/Text/Text.vue';

const props = defineProps({
  restaurants: {
    type: Array,
    default: () => [],
  },
  navigationLinks: {
    type: Array,
    default: () => [
      { name: 'Home', href: '/' },
      { name: 'Restaurants', href: '/restaurants' },
      { name: 'Reservations', href: '/reservations' },
      { name: 'About', href: '/about' },
    ],
  },
  footerQuickLinks: {
    type: Array,
    default: () => [
      { name: 'Home', href: '/' },
      { name: 'Restaurants', href: '/restaurants' },
      { name: 'Reservations', href: '/reservations' },
      { name: 'About', href: '/about' },
    ],
  },
  footerLegalLinks: {
    type: Array,
    default: () => [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookies' },
    ],
  },
});

const emit = defineEmits(['restaurant-click']);

const handleRestaurantClick = (restaurantId) => {
  emit('restaurant-click', restaurantId);
};
</script>