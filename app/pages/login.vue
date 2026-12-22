<template>
  <main id="main-content" class="login-page">
    <div class="login-page__texture" aria-hidden="true" />
    <header class="login-topbar">
      <div class="brand">
        <UIcon name="i-lucide-heart" class="brand__mark" aria-hidden="true" />
        <span>{{ t('brand.name') }}</span>
      </div>
      <LanguageSelector />
    </header>

    <section class="login-stage">
      <div class="love-letter" aria-hidden="true">
        <span class="love-letter__line" />
        <span class="love-letter__heart">♥</span>
      </div>

      <div class="login-copy">
        <p class="eyebrow">{{ t('login.eyebrow') }}</p>
        <h1>{{ t('login.title') }}</h1>
        <p>{{ t('login.intro') }}</p>
      </div>

      <form class="login-card" novalidate @submit.prevent="submit">
        <div class="form-field">
          <label for="email">{{ t('login.email') }}</label>
          <UInput
            id="email"
            v-model="email"
            type="email"
            autocomplete="email"
            size="xl"
            icon="i-lucide-mail"
            :placeholder="t('login.emailPlaceholder')"
            :aria-invalid="Boolean(emailError)"
            :aria-describedby="emailError ? 'email-error' : undefined"
          />
          <p v-if="emailError" id="email-error" class="field-error" role="alert">{{ emailError }}</p>
        </div>

        <div class="form-field">
          <label for="password">{{ t('login.password') }}</label>
          <UInput
            id="password"
            v-model="password"
            :type="passwordVisible ? 'text' : 'password'"
            autocomplete="current-password"
            size="xl"
            icon="i-lucide-lock-keyhole"
            :placeholder="t('login.passwordPlaceholder')"
            :aria-invalid="Boolean(passwordError)"
            :aria-describedby="passwordError ? 'password-error' : undefined"
          >
            <template #trailing>
              <UButton
                type="button"
                color="neutral"
                variant="link"
                :icon="passwordVisible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                :aria-label="t(passwordVisible ? 'a11y.hidePassword' : 'a11y.showPassword')"
                @click="passwordVisible = !passwordVisible"
              />
            </template>
          </UInput>
          <p v-if="passwordError" id="password-error" class="field-error" role="alert">{{ passwordError }}</p>
        </div>

        <div v-if="auth.state.value.error" class="form-alert" role="alert">
          <strong>{{ t('auth.configurationTitle') }}</strong>
          <span>{{ t('auth.configurationBody') }}</span>
        </div>
        <p v-else-if="formError" class="form-alert" role="alert">{{ formError }}</p>

        <UButton type="submit" size="xl" block color="primary" :loading="submitting" :disabled="submitting || Boolean(auth.state.value.error)">
          {{ submitting ? t('login.submitting') : t('login.submit') }}
        </UButton>
      </form>
    </section>

    <p class="login-footer">{{ t('brand.tagline') }}</p>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const { t } = useI18n()
const auth = useAuth()
const email = ref('')
const password = ref('')
const passwordVisible = ref(false)
const submitting = ref(false)
const emailError = ref('')
const passwordError = ref('')
const formError = ref('')

function validate(): boolean {
  emailError.value = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : t('login.validationEmail')
  passwordError.value = password.value.length > 0 ? '' : t('login.validationPassword')
  return !emailError.value && !passwordError.value
}

async function submit(): Promise<void> {
  formError.value = ''
  if (!validate()) return

  submitting.value = true
  try {
    await auth.login(email.value.trim(), password.value)
    await navigateTo('/')
  } catch (error) {
    const code = auth.authErrorCode(error)
    formError.value = code === 'auth/invalid-credential' || code === 'auth/invalid-email'
      ? t('login.invalidCredentials')
      : code === 'auth/too-many-requests'
        ? t('login.tooManyRequests')
        : t('login.genericError')
  } finally {
    submitting.value = false
  }
}
</script>
