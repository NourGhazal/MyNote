<script setup lang="ts">
definePageMeta({ layout: false });

const { t, locale } = useI18n();
const weddingDate = "2027-01-15T18:00:00+02:00";
const timeZone = "Africa/Cairo";
const now = ref<number | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;
const remainingSeconds = computed(() =>
  now.value === null
    ? null
    : Math.max(0, Math.floor((Date.parse(weddingDate) - now.value) / 1000)),
);
const hasStarted = computed(() => now.value !== null && now.value >= Date.parse(weddingDate));
const countdownUnits = computed(() => {
  const seconds = remainingSeconds.value;
  return [
    { name: "days", value: seconds === null ? null : Math.floor(seconds / 86400) },
    { name: "hours", value: seconds === null ? null : Math.floor(seconds / 3600) % 24 },
    { name: "minutes", value: seconds === null ? null : Math.floor(seconds / 60) % 60 },
    { name: "seconds", value: seconds === null ? null : seconds % 60 },
  ];
});
const dateLabel = computed(() =>
  new Intl.DateTimeFormat(locale.value, {
    timeZone, weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(new Date(weddingDate)),
);
const timeLabel = computed(() =>
  new Intl.DateTimeFormat(locale.value, {
    timeZone, hour: "numeric", minute: "2-digit", hour12: true,
  }).format(new Date(weddingDate)),
);
const numberFormat = computed(() => new Intl.NumberFormat(locale.value, { minimumIntegerDigits: 2 }));

useHead(() => ({
  title: `${t("weddingActual.head")}: ${t("weddingActual.nour")} ${t("weddingActual.and")} ${t("weddingActual.fatma")}`,
  link: [{
    key: "favicon", rel: "icon", type: "image/svg+xml",
    href: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"%3E%3Cg fill="none" stroke="%2392876d" stroke-width="3"%3E%3Ccircle cx="12" cy="19" r="9"/%3E%3Ccircle cx="21" cy="19" r="9"/%3E%3Cpath d="m17 6 4-4 4 4-4 4Z"/%3E%3C/g%3E%3C/svg%3E',
  }],
  meta: [
    { name: "description", content: t("weddingActual.invitation") },
    { name: "theme-color", content: "#fdfcf9" },
  ],
}));

onMounted(() => {
  now.value = Date.now();
  timer = setInterval(() => { now.value = Date.now(); }, 1000);
});
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <div :lang="locale" :dir="locale === 'ar' ? 'rtl' : 'ltr'" class="wedding-page base-font min-h-dvh">
    <div class="heart-welcome" aria-hidden="true">
      <span v-for="index in 12" :key="index" class="wedding-petal" :style="{ '--i': index }" />
    </div>
    <a class="skip-link" href="#wedding-content">{{ t("a11y.skipToContent") }}</a>
    <header class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-6">
      <span class="text-xs tracking-widest" dir="ltr">15 / 01 / 2027</span>
      <LanguageSelector class="border-stone-400/40 text-stone-700 focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-stone-600" />
    </header>

    <main id="wedding-content" class="wedding-card mt-4 max-w-3xl text-center">
      <div class="wedding-frame" aria-hidden="true">
        <span v-for="corner in 4" :key="corner" class="wedding-frame__corner" />
      </div>
      <div class="px-4">
        <p class="title-font bridal-accent mx-4 mb-5 text-2xl leading-relaxed">{{ t("weddingActual.eyebrow") }}</p>
        <p class="mx-auto mb-5 max-w-md leading-loose">{{ t("weddingActual.title") }}</p>
        <h1 class="names-font bridal-accent mb-9 flex flex-col items-center px-4 text-7xl font-normal leading-snug">
          <span>{{ t("weddingActual.nour") }}</span>
          <span class="my-2 text-3xl">{{ t("weddingActual.and") }}</span>
          <span>{{ t("weddingActual.fatma") }}</span>
        </h1>
      </div>

      <section aria-labelledby="wedding-countdown" class="mb-10">
        <h2 id="wedding-countdown" class="bridal-accent my-4 text-xl font-normal">
          {{ hasStarted ? t("weddingActual.celebrating") : t("weddingActual.countdown") }}
        </h2>
        <div v-if="!hasStarted" class="mt-5 flex items-start justify-center gap-2 sm:gap-4" dir="ltr">
          <template v-for="(unit, index) in countdownUnits" :key="unit.name">
            <span v-if="index" class="countdown-separator text-2xl leading-snug sm:text-5xl" aria-hidden="true">:</span>
            <div>
              <strong :data-countdown="unit.name" class="mb-3 block min-w-[2ch] text-2xl font-normal leading-snug tabular-nums sm:text-5xl">
                {{ unit.value === null ? "--" : numberFormat.format(unit.value) }}
              </strong>
              <small class="bridal-accent block text-sm">{{ t(`weddingActual.${unit.name}`) }}</small>
            </div>
          </template>
        </div>
      </section>

      <div class="wedding-divider" aria-hidden="true"><span>◇</span></div>
      <figure class="wedding-portrait mx-auto my-8 w-2/3 sm:w-1/2">
        <!-- Temporary original portrait; replace with the generated bridal portrait when available. -->
        <img src="~/assets/images/wedding-central-photo.png" :alt="t('weddingActual.imageAlt')" width="1086" height="1448" class="block h-auto w-full rounded-t-full rounded-b-sm">
      </figure>
      <div class="title-font my-6 flex flex-col gap-2 px-2 text-lg leading-relaxed">
        <p>{{ t("weddingActual.poem1") }}</p>
        <span class="bridal-accent text-xs" aria-hidden="true">◇</span>
        <p>{{ t("weddingActual.poem2") }}</p>
      </div>

      <div class="wedding-details grid grid-cols-1 gap-6 py-6 sm:grid-cols-2">
        <section aria-labelledby="wedding-when">
          <h2 id="wedding-when" class="bridal-accent mb-3 font-bold">{{ t("weddingActual.when") }}</h2>
          <time :datetime="weddingDate" class="text-base leading-loose">{{ dateLabel }}<br>{{ timeLabel }}</time>
          <p class="mt-1 text-xs text-stone-500">{{ t("weddingActual.timezone") }}</p>
        </section>
        <section aria-labelledby="wedding-where" class="venue-details pt-6 sm:pt-0">
          <h2 id="wedding-where" class="bridal-accent mb-3 font-bold">{{ t("weddingActual.where") }}</h2>
          <p class="text-base leading-loose">{{ t("weddingActual.venue") }}</p>
          <p class="text-sm leading-relaxed text-stone-500">{{ t("weddingActual.address") }}</p>
        </section>
      </div>
      <footer class="title-font bridal-accent flex flex-col gap-2 px-4 pt-8 text-2xl leading-relaxed">
        <p>{{ t("weddingActual.closing1") }}</p>
        <p>{{ t("weddingActual.closing2") }}</p>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.wedding-page {
  position: relative;
  isolation: isolate;
  padding-bottom: 5rem;
  color: #57534e;
  background: #fdfcf9;
}
.wedding-page::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;
  background: url("~/assets/images/ktbketab-background-photo.png") center top / cover no-repeat;
  filter: saturate(0.8);
  opacity: 0.75;
}
.bridal-accent { color: #99565c; }
.wedding-card {
  position: relative;
  width: calc(100% - 1.5rem);
  margin-inline: auto;
  padding: clamp(4.5rem, 12vw, 6rem) clamp(0.75rem, 4vw, 2.5rem);
  border: 1px solid #cba492;
  border-radius: 3rem;
  background: #fffdf9;
  box-shadow: 0 18px 70px #b9746514;
}
.wedding-frame {
  position: absolute;
  inset: 8px;
  border: 1px dashed #cba49280;
  border-radius: 2.5rem;
  pointer-events: none;
}
.wedding-frame::before, .wedding-frame::after {
  content: "";
  position: absolute;
  left: calc(50% - 5px);
  width: 10px;
  height: 10px;
  border: 1px solid #cba492;
  background: white;
  transform: rotate(45deg);
}
.wedding-frame::before { top: -5px; }
.wedding-frame::after { bottom: -5px; }
.wedding-frame__corner {
  position: absolute;
  top: 6px;
  left: 6px;
  width: clamp(90px, 23vw, 170px);
  height: clamp(90px, 23vw, 170px);
  background: url("~/assets/images/wedding-botanicals-top.svg") center / contain no-repeat;
  filter: saturate(0.85);
}
.wedding-frame__corner:nth-child(even) { left: auto; right: 6px; transform: scaleX(-1); }
.wedding-frame__corner:nth-child(n + 3) {
  top: auto;
  bottom: 6px;
  background-image: url("~/assets/images/wedding-botanicals-bottom.svg");
}
.wedding-frame__corner::before, .wedding-frame__corner::after {
  content: "";
  position: absolute;
  background: url("~/assets/images/wedding-rose.png") center / contain no-repeat;
  filter: saturate(0.8) brightness(1.1);
}
.wedding-frame__corner::before { top: 18%; left: -1%; width: 44%; height: 41%; transform: rotate(-12deg); }
.wedding-frame__corner::after { top: 1%; left: 71%; width: 21%; height: 20%; transform: rotate(26deg); }
.wedding-frame__corner:nth-child(n + 3)::before { top: auto; bottom: 18%; }
.wedding-frame__corner:nth-child(n + 3)::after { top: auto; bottom: 1%; }
.wedding-card h1:lang(en) { font-size: clamp(2.25rem, 10vw, 4.5rem); }
.countdown-separator { color: #cfaaa3; }
.wedding-divider { display: flex; align-items: center; justify-content: center; gap: 1rem; color: #b97b77; }
.wedding-divider::before, .wedding-divider::after { content: ""; width: 6rem; height: 1px; background: #e5c7be; }
.wedding-portrait { padding: 6px; border: 1px solid #e5c7be; border-radius: 50% 50% 4px 4px; background: white; }
.wedding-details { border-block: 1px solid #e5c7be; }
.venue-details { border-top: 1px solid #e5c7be; }
.wedding-petal {
  position: absolute;
  top: -2rem;
  left: calc(var(--i) * 8% - 4%);
  width: 12px;
  height: 18px;
  border: 1px solid #000;
  border-radius: 80% 15% 70% 35%;
  background: linear-gradient(135deg, #fff, #fff 45%, #e8e5df);
  box-shadow: 0 1px 3px #8e847333;
  opacity: 0;
  animation: petal-fall 9s ease-in calc(var(--i) * -700ms) infinite;
}
.wedding-petal:nth-child(even) { width: 9px; height: 14px; --drift: -3rem; --turn: -160deg; }
@keyframes petal-fall {
  0% { opacity: 0; transform: translate(0, 0) rotate(0deg); }
  15% { opacity: 0.9; }
  75% { opacity: 0.7; }
  100% { opacity: 0; transform: translate(var(--drift, 2rem), 100vh) rotate(var(--turn, 210deg)); }
}
@media (min-width: 640px) { .venue-details { border-top: 0; } }
@media (max-width: 639px) { .wedding-petal:nth-child(even) { display: none; } }
@media (prefers-reduced-motion: reduce) { .wedding-petal { animation: none; display: none; } }
.names-font:lang(ar) { font-family: Diwani, serif; }
.names-font:lang(en) { font-family: Rustic, serif; }
.base-font:lang(ar) { font-family: Amiri, serif; }
.base-font:lang(en) { font-family: times, serif; }
.title-font:lang(ar) { font-family: reqaa, serif; }
.title-font:lang(en) { font-family: Rustic, serif; }
</style>
