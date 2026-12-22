<template>
  <div
    :lang="locale"
    class="wedding-page min-h-dvh pb-12 text-stone-700 base-font"
  >
    <div class="heart-welcome wedding-petals" aria-hidden="true">
      <span
        v-for="index in 12"
        :key="index"
        class="wedding-petal"
        :style="{ '--i': index }"
      />
    </div>
    <a class="skip-link" href="#wedding-content">{{
      t("a11y.skipToContent")
    }}</a>
    <header
      class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-6"
    >
      <span class="text-xs tracking-widest" dir="ltr"
        >14 / 11 / 2026</span
      >
      <LanguageSelector
        class="border-yellow-800/30 text-yellow-800 focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-yellow-800"
      />
    </header>

    <main
      id="wedding-content"
      class="wedding-card mt-4 max-w-3xl text-center"
    >
      <div class="wedding-frame" aria-hidden="true">
        <span v-for="corner in 4" :key="corner" class="wedding-frame__corner" />
      </div>
      <div class="px-4">
        <p class="title-font text-2xl leading-relaxed text-yellow-800 mb-5 mx-4">
          {{ t("wedding.eyebrow") }}
        </p>
        <div class="leading-loose" :class="locale == 'ar' ? '' : 'mb-5'">
          {{ t("wedding.title") }}
        </div>
        <h1
          class="text-7xl leading-snug font-normal text-yellow-800 flex flex-wrap flex-col justify-center names-font px-4"
          :class="locale == 'ar' ? 'mb-9' : ''"
        >
          <p>{{ t("wedding.nour") }}</p>
          <p :class="locale == 'ar' ? 'px-5 text-3xl' : 'px-2'">
            {{ t("wedding.and") }}
          </p>
          <p>{{ t("wedding.fatma") }}</p>
        </h1>
      </div>

      <h2 id="wedding-countdown" class="mb-10 font-normal">
        <span class="block text-base text-yellow-800 text-xl my-4">
          {{
            eventStatus === "happening"
              ? t("wedding.celebrating")
              : eventStatus === "finished"
                ? t("wedding.thankYou")
                : t("wedding.countdown")
          }}
        </span>
        <span
          v-if="eventStatus === 'upcoming'"
          class="mt-4 flex items-start justify-center gap-1 sm:gap-3"
          dir="ltr"
        >
          <template v-for="(unit, index) in countdownUnits" :key="unit.name">
            <span
              v-if="index"
              class="text-2xl leading-snug text-yellow-800/50 sm:text-5xl"
              aria-hidden="true"
              >:</span
            >
            <span>
              <strong
                :data-countdown="unit.name"
                class="block min-w-[2ch] text-2xl leading-snug font-normal tabular-nums sm:text-5xl mb-3"
                >{{
                  unit.value === null ? "--" : numberFormat.format(unit.value)
                }}</strong
              >
              <small class="block text-sm text-yellow-800">{{
                t(`wedding.${unit.name}`)
              }}</small>
            </span>
          </template>
        </span>
      </h2>

      <div
        class="mx-auto my-6 flex items-center justify-center gap-4"
        aria-hidden="true"
      >
        <span class="h-px w-25 bg-yellow-800/30" />
        <span class="size-2 rotate-45 bg-yellow-800/50" />
        <span class="h-px w-25 bg-yellow-800/30" />
      </div>

      <figure class="mx-auto mb-2 w-1/2">
        <img
          src="~/assets/images/ktbketab-central-photo.png"
          :alt="t('wedding.imageAlt')"
          width="600"
          height="440"
          class="block h-auto w-full rounded-t-full rounded-b-sm bg-amber-50"
        />
      </figure>

      <section aria-labelledby="poem">
        <div class="flex flex-col justify-center px-2 my-4 text gap-2">
          <p class="title-font">{{ t("wedding.poem1") }}</p>
          <span
            class="self-center size-1 translate-y-1 rotate-45 bg-yellow-800/50"
          />
          <p class="title-font">{{ t("wedding.poem2") }}</p>
        </div>
      </section>

      <div
        class="grid grid-cols-1 gap-8 border-y border-yellow-800/30 py-4 sm:grid-cols-2"
      >
        <section>
          <h2 class="font-bold text-yellow-800" :class="locale=='ar'?'mb-4':''">
            {{ t("wedding.when") }}
          </h2>
          <p class="text-sm leading-relaxed text-stone-500" :class="locale=='ar'?'mb-1':''">
            {{ t("wedding.afterPrayer") }}
          </p>
          <time :datetime="weddingDate" class="text-base leading-loose"
            >{{ dateLabel }}<br /><span>{{ timeLabel }}</span></time
          >
          <p class="text-xs leading-relaxed text-stone-500">
            {{ t("wedding.timezone") }}
          </p>
        </section>
        <section class="border-t border-yellow-800/20 pt-4 sm:border-0 sm:pt-0">
          <h2 class="font-bold text-yellow-800" :class="locale=='ar'?'mb-4':''">
            {{ t("wedding.where") }}
          </h2>
          <p class="text-base leading-loose" :class="locale=='ar'?'mb-1':''">{{ t("wedding.venue") }}</p>
          <address
            class="text-sm leading-relaxed text-stone-500 not-italic" :class="locale=='ar'?'mb-2':''"
          >
            {{ t("wedding.address") }}
          </address>
          <a
            :href="mapsUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-3 inline-block text-sm text-yellow-900"
            >{{ t("wedding.maps") }} <span aria-hidden="true">&nearr;</span></a
          >
        </section>
      </div>
      <footer class="pt-8 px-4 text-2xl leading-relaxed text-yellow-800 title-font flex-wrap flex flex-col">
        {{ t("wedding.closing1") }} <br />
        {{ t("wedding.closing2") }}
      </footer>
    </main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false });

