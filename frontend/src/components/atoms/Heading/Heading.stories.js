import Heading from './Heading.vue'

export default {
  title: 'Atoms/Heading',
  component: Heading,
  args: {
    level: 2,
    size: 'auto',
  },
  render: (args) => ({
    components: { Heading },
    setup() {
      return { args }
    },
    template: '<Heading v-bind="args">Restaurant Reservation System</Heading>',
  }),
}

export const PageTitle = {
  args: {
    level: 1,
  },
}

export const SectionTitle = {
  args: {
    level: 2,
  },
}

export const CardTitle = {
  args: {
    level: 3,
  },
}
