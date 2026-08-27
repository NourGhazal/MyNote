<script setup lang="ts">
import { MESSAGE_MAX_LENGTH, normalizeMessageText, validateMessage } from '~/utils/message'

const props = defineProps<{
  open: boolean
  mode: 'edit' | 'delete'
  initialText?: string
  busy: boolean
}>()

const emit = defineEmits<{
  close: []
  confirm: [text?: string]
}>()

const { t } = useI18n()
const dialog = useTemplateRef<HTMLElement>('dialog')
const text = ref('')
const touched = ref(false)
const errorKey = computed(() => touched.value ? validateMessage(text.value) : null)
let previouslyFocused: HTMLElement | null = null

watch(() => props.open, async (open) => {
  if (open) {
    previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    text.value = props.initialText ?? ''
    touched.value = false
    await nextTick()
    dialog.value?.focus()
  } else {
    previouslyFocused?.focus()
  }
})

function confirm(): void {
  if (props.mode === 'delete') {
    emit('confirm')
    return
  }

  touched.value = true
  if (validateMessage(text.value)) return
  emit('confirm', normalizeMessageText(text.value))
}

function onBackdrop(event: MouseEvent): void {
  if (event.target === event.currentTarget && !props.busy) emit('close')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && !props.busy) {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !dialog.value) return

  const focusable = [...dialog.value.querySelectorAll<HTMLElement>('button:not([disabled]), textarea:not([disabled])')]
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
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="dialog-backdrop" @mousedown="onBackdrop">
      <section
        ref="dialog"
        class="note-dialog"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        :aria-labelledby="`${mode}-dialog-title`"
        @keydown="onKeydown"
      >
        <header class="note-dialog__header">
          <h2 :id="`${mode}-dialog-title`">{{ mode === 'edit' ? t('edit.title') : t('deletion.title') }}</h2>
          <UButton color="neutral" variant="ghost" icon="i-lucide-x" :aria-label="t('common.close')" :disabled="busy" @click="emit('close')" />
        </header>

        <template v-if="mode === 'edit'">
          <label for="edit-note">{{ t('edit.label') }}</label>
          <UTextarea id="edit-note" v-model="text" autofocus :rows="5" :maxlength="MESSAGE_MAX_LENGTH + 1" :aria-invalid="Boolean(errorKey)" />
          <div class="dialog-meta">
            <p class="character-count">{{ t('composer.characterCount', { count: text.length, max: MESSAGE_MAX_LENGTH }) }}</p>
            <p v-if="errorKey" class="field-error" role="alert">
              {{ errorKey === 'required' ? t('composer.required') : t('composer.tooLong', { max: MESSAGE_MAX_LENGTH }) }}
            </p>
          </div>
        </template>
        <p v-else>{{ t('deletion.body') }}</p>

        <footer class="note-dialog__footer">
          <UButton color="neutral" variant="ghost" :disabled="busy" @click="emit('close')">{{ t('common.cancel') }}</UButton>
          <UButton :color="mode === 'delete' ? 'error' : 'primary'" :loading="busy" :disabled="busy" @click="confirm">
            {{ mode === 'edit' ? (busy ? t('edit.saving') : t('edit.save')) : (busy ? t('deletion.deleting') : t('deletion.confirm')) }}
          </UButton>
        </footer>
      </section>
    </div>
  </Teleport>
</template>
