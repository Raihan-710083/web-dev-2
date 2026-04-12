import Badge from './Badge.vue'

export default {
  title: 'Atoms/Badge',
  component: Badge,
  args: {
    variant: 'primary',
    size: 'md',
  },
  render: (args) => ({
    components: { Badge },
    setup() {
      return { args }
    },
    template: '<Badge v-bind="args">Featured</Badge>',
  }),
}

export const Primary = {}

export const Success = {
  args: {
    variant: 'success',
  },
  render: (args) => ({
    components: { Badge },
    setup() {
      return { args }
    },
    template: '<Badge v-bind="args">Confirmed</Badge>',
  }),
}

export const Warning = {
  args: {
    variant: 'warning',
  },
  render: (args) => ({
    components: { Badge },
    setup() {
      return { args }
    },
    template: '<Badge v-bind="args">Pending</Badge>',
  }),
}
