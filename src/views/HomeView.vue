<template>
  <!--
    Home app window content (Jiku OS): Jiku's profile book.
    The window around it is Win95; the document inside is Jiku's own: a pale
    blush sheet with one gingham margin, dark plum text and Lucky Star rose
    accents. Controls stay Win95 buttons. The layout follows the window's
    width (container query), not the browser's.
  -->
  <div class="book-frame">
    <article class="book bevel-sunken" :lang="currentLanguage">
      <div class="book__margin" aria-hidden="true"></div>

      <div class="book__page">
        <!-- Profile sheet -->
        <header
          class="sheet"
          v-motion
          :initial="{ opacity: 0, y: 8 }"
          :enter="{ opacity: 1, y: 0, transition: { type: 'keyframes', duration: 300, ease: 'easeOut' } }"
        >
          <div class="sheet__text">
            <h1 class="sheet__name">{{ t.hero.nickname }}</h1>
            <p class="sheet__intro">{{ t.hero.description }}</p>

            <!-- Latest news: newest first, dated, edited by hand. -->
            <section class="news" :aria-labelledby="ids.news">
              <h2 :id="ids.news" class="news__title">{{ t.home.newsTitle }}</h2>
              <ul class="news__list">
                <li v-for="item in t.home.news" :key="item.date + item.text" class="news__item">
                  <time :datetime="item.date" class="news__date">{{ item.date }}</time>
                  <span>{{ item.text }}</span>
                </li>
              </ul>
            </section>

            <ul class="sheet__links">
              <li v-for="soc in social" :key="soc.name">
                <a :href="soc.url" target="_blank" rel="noopener noreferrer" class="win-btn">
                  <Icon :icon="soc.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  {{ soc.name }}
                </a>
              </li>
            </ul>
          </div>

          <figure class="mug">
            <!-- Original pixel coffee mug with star-shaped steam. -->
            <svg
              class="mug__art"
              :viewBox="`0 0 ${MUG[0].length} ${MUG.length}`"
              shape-rendering="crispEdges"
              aria-hidden="true"
            >
              <rect
                v-for="px in mugPixels"
                :key="px.key"
                :x="px.x"
                :y="px.y"
                width="1"
                height="1"
                :fill="px.fill"
              />
            </svg>
            <figcaption class="mug__caption">sudo make me a coffee</figcaption>
          </figure>
        </header>

        <!-- Q&A: short questions, Jiku's own answers -->
        <section class="book__section" :aria-labelledby="ids.qa">
          <h2 :id="ids.qa" class="book__heading">{{ t.home.qaTitle }}</h2>

          <dl class="entries">
            <div v-for="item in t.home.qa" :key="item.q" class="entry">
              <dt class="entry__label">{{ item.q }}</dt>
              <dd class="entry__text">
                <p>{{ item.a }}</p>
              </dd>
            </div>
          </dl>
        </section>

        <!-- Shelf: a few things, each opening something real when it can -->
        <section class="book__section" :aria-labelledby="ids.shelf">
          <h2 :id="ids.shelf" class="book__heading">{{ t.home.shelfTitle }}</h2>

          <dl class="entries entries--three">
            <div v-for="item in t.home.shelf" :key="item.key" class="entry">
              <dt class="entry__label">
                <img
                  :src="shelfIcons[item.key]"
                  width="32"
                  height="32"
                  alt=""
                  aria-hidden="true"
                  class="entry__icon"
                />
                {{ item.title }}
              </dt>
              <dd class="entry__text">
                <p>{{ item.text }}</p>
                <a
                  v-if="item.key === 'osu'"
                  :href="OSU_URL"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="win-btn"
                >
                  <Icon icon="mingcute:external-link-line" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  {{ item.action }}
                </a>
                <button v-else-if="item.key === 'site'" type="button" class="win-btn" @click="openProjects">
                  <Icon icon="pixelarticons:folder" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  {{ item.action }}
                </button>
              </dd>
            </div>
          </dl>
        </section>

        <!-- Installed software (tools), a few with a short note -->
        <section class="book__section" :aria-labelledby="ids.tools">
          <h2 :id="ids.tools" class="book__heading">{{ t.home.techTitle }}</h2>
          <p class="book__note">{{ t.home.techText }}</p>

          <ul class="tools">
            <li v-for="tool in tools" :key="tool.name" class="tools__item">
              <Icon :icon="tool.icon" class="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {{ tool.name }}
                <span v-if="t.home.toolNotes[tool.name]" class="tools__note">{{ t.home.toolNotes[tool.name] }}</span>
              </span>
            </li>
          </ul>
        </section>

        <!-- Colophon (the former footer) -->
        <footer class="colophon">
          <p v-for="line in t.home.colophon" :key="line">{{ line }}</p>
        </footer>
      </div>
    </article>
  </div>
