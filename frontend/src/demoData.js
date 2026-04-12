export const adminSeedUser = {
  id: 1,
  name: 'Floor Manager',
  email: 'admin@tabletrail.demo',
  password: 'admin123',
  role: 'admin',
}

const customerSeedUser = {
  id: 2,
  name: 'Jamie Rivera',
  email: 'jamie@tabletrail.demo',
  password: 'welcome123',
  role: 'user',
}

function futureDate(daysAhead) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + daysAhead)
  return date.toISOString().slice(0, 10)
}

function futureDateTime(daysAhead, time) {
  return `${futureDate(daysAhead)}T${time}`
}

export function createSeedState() {
  return {
    restaurants: [
      {
        id: 1,
        name: 'Ember & Thyme',
        heroTag: 'Open-fire dining',
        cuisine: 'Modern European',
        location: 'Amsterdam Centrum',
        contact: '+31 20 555 0144',
        image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
        priceRange: 'EUR 45-70',
        rating: '4.9',
        description:
          'A warm, design-forward dining room serving fire-roasted vegetables, dry-aged steaks, and seasonal tasting plates a short walk from the canals.',
        gallery: [
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80',
        ],
        menuSections: [
          {
            title: 'Starters',
            items: [
              { name: 'Charred Leek Veloute', description: 'Silky leek soup with smoked hazelnut crumb and brown butter oil.', price: '13' },
              { name: 'North Sea Tuna Crudo', description: 'Citrus-cured tuna with fennel pollen, capers, and olive ash.', price: '17' },
            ],
          },
          {
            title: 'Mains',
            items: [
              { name: 'Coal-Roasted Cauliflower', description: 'Tahini glaze, preserved lemon, and crispy chickpeas.', price: '23' },
              { name: 'Dry-Aged Ribeye', description: 'Grass-fed ribeye with confit shallots and peppercorn jus.', price: '36' },
            ],
          },
        ],
        timeslots: [
          { id: 101, date: futureDate(1), time: '18:00', availableSlots: 8 },
          { id: 102, date: futureDate(1), time: '20:15', availableSlots: 6 },
          { id: 103, date: futureDate(2), time: '19:00', availableSlots: 10 },
        ],
      },
      {
        id: 2,
        name: 'Saffron Harbor',
        heroTag: 'Coastal plates',
        cuisine: 'Mediterranean',
        location: 'Rotterdam Waterfront',
        contact: '+31 10 555 0198',
        image_url: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80',
        priceRange: 'EUR 32-55',
        rating: '4.7',
        description:
          'Fresh seafood, bright mezze, and sunset views come together in a lively waterfront space focused on shared plates and long-table dinners.',
        gallery: [
          'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1515669097368-22e68427d265?auto=format&fit=crop&w=1200&q=80',
        ],
        menuSections: [
          {
            title: 'Mezze',
            items: [
              { name: 'Whipped Feta', description: 'Roasted peppers, chili honey, and grilled sourdough.', price: '11' },
              { name: 'Octopus Skewers', description: 'Paprika oil, oregano salt, and lemon confit.', price: '16' },
            ],
          },
          {
            title: 'From the Grill',
            items: [
              { name: 'Harissa Sea Bass', description: 'Line-caught sea bass with saffron potatoes and herbs.', price: '28' },
              { name: 'Lamb Kofta Board', description: 'Coal-grilled kofta with yogurt, cucumber, and flatbread.', price: '25' },
            ],
          },
        ],
        timeslots: [
          { id: 201, date: futureDate(1), time: '17:30', availableSlots: 12 },
          { id: 202, date: futureDate(1), time: '19:45', availableSlots: 7 },
          { id: 203, date: futureDate(3), time: '18:30', availableSlots: 9 },
        ],
      },
      {
        id: 3,
        name: 'Juniper House',
        heroTag: 'Chef tasting room',
        cuisine: 'Contemporary Asian',
        location: 'Utrecht Oudegracht',
        contact: '+31 30 555 0130',
        image_url: 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=1200&q=80',
        priceRange: 'EUR 50-85',
        rating: '4.8',
        description:
          'An intimate tasting room pairing inventive pan-Asian dishes with botanical cocktails, designed for date nights, celebrations, and chef-led menu journeys.',
        gallery: [
          'https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=80',
        ],
        menuSections: [
          {
            title: 'Small Plates',
            items: [
              { name: 'Miso Eggplant Bao', description: 'Steamed bao buns with lacquered eggplant and sesame crunch.', price: '14' },
              { name: 'Yuzu Hamachi', description: 'Yellowtail sashimi with yuzu kosho and radish ribbons.', price: '18' },
            ],
          },
          {
            title: 'Signature Dishes',
            items: [
              { name: 'Black Garlic Ramen', description: 'Slow-braised mushroom broth, hand-cut noodles, and ajitama egg.', price: '24' },
              { name: 'Tea-Smoked Duck', description: 'Five-spice duck breast with plum glaze and grilled greens.', price: '31' },
            ],
          },
        ],
        timeslots: [
          { id: 301, date: futureDate(2), time: '18:15', availableSlots: 6 },
          { id: 302, date: futureDate(2), time: '20:30', availableSlots: 4 },
          { id: 303, date: futureDate(4), time: '19:00', availableSlots: 8 },
        ],
      },
    ],
    reservations: [
      {
        id: 1,
        code: 'RSV-0001',
        userId: customerSeedUser.id,
        restaurantId: 1,
        restaurantName: 'Ember & Thyme',
        timeslotId: 102,
        guests: 2,
       status: 'confirmed',
        notes: 'Window table if available.',
        datetime: futureDateTime(1, '20:15'),
        createdAt: new Date().toISOString(),
      },
    ],
    users: [adminSeedUser, customerSeedUser],
    currentUser: null,
    token: null,
    nextIds: {
      user: 3,
      restaurant: 4,
      reservation: 2,
      timeslot: 304,
    },
  }
}
