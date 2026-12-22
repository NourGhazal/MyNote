<template>
  <Teleport to="body">
    <div v-if="open" class="dialog-backdrop" @mousedown="onBackdrop">
      <section
        class="note-dialog avatar-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-editor-title"
        @keydown="onKeydown"
      >
        <header class="note-dialog__header">
          <h2 id="avatar-editor-title">{{ t("avatar.editorTitle") }}</h2>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            :aria-label="t('common.close')"
            :disabled="processing"
            @click="close"
          />
        </header>

        <p class="avatar-editor__intro">{{ t("avatar.editorBody") }}</p>
        <p v-if="loading" class="avatar-editor__loading" aria-live="polite">
          {{ t("common.loading") }}
        </p>
        <canvas
          ref="canvas"
          class="avatar-editor__canvas"
          :class="{ 'avatar-editor__canvas--loading': loading }"
          :width="PREVIEW_SIZE"
          :height="PREVIEW_SIZE"
          tabindex="0"
          :aria-label="t('avatar.preview')"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @keydown="onCanvasKeydown"
        />
        <p class="avatar-editor__hint">{{ t("avatar.dragHint") }}</p>

        <div class="avatar-editor__controls">
          <UButton
            color="neutral"
            variant="soft"
            icon="i-lucide-rotate-ccw"
            :aria-label="t('avatar.rotateLeft')"
            :disabled="loading || processing"
            @click="rotate(-90)"
          />
          <label class="avatar-editor__zoom">
            <span>{{ t("avatar.zoom") }}</span>
            <input
              v-model.number="zoom"
              type="range"
              min="1"
              max="3"
              step="0.05"
              :disabled="loading || processing"
            />
          </label>
          <UButton
            color="neutral"
            variant="soft"
            icon="i-lucide-rotate-cw"
            :aria-label="t('avatar.rotateRight')"
            :disabled="loading || processing"
            @click="rotate(90)"
          />
        </div>
        <p v-if="error" class="field-error" role="alert">{{ error }}</p>

        <footer class="note-dialog__footer">
          <div class="flex gap-4">
            <UButton
              color="primary"
              :loading="processing"
              :disabled="loading || processing || Boolean(error)"
              @click="save"
            >
              {{ t("avatar.upload") }}
            </UButton>
            <UButton
              type="button"
              color="neutral"
              variant="soft"
              icon="i-lucide-image-up"
              size="md"
              :disabled="processing"
              @click="chooseAnother"
            >
              {{ t("avatar.chooseAnother") }}
            </UButton>
          </div>
          <UButton
            type="button"
            color="primary"
            variant="ghost"
            :disabled="processing"
            @click="close"
            >{{ t("common.cancel") }}</UButton
          >
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import {
  getAvatarCropBounds,
  getAvatarDimensions,
} from "~/utils/avatar-editor";

const props = defineProps<{
  open: boolean;
  file: File | null;
}>();

const emit = defineEmits<{
  close: [];
  choose: [];
  save: [file: File];
}>();

const { t } = useI18n();
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
const PREVIEW_SIZE = 320;
const OUTPUT_SIZE = 512;
const HEIC_FILE = /\.(?:heic|heif)$/i;
const rotation = ref(0);
const zoom = ref(1);
const offsetX = ref(0);
const offsetY = ref(0);
const loading = ref(false);
const processing = ref(false);
const error = ref("");
const sourceWidth = ref(0);
const sourceHeight = ref(0);
let sourceImage: HTMLImageElement | null = null;
let sourceUrl: string | null = null;
let previouslyFocused: HTMLElement | null = null;
let pointerId: number | null = null;
let lastPointerX = 0;
let lastPointerY = 0;
let sourceVersion = 0;

function revokeSourceUrl(): void {
  sourceVersion += 1;
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = null;
}

function dimensions(): { width: number; height: number } {
  return getAvatarDimensions(
    sourceWidth.value,
    sourceHeight.value,
    rotation.value,
  );
}

function constrainPosition(): void {
  if (!sourceImage) return;
  const { maxX, maxY } = getAvatarCropBounds(
    sourceWidth.value,
    sourceHeight.value,
    rotation.value,
    zoom.value,
    PREVIEW_SIZE,
  );
  offsetX.value = Math.max(-maxX, Math.min(maxX, offsetX.value));
  offsetY.value = Math.max(-maxY, Math.min(maxY, offsetY.value));
}

function draw(target: HTMLCanvasElement | null = canvas.value): void {
  if (!target || !sourceImage) return;
  const context = target.getContext("2d");
  if (!context) return;

  const size = target.width;
  const { width, height } = dimensions();
  const ratio = size / PREVIEW_SIZE;
  const scale = Math.max(size / width, size / height) * zoom.value;
  context.clearRect(0, 0, size, size);
  context.save();
  context.translate(
    size / 2 + offsetX.value * ratio,
    size / 2 + offsetY.value * ratio,
  );
  context.rotate((rotation.value * Math.PI) / 180);
  context.scale(scale, scale);
  context.drawImage(
    sourceImage,
    -sourceImage.width / 2,
    -sourceImage.height / 2,
  );
  context.restore();
}