</template>

<script>
let homeCount = 0;
</script>

<script setup>
import { computed } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);

const { open: openApp } = useWindowManager();
const { viewport } = useCompanions();

const n = ++homeCount;
const ids = { news: `home-news-${n}`, qa: `home-qa-${n}`, shelf: `home-shelf-${n}`, tools: `home-tools-${n}` };

const social = [
  { url: "https://github.com/danial433", icon: "logos:github-icon", name: "GitHub" },
  { url: "https://osu.ppy.sh/users/20062395", icon: "simple-icons:osu", name: "osu!" },
  { url: "mailto:danialaqil433@gmail.com", icon: "mingcute:mail-fill", name: "Email" }
];

// Languages first, then tools (same lists the marquee used).
const tools = [
  { name: "Java", icon: "devicon:java" },
  { name: "HTML", icon: "devicon:html5" },
  { name: "CSS", icon: "devicon:css3" },
  { name: "PHP", icon: "devicon:php" },
  { name: "MySQL", icon: "devicon:mysql" },
  { name: "Vue", icon: "devicon:vuejs" },
  { name: "Javascript", icon: "devicon:javascript" },
  { name: "Python", icon: "devicon:python" },
  { name: "Linux", icon: "devicon:linux" },
  { name: "Visual Studio Code", icon: "devicon:vscode" },
  { name: "Git", icon: "devicon:git" },
  { name: "GitHub", icon: "devicon:github" },
  { name: "Cisco Packet Tracer", icon: "mingcute:router-modem-fill" },
  { name: "Wireshark", icon: "mingcute:search-3-fill" },
  { name: "LoRa", icon: "mingcute:signal-fill" },
  { name: "Raspberry Pi", icon: "devicon:raspberrypi" }
];

// ---------- Pixel mug (17x17 grid, one character per pixel) ----------

const MUG = [
  "..........s......",
  "....s....sss.....",
  "...sss....s......",
  "..sssss..........",
  "...sss...........",
  "...s.s...........",
  ".................",
  ".oooooooooooo....",
  ".occcccccccco....",
  ".owwwwwwwwwwooo..",
  ".owwwwwwwwwwo..o.",
  ".owwhhwwhhwwo..o.",
  ".owwhhhhhhwwo..o.",
  ".owwwhhhhwwwooo..",
  ".owwwwhhwwwwo....",
  "..oooooooooo.....",
  "ppppppppppppppp.."
];

const MUG_COLOURS = {
  s: "#e0569a", // star steam
  o: "#3d1838", // outline (plum ink)
  c: "#7a4330", // coffee
  w: "#ffffff", // mug
  h: "#d23a7e", // heart
  p: "#f2b3cf" // saucer
};

const mugPixels = MUG.flatMap((row, y) =>
  [...row].flatMap((ch, x) => (MUG_COLOURS[ch] ? [{ key: `${x}-${y}`, x, y, fill: MUG_COLOURS[ch] }] : []))
);

// ---------- Actions ----------

const OSU_URL = "https://osu.ppy.sh/users/20062395";

// Original 16x16 pixel icons (public/interest-icons, source in
// art/interest-icons/source.json), one per shelf item.
const shelfIcons = Object.fromEntries(
  [["osu", "osu"], ["minecraft", "grass"], ["site", "terminal"]].map(([key, name]) => [
    key,
    `${import.meta.env.BASE_URL}interest-icons/${name}.png`
  ])
);

function openProjects() {
  openApp("projects", viewport);
}
</script>

<style scoped>
/* The profile book's own palette (fixed: the document is Jiku's, not the theme's). */
.book-frame {
  --book-paper: #fff6fa;
  --book-ink: #3d1838; /* dark plum */
  --book-soft: #6b3a62; /* secondary plum */
  --book-rose: #a3264f; /* Lucky Star rose (labels, headings) */
  --book-rule: #e8b4cc; /* dotted ruling, decorative */

  container-type: inline-size;
  padding: 0.25rem;
  min-height: 100%;
}

.book {
  display: flex;
  min-height: 100%;
  background-color: var(--book-paper);
  color: var(--book-ink);
}

