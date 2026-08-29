<script setup lang="ts">
import { validatePasswordChange } from '~/utils/password'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const auth = useAuth()
const toast = useToast()
const dialog = useTemplateRef<HTMLElement>('dialog')
const currentPassword = ref('')
const newPassword = ref('')
const confirmation = ref('')
const currentPasswordVisible = ref(false)
const newPasswordVisible = ref(false)
const error = ref('')
const busy = ref(false)
let previouslyFocused: HTMLElement | null = null

watch(() => props.open, async (open) => {
  if (open) {
    previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    currentPassword.value = ''
    newPassword.value = ''
    confirmation.value = ''
    currentPasswordVisible.value = false
    newPasswordVisible.value = false
    error.value = ''
    await nextTick()
    dialog.value?.focus()
  } else {
    previouslyFocused?.focus()
  }
})

function close(): void {
  if (!busy.value) emit('close')
}

function onBackdrop(event: MouseEvent): void {
  if (event.target === event.currentTarget) close()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key !== 'Tab' || !dialog.value) return

  const focusable = [...dialog.value.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])')]
  const first = focusable[0]
  const last = focusable.at(-1)
  if (!first || !last) return

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

async function submit(): Promise<void> {
  const validationError = validatePasswordChange(currentPassword.value, newPassword.value, confirmation.value)
  if (validationError) {
    error.value = t(`password.${validationError}`)
    return
  }

  error.value = ''
  busy.value = true
  try {
    await auth.changePassword(currentPassword.value, newPassword.value)
    toast.add({ title: t('password.success'), color: 'success' })
    emit('close')
  } catch (caught) {
    const code = auth.authErrorCode(caught)
    error.value = code === 'auth/invalid-credential' || code === 'auth/wrong-password'
      ? t('password.currentIncorrect')
      : code === 'auth/weak-password'
        ? t('password.newTooWeak')
        : t('password.error')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="dialog-backdrop" @mousedown="onBackdrop">
      <section
        ref="dialog"
        class="note-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        tabindex="-1"
        @keydown="onKeydown"
      >
        <header class="note-dialog__header">
          <h2 id="change-password-title">{{ t('password.title') }}</h2>
          <UButton color="neutral" variant="ghost" icon="i-lucide-x" :aria-label="t('common.close')" :disabled="busy" @click="close" />
        </header>

        <p class="password-dialog__intro">{{ t('password.intro') }}</p>
        <form class="password-dialog__form" @submit.prevent="submit">
          <div class="form-field">
            <label for="current-password">{{ t('password.current') }}</label>
            <UInput id="current-password" v-model="currentPassword" :type="currentPasswordVisible ? 'text' : 'password'" autocomplete="current-password" :disabled="busy">
              <template #trailing>
                <UButton
                  type="button"
                  color="neutral"
                  variant="link"
                  :icon="currentPasswordVisible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="t(currentPasswordVisible ? 'a11y.hidePassword' : 'a11y.showPassword')"
                  @click="currentPasswordVisible = !currentPasswordVisible"
                />
              </template>
            </UInput>
          </div>
          <div class="form-field">
            <label for="new-password">{{ t('password.new') }}</label>
            <UInput id="new-password" v-model="newPassword" :type="newPasswordVisible ? 'text' : 'password'" autocomplete="new-password" :disabled="busy">
              <template #trailing>
                <UButton
                  type="button"
                  color="neutral"
                  variant="link"
                  :icon="newPasswordVisible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="t(newPasswordVisible ? 'a11y.hidePassword' : 'a11y.showPassword')"
                  @click="newPasswordVisible = !newPasswordVisible"
                />
              </template>
            </UInput>
          </div>
          <div class="form-field">
            <label for="confirm-password">{{ t('password.confirm') }}</label>
            <UInput id="confirm-password" v-model="confirmation" :type="newPasswordVisible ? 'text' : 'password'" autocomplete="new-password" :disabled="busy">
              <template #trailing>
                <UButton
                  type="button"
                  color="neutral"
                  variant="link"
                  :icon="newPasswordVisible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="t(newPasswordVisible ? 'a11y.hidePassword' : 'a11y.showPassword')"
                  @click="newPasswordVisible = !newPasswordVisible"
                />
              </template>
            </UInput>
          </div>
          <p v-if="error" id="change-password-error" class="field-error" role="alert">{{ error }}</p>

          <footer class="note-dialog__footer">
            <UButton type="button" color="primary" variant="ghost" :disabled="busy" @click="close">{{ t('common.cancel') }}</UButton>
            <UButton type="submit" color="primary" :loading="busy" :disabled="busy">
              {{ busy ? t('password.changing') : t('password.submit') }}
            </UButton>
          </footer>
        </form>
      </section>
    </div>
  </Teleport>
</template>