function resetEditor(): void {
  rotation.value = 0;
  zoom.value = 1;
  offsetX.value = 0;
  offsetY.value = 0;
  error.value = "";
}

async function loadFile(file: File): Promise<void> {
  revokeSourceUrl();
  const version = sourceVersion;
  resetEditor();
  loading.value = true;
  sourceImage = null;
  sourceWidth.value = 0;
  sourceHeight.value = 0;
  let source: Blob = file;
  let conversionError: unknown;
  try {
    if (HEIC_FILE.test(file.name) || /^image\/hei[cf]$/i.test(file.type)) {
      const { heicTo } = await import("heic-to");
      source = await heicTo({ blob: file, type: "image/jpeg", quality: 0.9 });
    }
  } catch (cause) {
    if (version !== sourceVersion) return;
    conversionError = cause;
    console.error("[avatar] HEIC conversion failed; trying native decoding", {
      name: file.name,
      type: file.type,
      size: file.size,
      error: cause,
    });
  }
  if (version !== sourceVersion) return;
  const url = URL.createObjectURL(source);
  sourceUrl = url;
  const image = new Image();
  image.onload = async () => {
    if (sourceUrl !== url) return;
    sourceImage = image;
    sourceWidth.value = image.naturalWidth;
    sourceHeight.value = image.naturalHeight;
    loading.value = false;
    await nextTick();
    draw();
  };
  image.onerror = (event) => {
    if (sourceUrl !== url) return;
    console.error("[avatar] Image decoding failed", {
      name: file.name,
      type: file.type,
      size: file.size,
      convertedType: source.type,
      conversionError,
      event,
    });
    loading.value = false;
    error.value = conversionError instanceof Error ? conversionError.message : t("avatar.processingError");
  };
  image.src = url;
}

watch([() => props.open, () => props.file], async ([open, file]) => {
  if (!open || !file) {
    revokeSourceUrl();
    previouslyFocused?.focus();
    return;
  }
  previouslyFocused =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  await nextTick();
  canvas.value?.focus();
  loadFile(file);
});

watch([rotation, zoom], () => {
  constrainPosition();
  draw();
});

watch([offsetX, offsetY], () => draw());

onBeforeUnmount(revokeSourceUrl);

function close(): void {
  if (!processing.value) emit("close");
}

function chooseAnother(): void {
  resetEditor();
  emit("choose");
}

function onBackdrop(event: MouseEvent): void {
  if (event.target === event.currentTarget) close();
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    event.preventDefault();
    close();
    return;
  }
  if (event.key !== "Tab" || !canvas.value) return;

  const dialog = canvas.value.closest<HTMLElement>('[role="dialog"]');
  const focusable = [
    ...(dialog?.querySelectorAll<HTMLElement>(
      "button:not([disabled]), input:not([disabled]), canvas:not([disabled])",
    ) ?? []),
  ];
  const first = focusable[0];
  const last = focusable.at(-1);
  if (!first || !last) return;

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function rotate(degrees: number): void {
  rotation.value = (rotation.value + degrees + 360) % 360;
}

function moveBy(x: number, y: number): void {
  offsetX.value += x;
  offsetY.value += y;
  constrainPosition();
}

function onPointerDown(event: PointerEvent): void {
  if (loading.value) return;
  pointerId = event.pointerId;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
  const target = event.currentTarget as HTMLCanvasElement;
  target.setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent): void {
  if (pointerId !== event.pointerId) return;
  moveBy(event.clientX - lastPointerX, event.clientY - lastPointerY);
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
}

function onPointerUp(event: PointerEvent): void {
  if (pointerId === event.pointerId) pointerId = null;
}

function onCanvasKeydown(event: KeyboardEvent): void {
  const moves: Record<string, [number, number]> = {
    ArrowUp: [0, -8],
    ArrowDown: [0, 8],
    ArrowLeft: [-8, 0],
    ArrowRight: [8, 0],
  };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  moveBy(...move);
}

async function save(): Promise<void> {
  if (!sourceImage) return;
  processing.value = true;
  error.value = "";
  try {
    const output = document.createElement("canvas");
    output.width = OUTPUT_SIZE;
    output.height = OUTPUT_SIZE;
    draw(output);
    const blob = await new Promise<Blob | null>((resolve) =>
      output.toBlob(resolve, "image/jpeg", 0.9),
    );
    if (!blob) throw new Error("Image processing failed");
    emit("save", new File([blob], "avatar.jpg", { type: "image/jpeg" }));
  } catch (cause) {
    error.value =
      cause instanceof Error ? cause.message : t("avatar.processingError");
  } finally {
    processing.value = false;
  }
}
</script>
