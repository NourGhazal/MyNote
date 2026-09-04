<script setup lang="ts">
import { MESSAGE_MAX_LENGTH, normalizeMessageText, validateMessage } from '~/utils/message'

const emit = defineEmits<{
  submit: [text: string]
  playHearts: []
}>()

defineProps<{ submitting: boolean }>()

const { t } = useI18n()
const text = ref('')
const touched = ref(false)
const errorKey = computed(() => touched.value ? validateMessage(text.value) : null)

function submit(): void {
  touched.value = true
  if (validateMessage(text.value)) return
  emit('submit', normalizeMessageText(text.value))
}
function playHearts():void{
  emit("playHearts")
}

function clear(): void {
  text.value = ''
  touched.value = false
}

defineExpose({ clear })
</script>

<template>
  <section class="composer-card" aria-labelledby="composer-title">
    <div class="composer-card__heading">
      <div>
        <p class="eyebrow">{{ t('composer.hint') }}</p>
        <h1 id="composer-title">{{ t('composer.title') }}</h1>
      </div>
      <UButton variant="ghost" @click="playHearts">
        <span class="composer-card__seal" aria-hidden="true">♥</span>
      </UButton>
      
    </div>

    <form @submit.prevent="submit">
      <label class="sr-only" for="note-text">{{ t('composer.label') }}</label>
      <UTextarea
        id="note-text"
        v-model="text"
        :rows="3"
        autoresize
        :maxlength="MESSAGE_MAX_LENGTH + 1"
        :placeholder="t('composer.placeholder')"
        :aria-invalid="Boolean(errorKey)"
        :aria-describedby="errorKey ? 'composer-error composer-count' : 'composer-count'"
        class="note-textarea"
        @blur="touched = true"
      />
      <div class="composer-card__footer">
        <div>
          <p id="composer-count" class="character-count" :class="{ 'character-count--over': text.length > MESSAGE_MAX_LENGTH }">
            {{ t('composer.characterCount', { count: text.length, max: MESSAGE_MAX_LENGTH }) }}
          </p>
          <p v-if="errorKey" id="composer-error" class="field-error" role="alert">
            {{ errorKey === 'required' ? t('composer.required') : t('composer.tooLong', { max: MESSAGE_MAX_LENGTH }) }}
          </p>
        </div>
        <UButton type="submit" size="lg" color="primary" icon="i-lucide-send" :loading="submitting" :disabled="submitting">
          {{ submitting ? t('composer.submitting') : t('composer.submit') }}
        </UButton>
      </div>
    </form>
  </section>
</template>
