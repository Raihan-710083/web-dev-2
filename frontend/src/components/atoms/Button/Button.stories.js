import Button from './Button.vue'

export default {
  title: 'Atoms/Button',
  component: Button,
  args: {
    label: 'Reserve now',
    primary: true,
    size: 'medium',
  },
  argTypes: {
    backgroundColor: { control: 'color' },
  },
}

export const Primary = {}

export const Secondary = {
  args: {
    label: 'Learn more',
    primary: false,
  },
}

export const Large = {
  args: {
    label: 'Create reservation',
    size: 'large',
  },
}