/* One patterned margin: rose gingham, like the Lucky Star plaid. */
.book__margin {
  flex: 0 0 2.25rem;
  margin: 2px 0 2px 2px;
  background-color: #fde4ef;
  background-image:
    repeating-linear-gradient(90deg, rgba(184, 40, 122, 0.16) 0 6px, transparent 6px 12px),
    repeating-linear-gradient(0deg, rgba(184, 40, 122, 0.16) 0 6px, transparent 6px 12px);
  box-shadow: inset -1px 0 0 var(--book-rule);
}

.book__page {
  flex: 1 1 auto;
  min-width: 0;
  padding: 1.25rem 1.5rem 1rem;
}

/* ---------- Profile sheet ---------- */

.sheet {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  padding-bottom: 1.25rem;
  border-bottom: 2px dotted var(--book-rule);
}

.sheet__text {
  flex: 1 1 auto;
  min-width: 0;
}

.sheet__name {
  font-family: var(--win-font-pixel);
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.1;
  color: var(--book-ink);
}

.sheet__intro {
  margin-top: 0.75rem;
  max-width: 52ch;
  font-size: 1.0625rem;
  line-height: 1.55;
}

.sheet__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

/* ---------- Latest news ---------- */

.news {
  margin-top: 1rem;
  max-width: 52ch;
  padding: 0.5rem 0.75rem;
  background-color: #fde4ef;
  border: 1px dashed var(--book-rule);
}

.news__title {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--book-rose);
}

.news__list {
  margin-top: 0.25rem;
}

.news__item {
  display: flex;
  gap: 0.75rem;
  padding: 0.125rem 0;
  line-height: 1.5;
}

.news__date {
  flex: 0 0 auto;
  font-family: var(--win-font-mono);
  font-size: 0.8125rem;
  line-height: 1.85;
  color: var(--book-soft);
}

/* ---------- Mug ---------- */

.mug {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
  margin: 0;
  padding-top: 0.5rem;
}

.mug__art {
  width: 4.25rem; /* 17 px grid at 4x */
  height: 4.25rem;
}

.mug__caption {
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  color: var(--book-soft);
  white-space: nowrap;
}

/* ---------- Sections and entries ---------- */

.book__section {
  margin-top: 1.5rem;
}

.book__heading {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--win-font-pixel);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--book-rose);
  outline: none;
  scroll-margin-top: 0.75rem;
}

/* A small rose star before each heading, like a sticker in a profile book. */
.book__heading::before {
  content: "★";
  font-size: 0.875rem;
}

.book__heading:focus-visible {
  outline: 1px dotted var(--book-ink);
  outline-offset: 2px;
}

.book__note {
  margin-top: 0.25rem;
  color: var(--book-soft);
}

.entries {
  display: grid;
  gap: 0;
  margin-top: 0.5rem;
}

/* Each entry reads like a filled-in line of a profile book. */
.entry {
  padding: 0.75rem 0;
  border-bottom: 1px dashed var(--book-rule);
}

.entry__label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-family: var(--win-font-pixel);
  font-size: 1rem;
  color: var(--book-rose);
}

/* 16x16 pixel art shown at 2x, nearest-neighbour. */
.entry__icon {
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.entry__text {
  margin-top: 0.25rem;
  max-width: 68ch;
  line-height: 1.55;
}

.entry__text p + p {
  margin-top: 0.5rem;
}

.entry__text .win-btn {
  margin-top: 0.75rem;
}

/* ---------- Tools ---------- */

.tools {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  column-gap: 1rem;
  margin-top: 0.75rem;
}

.tools__item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.375rem 0;
  border-bottom: 1px dashed var(--book-rule);
}

.tools__note {
  display: block;
  font-size: 0.8125rem;
  color: var(--book-soft);
}

/* ---------- Colophon ---------- */

.colophon {
  margin-top: 2rem;
  padding-top: 0.75rem;
  border-top: 2px dotted var(--book-rule);
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--book-soft);
}

/* ---------- Window width ---------- */

@container (min-width: 720px) {
  .entries--three {
    grid-template-columns: repeat(3, 1fr);
    column-gap: 1.5rem;
  }
}

@container (max-width: 520px) {
  .book__margin {
    flex-basis: 0.875rem;
  }

  .book__page {
    padding: 1rem 0.875rem 0.875rem;
  }

  .sheet {
    flex-direction: column-reverse;
    gap: 0.5rem;
  }

  .mug {
    flex-direction: row;
    padding-top: 0;
  }

  .mug__art {
    width: 3rem;
    height: 3rem;
  }

  .sheet__name {
    font-size: 1.875rem;
  }
}
</style>
