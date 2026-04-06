<template>
  <article class="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
    <div v-if="restaurant.image_url" class="h-48 bg-gray-200">
      <img :src="restaurant.image_url" :alt="restaurant.name" class="w-full h-full object-cover" />
    </div>
    <div class="p-6">
      <div class="flex items-start justify-between mb-3">
        <Badge :text="restaurant.cuisine" />
      </div>
      
      <Heading :level="3" size="xl" class="mb-3">
        <a 
          :href="`#/restaurants/${restaurant.id}`" 
          class="hover:text-blue-600 transition-colors"
          @click.prevent="$emit('click', restaurant.id)"
        >
          {{ restaurant.name }}
        </a>
      </Heading>
      
      <Text 
        as="p" 
        size="sm" 
        color="muted" 
        class="mb-4 line-clamp-3"
      >
        {{ truncatedDescription }}
      </Text>
      
      <div class="text-sm text-gray-600">
        <p>{{ restaurant.location }}</p>
        <p>{{ restaurant.contact }}</p>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import Heading from '../../atoms/Heading/Heading.vue';
import Text from '../../atoms/Text/Text.vue';
import Badge from '../../atoms/Badge/Badge.vue';

const props = defineProps({
  restaurant: {
    type: Object,
    required: true,
    validator: (value) => {
      return value.id && value.name && value.description && value.cuisine && value.location && value.contact;
    },
  },
});

defineEmits(['click']);

const truncatedDescription = computed(() => {
  const maxLength = 150;
  if (props.restaurant.description.length <= maxLength) {
    return props.restaurant.description;
  }
  return props.restaurant.description.substring(0, maxLength) + '...';
});
</script>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>