const { t, locale } = useI18n();
// Mock venue and timezone: replace these together when the location is confirmed.
const weddingDate = "2026-11-14T14:45:00+02:00";
const weddingEndDate = "2026-11-14T18:00:00+02:00";
const timeZone = "Africa/Cairo";
const mapsUrl = "https://maps.app.goo.gl/NBKamN4HbT8LBdVh8";
const now = ref<number | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;
const remainingSeconds = computed(() =>
  now.value === null
    ? null
    : Math.max(0, Math.floor((Date.parse(weddingDate) - now.value) / 1000)),
);
const eventStatus = computed(() => {
  if (now.value === null || now.value < Date.parse(weddingDate)) return "upcoming";
  if (now.value < Date.parse(weddingEndDate)) return "happening";
  return "finished";
});
const countdownUnits = computed(() => [
  {
    name: "days",
    value:
      remainingSeconds.value === null
        ? null
        : Math.floor(remainingSeconds.value / 86400),
  },
  {
    name: "hours",
    value:
      remainingSeconds.value === null
        ? null
        : Math.floor(remainingSeconds.value / 3600) % 24,
  },
  {
    name: "minutes",
    value:
      remainingSeconds.value === null
        ? null
        : Math.floor(remainingSeconds.value / 60) % 60,
  },
  {
    name: "seconds",
    value: remainingSeconds.value === null ? null : remainingSeconds.value % 60,
  },
]);
const dateLabel = computed(() =>
  new Intl.DateTimeFormat(locale.value, {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(weddingDate)),
);
const timeLabel = computed(() =>
  new Intl.DateTimeFormat(locale.value, {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(weddingDate)),
);
const numberFormat = computed(
  () => new Intl.NumberFormat(locale.value, { minimumIntegerDigits: 2 }),
);

useHead(() => ({
  title: `${t("wedding.head")}: ${t("wedding.nour")} ${t("wedding.and")} ${t("wedding.fatma")}`,
  link: [
    {
      key: "favicon",
      rel: "icon",
      type: "image/svg+xml",
      href: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"%3E%3Cg fill="none" stroke="%23a16207" stroke-width="3"%3E%3Ccircle cx="12" cy="19" r="9"/%3E%3Ccircle cx="21" cy="19" r="9"/%3E%3Cpath d="m17 6 4-4 4 4-4 4Z"/%3E%3C/g%3E%3C/svg%3E',
    },
  ],
  meta: [
    { name: "description", content: t("wedding.invitation") },
    { name: "theme-color", content: "#fffcf7" },
  ],
}));

onMounted(() => {
  now.value = Date.now();
  timer = setInterval(() => {
    now.value = Date.now();
  }, 1000);
});
onUnmounted(() => clearInterval(timer));
</script>

<style scoped>
.wedding-page {
  background-image: url("~/assets/images/ktbketab-background-photo.png");
  background-repeat: no-repeat;
  background-position: center top;
  background-size: cover;
  position: relative;
  min-height: 100vh;
  padding-bottom: 5rem;
}
.wedding-card {
  position: relative;
  width: calc(100% - 1.5rem);
  margin-inline: auto;
  padding: clamp(4.5rem, 23vw, 2rem) clamp(0.75rem, 4vw, 2.5rem);
  border: 1px solid #987e58;
  border-radius: 3rem;
  background: #fffbed;
}
.wedding-frame {
  position: absolute;
  inset: 8px;
  border: 1px dashed #987e5880;
  border-radius: 2.5rem;
  pointer-events: none;
}
.wedding-frame::before,
.wedding-frame::after {
  content: "";
  position: absolute;
  left: calc(50% - 5px);
  width: 10px;
  height: 10px;
  border: 1px solid #987e58;
  background: #fffcf7;
  transform: rotate(45deg);
}
.wedding-frame::before {
  top: -5px;
}
.wedding-frame::after {
  bottom: -5px;
}
.wedding-frame__corner {
  position: absolute;
  top: 6px;
  left: 6px;
  width: clamp(100px, 23vw, 180px);
  height: clamp(100px, 23vw, 180px);
  background:
    url("~/assets/images/wedding-botanicals-top.svg") center / contain no-repeat;
}
.wedding-frame__corner:nth-child(even) {
  left: auto;
  right: 6px;
  transform: scaleX(-1);
}
.wedding-frame__corner:nth-child(n + 3) {
  top: auto;
  bottom: 6px;
  background:
    url("~/assets/images/wedding-botanicals-bottom.svg") center / contain
      no-repeat;
}
.wedding-frame__corner::before,
.wedding-frame__corner::after {
  content: "";
  position: absolute;
  background: url("~/assets/images/wedding-rose.png") center / contain no-repeat;
}
.wedding-frame__corner::before {
  top: 18%;
  left: -1%;
  width: 44%;
  height: 41%;
  transform: rotate(-12deg);
}
.wedding-frame__corner::after {
  top: 1%;
  left: 71%;
  width: 21%;
  height: 20%;
  transform: rotate(26deg);
}
.wedding-frame__corner:nth-child(n + 3)::before {
  top: auto;
  bottom: 18%;
}
.wedding-frame__corner:nth-child(n + 3)::after {
  top: auto;
  bottom: 1%;
}
.wedding-card h1:lang(en) {
  font-size: clamp(2.25rem, 10vw, 4.5rem);
}
.wedding-petal {
  position: absolute;
  top: -2rem;
  left: calc(var(--i) * 8% - 4%);
  width: 12px;
  height: 18px;
  border-radius: 80% 15% 70% 35%;
  background: linear-gradient(135deg, #f35438, #d94b4b 65%, #9f2438);
  opacity: 0;
  animation: petal-fall 7s ease-in calc(var(--i) * -600ms) infinite;
}
.wedding-petal:nth-child(even) {
  width: 9px;
  height: 14px;
  --drift: -3rem;
  --turn: -160deg;
}
@keyframes petal-fall {
  0% {
    opacity: 0;
    transform: translate(0, 0) rotate(0deg);
  }
  15% {
    opacity: 0.8;
  }
  75% {
    opacity: 0.6;
  }
  100% {
    opacity: 0;
    transform: translate(var(--drift, 2rem), 100vh) rotate(var(--turn, 210deg));
  }
}
@media (max-width: 639px) {
  .wedding-petal:nth-child(even) {
    display: none;
  }
}
.names-font:lang(ar) {
  font-family: Diwani, serif;
}
.names-font:lang(en) {
  font-family: Rustic, serif;
}
.base-font:lang(ar) {
  font-family: Amiri, serif;
}
.base-font:lang(en) {
  font-family: times, serif;
}
.title-font:lang(ar){
  font-family: reqaa, serif;
}
.title-font:lang(en){
  font-family: Rustic, serif;
}
</style>
