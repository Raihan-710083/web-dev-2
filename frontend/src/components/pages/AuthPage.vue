<script setup>
const emit = defineEmits(['set-auth-mode', 'submit-auth'])

const props = defineProps({
  authMode: { type: String, required: true },
  authForm: { type: Object, required: true },
  isLoading: { type: Boolean, default: false },
})

function switchMode(mode) {
  if (props.authMode === mode) return

  props.authForm.name = ''
  props.authForm.email = ''
  props.authForm.password = ''
  props.authForm.confirmPassword = ''
  emit('set-auth-mode', mode)
}
</script>

<template>
  <section class="mx-auto max-w-3xl">
    <article class="glass-panel rounded-[36px] p-8 sm:p-10">
      <p class="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Authentication</p>
      <h1 class="mt-2 font-serif text-4xl text-stone-900">{{ authMode === 'login' ? 'Sign in to continue' : 'Create your customer account' }}</h1>
      <p class="mt-4 max-w-2xl text-sm leading-7 text-stone-600">
        Customer and administrator access is handled through the backend authentication endpoints with role-based protection for admin actions.
      </p>

      <div class="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <aside class="rounded-[28px] bg-stone-900 p-6 text-white">
          <p class="text-xs font-semibold uppercase tracking-[0.25em] text-stone-300">Quick access</p>
          <h2 class="mt-4 font-serif text-3xl">Seeded accounts</h2>
          <div class="mt-6 space-y-5 text-sm leading-6 text-stone-100">
            <div>
              <p class="font-semibold">Customer account</p>
              <p>`jamie@tabletrail.demo` / `welcome123`</p>
            </div>
            <div>
              <p class="font-semibold">Administrator account</p>
              <p>`admin@tabletrail.demo` / `admin123`</p>
            </div>
          </div>
        </aside>

        <div class="rounded-[28px] bg-white p-6 shadow-[0_18px_50px_rgba(60,40,28,0.09)]">
          <div class="mb-5 flex w-full rounded-full bg-stone-100 p-1 text-sm font-semibold text-stone-600" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              :aria-selected="authMode === 'login'"
              class="flex-1 rounded-full px-5 py-2.5 transition"
              :class="authMode === 'login' ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:bg-white/70 hover:text-stone-900'"
              @click="switchMode('login')"
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="authMode === 'register'"
              class="flex-1 rounded-full px-5 py-2.5 transition"
              :class="authMode === 'register' ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:bg-white/70 hover:text-stone-900'"
              @click="switchMode('register')"
            >
              Register
            </button>
          </div>

          <form class="grid gap-4" @submit.prevent="emit('submit-auth')">
            <div v-if="authMode === 'register'" class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="auth-name">Full name</label>
              <input id="auth-name" v-model="authForm.name" class="field-input" type="text" placeholder="Full name" autocomplete="name" required />
            </div>
            <div class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="auth-email">Email address</label>
              <input id="auth-email" v-model="authForm.email" class="field-input" type="email" placeholder="Email address" autocomplete="email" required />
            </div>
            <div class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="auth-password">Password</label>
              <input id="auth-password" v-model="authForm.password" class="field-input" type="password" placeholder="Password" :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'" required minlength="8" />
            </div>
            <div v-if="authMode === 'register'" class="grid gap-2">
              <label class="text-sm font-medium text-stone-700" for="auth-confirm-password">Confirm password</label>
              <input id="auth-confirm-password" v-model="authForm.confirmPassword" class="field-input" type="password" placeholder="Confirm password" autocomplete="new-password" required minlength="8" />
            </div>
            <button type="submit" class="rounded-[20px] bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-70" :disabled="isLoading">
              {{ isLoading ? 'Please wait...' : authMode === 'login' ? 'Sign in' : 'Create account' }}
            </button>
          </form>
        </div>
      </div>
    </article>
  </section>
</template>
