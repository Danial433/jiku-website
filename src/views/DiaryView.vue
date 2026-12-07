<template>
  <!--
    Hobbies.exe app window content (Jiku OS): a Win95 property sheet with three
    tabs. Panels stay mounted (v-show), so switching tabs never refetches
    AniList or loses loaded entries. Layout follows the window's width through
    container queries. Data logic below is unchanged from the accepted AniList
    implementation (plus cover images in the query).
  -->
  <div class="hobbies">
    <div
      role="tablist"
      :aria-label="ui.tabsLabel"
      class="hobbies__tabs"
      @keydown="onTabKeydown"
    >
      <button
        v-for="tab in tabs"
        :id="`hobbies-tab-${tab.key}`"
        :key="tab.key"
        :ref="(el) => (tabRefs[tab.key] = el)"
        type="button"
        role="tab"
        class="hobbies__tab"
        :class="{ 'is-selected': activeTab === tab.key }"
        :aria-selected="activeTab === tab.key ? 'true' : 'false'"
        :aria-controls="`hobbies-panel-${tab.key}`"
        :tabindex="activeTab === tab.key ? 0 : -1"
        @click="selectTab(tab.key)"
      >
        <span class="hobbies__tab-label">{{ tab.label }}</span>
      </button>
    </div>

    <div class="hobbies__sheet">
      <!-- ===== Tab 1: Currently ===== -->
      <section
        v-show="activeTab === 'currently'"
        id="hobbies-panel-currently"
        role="tabpanel"
        aria-labelledby="hobbies-tab-currently"
        tabindex="0"
        class="hobbies__panel"
      >
        <!-- What I'm into right now leads the tab -->
        <dl class="currently bevel-sunken">
          <div v-for="item in currently" :key="item.key" class="currently__item">
            <img
              :src="item.icon"
              width="16"
              height="16"
              alt=""
              aria-hidden="true"
              class="currently__icon image-render-pixel"
            />
            <div class="min-w-0">
              <dt class="currently__label">{{ item.label }}</dt>
              <dd class="currently__text">{{ item.text }}</dd>
            </div>
          </div>
        </dl>

        <section class="group-box" aria-labelledby="hobbies-interests-heading">
          <h3 id="hobbies-interests-heading" class="group-box__label">
            <span class="truncate">{{ ui.interestsWindow }}</span>
          </h3>

          <ul class="interests">
            <li v-for="interest in interests" :key="interest.key" class="interests__item">
              <h4 class="interests__title">{{ interest.title }}</h4>
              <p class="interests__tags">{{ interest.tags }}</p>
              <p class="interests__text">{{ interest.text }}</p>
            </li>
          </ul>
        </section>

        <section class="group-box" aria-labelledby="hobbies-about-heading">
          <h3 id="hobbies-about-heading" class="group-box__label">
            <span class="truncate">{{ t.hobbies.personalTitle }}</span>
          </h3>

          <p class="about__subtitle">{{ t.hobbies.subtitle }}</p>
          <p class="about__text">{{ t.hobbies.personalText }}</p>

          <ul class="about__tags" :aria-label="t.hobbies.personalTitle">
            <li v-for="tag in personalTags" :key="tag" class="about__tag">{{ tag }}</li>
          </ul>
        </section>

        <section class="group-box" aria-labelledby="hobbies-readme-heading">
          <h3 id="hobbies-readme-heading" class="group-box__label">
            <span class="truncate">{{ ui.readmeWindow }}</span>
          </h3>

          <p class="about__text">{{ t.hobbies.closingText }}</p>
        </section>

        <div class="win-statusbar">
          <span class="win-pane">{{ t.hobbies.personalTitle }}</span>
          <span class="win-pane flex-none">{{ interests.length }} {{ ui.interestsCount }}</span>
        </div>
      </section>

      <!-- ===== Tab 2: Manga shelf (AniList) ===== -->
      <section
        v-show="activeTab === 'manga'"
        id="hobbies-panel-manga"
        role="tabpanel"
        aria-labelledby="hobbies-tab-manga"
        tabindex="0"
        class="hobbies__panel"
      >
        <!-- Toolbar -->
        <div class="shelf-toolbar">
          <p class="shelf-toolbar__text">
            <span class="font-bold">{{ t.hobbies.mangaListTitle }}.</span>
            {{ t.hobbies.anilistText }}
          </p>

          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="win-btn"
              :disabled="loadingManga"
              @click="fetchMangaList"
            >
              <Icon
                icon="mingcute:refresh-2-fill"
                class="h-4 w-4 shrink-0"
                :class="{ 'animate-spin': loadingManga }"
                aria-hidden="true"
              />
              {{ ui.refresh }}
            </button>

            <a
              href="https://anilist.co/user/Jikue"
              target="_blank"
              rel="noopener noreferrer"
              class="win-btn"
            >
              <Icon icon="mingcute:external-link-fill" class="h-4 w-4 shrink-0" aria-hidden="true" />
              {{ t.hobbies.anilistButton }}
            </a>
          </div>
        </div>

        <!-- Statistics: from the full fetched collection (allMangaList) -->
        <dl class="stats">
          <div v-for="stat in statPanels" :key="stat.key" class="stats__item bevel-sunken">
            <dt class="stats__label">{{ stat.label }}</dt>
            <dd class="stats__value">{{ stat.value }}</dd>
          </div>
        </dl>

        <!-- Shelf: one sunken field holding the state or the covers -->
        <div class="shelf bevel-sunken" :aria-busy="loadingManga">
          <!-- Loading -->
          <div v-if="loadingManga" class="shelf__state" role="status">
            <Icon icon="mingcute:loading-fill" class="shelf__state-icon animate-spin" aria-hidden="true" />
            <p>{{ t.hobbies.loading }}</p>
          </div>

          <!-- Error, with retry -->
          <div v-else-if="mangaError" class="shelf__state" role="alert">
            <Icon icon="mingcute:warning-fill" class="shelf__state-icon" aria-hidden="true" />
            <p class="font-bold">{{ ui.loadError }}</p>
            <p class="shelf__state-detail">{{ mangaError }}</p>
            <button type="button" class="win-btn mt-2" @click="fetchMangaList">
              <Icon icon="mingcute:refresh-2-fill" class="h-4 w-4 shrink-0" aria-hidden="true" />
              {{ ui.tryAgain }}
            </button>
          </div>

          <!-- Empty -->
          <p v-else-if="mangaList.length === 0" class="shelf__state">
            {{ ui.empty }}
          </p>

          <!-- Covers -->
          <ul v-else class="shelf__grid">
            <li v-for="item in mangaList" :key="item.id">
              <a
                :href="item.url"
                target="_blank"
                rel="noopener noreferrer"
                class="shelf__item"
              >
                <span class="shelf__cover">
                  <img
                    v-if="item.cover"
                    :src="item.cover"
                    :srcset="item.coverLarge ? `${item.cover} 1x, ${item.coverLarge} 2x` : undefined"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    class="shelf__cover-img"
                  />
                  <img
                    v-else
                    :src="mangaIcon"
                    width="32"
                    height="32"
                    alt=""
                    class="shelf__cover-placeholder image-render-pixel"
                  />
                </span>

                <span class="shelf__title">{{ item.title }}</span>

                <span class="shelf__meta">
                  <span class="status-badge" :class="statusClass(item.status)">
                    {{ formatStatus(item.status) }}
                  </span>
                </span>

                <span class="shelf__numbers">
                  <span>{{ t.hobbies.tableChapters }} {{ formatChapters(item) }}</span>
                  <span>{{ t.hobbies.tableScore }} {{ formatScore(item.score) }}</span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <!-- Show more -->
        <div
          v-if="!loadingManga && !mangaError && allMangaList.length > 0"
          class="flex justify-center"
        >
          <button v-if="hasMoreManga" type="button" class="win-btn" @click="loadMoreManga">
            <Icon icon="mingcute:down-fill" class="h-4 w-4 shrink-0" aria-hidden="true" />
            {{ ui.showMore }}
          </button>

          <p v-else class="shelf-toolbar__muted">
            {{ ui.allDisplayed }}
          </p>
        </div>

        <div class="win-statusbar">
          <span class="win-pane" aria-live="polite">
            <template v-if="loadingManga">{{ t.hobbies.loading }}</template>
            <template v-else-if="allMangaList.length > 0">
              {{ ui.showing }} {{ mangaList.length }} {{ ui.of }} {{ allMangaList.length }} {{ ui.entries }}
            </template>
            <template v-else>{{ mangaStats.total }} {{ ui.entries }}</template>
          </span>
          <span class="win-pane">
            <template v-if="formattedLastUpdated">{{ ui.lastUpdated }}: {{ formattedLastUpdated }}</template>
            <template v-else>{{ ui.notUpdated }}</template>
          </span>
          <span class="win-pane flex-none">AniList · Jikue</span>
        </div>
      </section>

      <!-- ===== Tab 3: Blinkies ===== -->
      <section
        v-show="activeTab === 'blinkies'"
        id="hobbies-panel-blinkies"
        role="tabpanel"
        aria-labelledby="hobbies-tab-blinkies"
        tabindex="0"
        class="hobbies__panel"
      >
        <p class="shelf-toolbar__text">
          <span class="font-bold">{{ t.hobbies.blinkiesTitle }}.</span>
          {{ t.hobbies.blinkiesText }}
        </p>

        <!-- 88x31 originals shown at 2x, pixelated -->
        <ul class="blinkies bevel-sunken">
          <li v-for="blinkie in blinkies" :key="blinkie.name">
            <img
              :src="blinkie.src"
              :alt="blinkie.name"
              width="88"
              height="31"
              class="blinkies__img image-render-pixel"
              loading="lazy"
            />
          </li>
        </ul>

        <div class="win-statusbar">
          <span class="win-pane">{{ ui.blinkiesWindow }}</span>
          <span class="win-pane flex-none">{{ blinkies.length }} × 88×31</span>
        </div>
      </section>
    </div>
  </div>
</template>


<script setup>
import { computed, nextTick, onMounted, reactive, ref } from "vue";
import { Icon } from "@iconify/vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();

const t = computed(() => {
  return text[currentLanguage.value];
});

/*
|--------------------------------------------------------------------------
| Small interface translations
|--------------------------------------------------------------------------
|
| These texts are kept here so you do not need to immediately add more
| keys to portfolioText.js.
|
*/

const ui = computed(() => {
  const isFrench = currentLanguage.value === "fr";

  return isFrench
    ? {
        lastUpdated: "Dernière mise à jour",
        notUpdated: "Pas encore mis à jour",
        refresh: "Actualiser",
        loadError: "Impossible de charger la liste AniList",
        tryAgain: "Réessayer",
        showing: "Affichage de",
        of: "sur",
        entries: "entrées",
        showMore: "Afficher plus",
        allDisplayed: "Toutes les entrées sont affichées",
        empty: "Aucune entrée manga pour le moment.",
        interestsWindow: "C:\\Jiku\\Intérêts",
        interestsCount: "centres d’intérêt",
        blinkiesWindow: "Blinkies.gif",
        anilistWindow: "AniList_Tracker.exe",
        readmeWindow: "readme.txt",
        tabsLabel: "Sections de Hobbies.exe",
        tabManga: "Étagère manga",
        tabBlinkies: "Blinkies"
      }
    : {
        lastUpdated: "Last updated",
        notUpdated: "Not updated yet",
        refresh: "Refresh",
        loadError: "Unable to load the AniList list",
        tryAgain: "Try again",
        showing: "Showing",
        of: "of",
        entries: "entries",
        showMore: "Show more",
        allDisplayed: "All entries are displayed",
        empty: "No manga entries yet.",
        interestsWindow: "C:\\Jiku\\Interests",
        interestsCount: "interests",
        blinkiesWindow: "Blinkies.gif",
        anilistWindow: "AniList_Tracker.exe",
        readmeWindow: "readme.txt",
        tabsLabel: "Hobbies.exe sections",
        tabManga: "Manga shelf",
        tabBlinkies: "Blinkies"
      };
});

/*
|--------------------------------------------------------------------------
| Page content lists (all text comes from portfolioText.js)
|--------------------------------------------------------------------------
*/

const personalTags = computed(() => {
  return t.value.hobbies.personalSubtitle
    .split("•")
    .map((tag) => tag.trim())
    .filter(Boolean);
});

const interests = computed(() => {
  const h = t.value.hobbies;

  return [
    { key: "gaming", title: h.gamingTitle, tags: h.gamingSubtitle, text: h.gamingText },
    { key: "manga", title: h.mangaTitle, tags: h.mangaSubtitle, text: h.mangaText },
    { key: "web", title: h.webTitle, tags: h.webSubtitle, text: h.webText },
    { key: "japan", title: h.japanTitle, tags: h.japanSubtitle, text: h.japanText }
  ];
});

// Home's 16x16 interest icons, reused (public/interest-icons, decorative).
const pixelIcon = (name) => `${import.meta.env.BASE_URL}interest-icons/${name}.png`;
const mangaIcon = pixelIcon("manga");

const currently = computed(() => {
  const h = t.value.hobbies;

  return [
    { key: "reading", icon: mangaIcon, label: h.reading, text: h.readingText },
    { key: "games", icon: pixelIcon("grass"), label: h.games, text: h.gamesText },
    { key: "learning", icon: pixelIcon("terminal"), label: h.learning, text: h.learningText },
    { key: "discovery", icon: pixelIcon("flask"), label: h.discovery, text: h.discoveryText }
  ];
});

/*
|--------------------------------------------------------------------------
| Tabs (WAI-ARIA tabs: automatic activation, roving tabindex)
|--------------------------------------------------------------------------
*/

const tabs = computed(() => [
  { key: "currently", label: t.value.hobbies.currentlyTitle },
  { key: "manga", label: ui.value.tabManga },
  { key: "blinkies", label: ui.value.tabBlinkies }
]);

const activeTab = ref("currently");
const tabRefs = reactive({});

function selectTab(key) {
  activeTab.value = key;
}

async function onTabKeydown(event) {
  const keys = tabs.value.map((tab) => tab.key);
  const index = keys.indexOf(activeTab.value);
  const next = {
    ArrowRight: (index + 1) % keys.length,
    ArrowLeft: (index - 1 + keys.length) % keys.length,
    Home: 0,
    End: keys.length - 1
  }[event.key];

  if (next === undefined) return;

  event.preventDefault();
  selectTab(keys[next]);
  await nextTick();
  tabRefs[keys[next]]?.focus();
}

/*
|--------------------------------------------------------------------------
| Blinkies
|--------------------------------------------------------------------------
*/

const blinkies = [
  {
    name: "Blinkie 1",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie1.gif`
  },
  {
    name: "Blinkie 2",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie2.gif`
  },
  {
    name: "Blinkie 3",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie3.gif`
  },
  {
    name: "Blinkie 4",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie4.gif`
  },
  {
    name: "Blinkie 5",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie5.gif`
  },
  {
    name: "Blinkie 6",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie6.gif`
  },
  {
    name: "Blinkie 7",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie7.png`
  },
  {
    name: "Blinkie 8",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie8.gif`
  },
  {
    name: "Blinkie 9",
    src: `${import.meta.env.BASE_URL}blinkies/blinkie9.png`
  }
];

/*
|--------------------------------------------------------------------------
| AniList settings
|--------------------------------------------------------------------------
*/

const ANILIST_API_URL = "https://graphql.anilist.co";
const ANILIST_USERNAME = "Jikue";

const INITIAL_VISIBLE_ENTRIES = 20;
const ENTRIES_PER_LOAD = 20;

/*
|--------------------------------------------------------------------------
| AniList state
|--------------------------------------------------------------------------
*/

const loadingManga = ref(false);
const mangaError = ref("");

const allMangaList = ref([]);
const visibleCount = ref(INITIAL_VISIBLE_ENTRIES);

const lastUpdated = ref(null);

/*
|--------------------------------------------------------------------------
| AniList GraphQL query
|--------------------------------------------------------------------------
*/

const query = `
  query ($username: String) {
    MediaListCollection(
      userName: $username
      type: MANGA
      sort: UPDATED_TIME_DESC
    ) {
      lists {
        name
        entries {
          id
          score
          status
          progress
          updatedAt

          media {
            id

            title {
              romaji
              english
            }

            chapters
            siteUrl

            coverImage {
              medium
              large
            }
          }
        }
      }
    }
  }
`;

/*
|--------------------------------------------------------------------------
| Computed displayed list
|--------------------------------------------------------------------------
|
| allMangaList contains the complete AniList collection.
| mangaList only contains the entries currently displayed in the table.
|
*/

const mangaList = computed(() => {
  return allMangaList.value.slice(0, visibleCount.value);
});

const hasMoreManga = computed(() => {
  return visibleCount.value < allMangaList.value.length;
});

/*
|--------------------------------------------------------------------------
| Manga statistics
|--------------------------------------------------------------------------
|
| Statistics are calculated from the complete collection, not only the
| first 20 visible entries.
|
*/

const mangaStats = computed(() => {
  const completeList = allMangaList.value;

  const total = completeList.length;

  const completed = completeList.filter((item) => {
    return item.status === "COMPLETED";
  }).length;

  const reading = completeList.filter((item) => {
    return item.status === "CURRENT";
  }).length;

  const scoredItems = completeList.filter((item) => {
    return typeof item.score === "number" && item.score > 0;
  });

  const averageScore =
    scoredItems.length > 0
      ? (
          scoredItems.reduce((sum, item) => {
            return sum + item.score;
          }, 0) / scoredItems.length
        ).toFixed(1)
      : "-";

  return {
    total,
    completed,
    reading,
    averageScore
  };
});

const statPanels = computed(() => {
  const h = t.value.hobbies;

  return [
    { key: "total", label: h.entries, value: mangaStats.value.total },
    { key: "completed", label: h.completed, value: mangaStats.value.completed },
    { key: "reading", label: h.readingStat, value: mangaStats.value.reading },
    { key: "average", label: h.average, value: mangaStats.value.averageScore }
  ];
});

/*
|--------------------------------------------------------------------------
| Last update date
|--------------------------------------------------------------------------
*/

const formattedLastUpdated = computed(() => {
  if (!lastUpdated.value) {
    return "";
  }

  const locale =
    currentLanguage.value === "fr"
      ? "fr-FR"
      : "en-GB";

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(lastUpdated.value);
});

/*
|--------------------------------------------------------------------------
| AniList data helpers
|--------------------------------------------------------------------------
*/

function getTitle(media) {
  return (
    media?.title?.english ||
    media?.title?.romaji ||
    "Unknown title"
  );
}

function normalizeEntry(entry) {
  const score =
    typeof entry.score === "number" && entry.score > 0
      ? entry.score
      : null;

  return {
    id: entry.id,
    mediaId: entry.media?.id,
    title: getTitle(entry.media),
    status: entry.status || "UNKNOWN",
    score,
    progress: entry.progress || 0,
    chapters: entry.media?.chapters || null,
    url: entry.media?.siteUrl || "#",
    cover: entry.media?.coverImage?.medium || null,
    coverLarge: entry.media?.coverImage?.large || null,
    updatedAt: entry.updatedAt || 0
  };
}

function removeDuplicateEntries(entries) {
  const uniqueEntries = new Map();

  for (const entry of entries) {
    const key = entry.mediaId || entry.id;

    if (!uniqueEntries.has(key)) {
      uniqueEntries.set(key, entry);
    }
  }

  return Array.from(uniqueEntries.values());
}

/*
|--------------------------------------------------------------------------
| Manga sorting
|--------------------------------------------------------------------------
|
| Currently reading entries appear first.
| Entries inside the same status are sorted by the last update time.
|
*/

function sortMangaEntries(entries) {
  const statusPriority = {
    CURRENT: 0,
    REPEATING: 1,
    PLANNING: 2,
    PAUSED: 3,
    COMPLETED: 4,
    DROPPED: 5,
    UNKNOWN: 6
  };

  return [...entries].sort((a, b) => {
    const statusA = statusPriority[a.status] ?? 99;
    const statusB = statusPriority[b.status] ?? 99;

    if (statusA !== statusB) {
      return statusA - statusB;
    }

    if (a.updatedAt !== b.updatedAt) {
      return b.updatedAt - a.updatedAt;
    }

    const scoreA = a.score || 0;
    const scoreB = b.score || 0;

    return scoreB - scoreA;
  });
}

/*
|--------------------------------------------------------------------------
| Fetch AniList collection
|--------------------------------------------------------------------------
*/

async function fetchMangaList() {
  loadingManga.value = true;
  mangaError.value = "";

  try {
    const response = await fetch(ANILIST_API_URL, {
      method: "POST",

      /*
       * Prevent the browser from reusing an older cached response.
       */
      cache: "no-store",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },

      body: JSON.stringify({
        query,
        variables: {
          username: ANILIST_USERNAME
        }
      })
    });

    const result = await response.json();

    if (!response.ok) {
      const errorMessage =
        result.errors?.[0]?.message ||
        `AniList request failed with status ${response.status}`;

      throw new Error(errorMessage);
    }

    if (result.errors?.length) {
      throw new Error(result.errors[0].message);
    }

    const lists =
      result.data?.MediaListCollection?.lists || [];

    const entries = lists.flatMap((list) => {
      if (!Array.isArray(list.entries)) {
        return [];
      }

      return list.entries.map(normalizeEntry);
    });

    const uniqueEntries = removeDuplicateEntries(entries);
    const sortedEntries = sortMangaEntries(uniqueEntries);

    allMangaList.value = sortedEntries;
    visibleCount.value = INITIAL_VISIBLE_ENTRIES;
    lastUpdated.value = new Date();

    if (allMangaList.value.length === 0) {
      mangaError.value =
        currentLanguage.value === "fr"
          ? "Aucune entrée manga n'a été trouvée."
          : "No manga entries were found.";
    }
  } catch (error) {
    console.error("AniList error:", error);

    allMangaList.value = [];

    mangaError.value =
      error instanceof Error
        ? error.message
        : currentLanguage.value === "fr"
          ? "Impossible de charger la liste AniList."
          : "Unable to load the AniList list.";
  } finally {
    loadingManga.value = false;
  }
}

/*
|--------------------------------------------------------------------------
| Table actions
|--------------------------------------------------------------------------
*/

function loadMoreManga() {
  visibleCount.value += ENTRIES_PER_LOAD;
}

/*
|--------------------------------------------------------------------------
| Formatting
|--------------------------------------------------------------------------
*/

function formatStatus(status) {
  return t.value.hobbies.status?.[status] || status;
}

// Badge colours: reading is the sakura accent, everything else stays neutral.
function statusClass(status) {
  if (status === "CURRENT" || status === "REPEATING") return "is-current";
  if (status === "COMPLETED") return "is-done";
  return "";
}

function formatScore(score) {
  return score ?? "-";
}

function formatChapters(item) {
  return `${item.progress} / ${item.chapters ?? "?"}`;
}

/*
|--------------------------------------------------------------------------
| Initial loading
|--------------------------------------------------------------------------
*/

onMounted(() => {
  fetchMangaList();
});
</script>

<style scoped>
/* Layout follows the app window's width, not the browser's. */
.hobbies {
  container-type: inline-size;
  padding: 0.75rem;
  color: var(--win-ink);
}

.image-render-pixel {
  image-rendering: pixelated;
}

/* ---------- Property-sheet tabs ---------- */

.hobbies__tabs {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  padding-left: 2px;
}

.hobbies__tab {
  position: relative;
  margin-top: 2px;
  padding: 0.375rem 0.875rem 0.3125rem;
  background-color: var(--win-face);
  color: var(--win-ink);
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  line-height: 1.1;
  white-space: nowrap;
  border-radius: 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  box-shadow:
    inset 1px 1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-light-2),
    inset -1px 0 0 var(--win-dark),
    inset -2px 0 0 var(--win-shadow);
}

/* Selected tab: 2px taller, bold, and it covers the sheet's top edge so the
   two read as one surface. */
.hobbies__tab.is-selected {
  z-index: 2;
  margin-top: 0;
  margin-bottom: -2px;
  padding-bottom: calc(0.3125rem + 4px);
  font-weight: 700;
}

.hobbies__tab:not(.is-selected) + .hobbies__tab:not(.is-selected) {
  margin-left: -1px;
}

/* Classic dotted focus rectangle around the label. */
.hobbies__tab:focus-visible {
  outline: none;
}

.hobbies__tab:focus-visible .hobbies__tab-label {
  outline: 1px dotted var(--win-ink);
  outline-offset: 2px;
}

.hobbies__sheet {
  padding: 0.875rem 0.75rem 0.75rem;
  background-color: var(--win-face);
  box-shadow:
    inset -1px -1px 0 var(--win-dark),
    inset 1px 1px 0 var(--win-light),
    inset -2px -2px 0 var(--win-shadow),
    inset 2px 2px 0 var(--win-light-2);
}

.hobbies__panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.hobbies__panel:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: 2px;
}

/* ---------- Currently ---------- */

.currently {
  display: grid;
  gap: 1px;
  padding: 2px;
  background-color: var(--win-face-shade);
}

.currently__item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
  background-color: var(--win-field);
}

.currently__icon {
  flex: 0 0 auto;
  width: 2rem; /* 16px art at 2x */
  height: 2rem;
}

.currently__label {
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.2;
}

.currently__text {
  margin-top: 0.125rem;
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--win-muted);
}

@container (min-width: 34rem) {
  .currently {
    grid-template-columns: 1fr 1fr;
  }
}

/* ---------- Interests, about, readme ---------- */

.interests {
  display: grid;
  gap: 1rem 1.5rem;
}

@container (min-width: 42rem) {
  .interests {
    grid-template-columns: 1fr 1fr;
  }
}

.interests__title {
  font-size: 1.0625rem;
  font-weight: 700;
  line-height: 1.3;
}

.interests__tags {
  margin-top: 0.125rem;
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  color: var(--win-muted);
}

.interests__text,
.about__text {
  margin-top: 0.375rem;
  max-width: 65ch;
  line-height: 1.6;
}

.about__subtitle {
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
  text-wrap: balance;
}

.about__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.75rem;
}

.about__tag {
  padding: 0.125rem 0.5rem;
  background-color: var(--win-face-shade);
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  box-shadow: inset 0 0 0 1px var(--win-shadow);
}

/* ---------- Manga shelf ---------- */

.shelf-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.shelf-toolbar__text {
  max-width: 65ch;
  line-height: 1.5;
}

.shelf-toolbar__muted {
  font-size: 0.875rem;
  color: var(--win-muted);
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

@container (min-width: 34rem) {
  .stats {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.stats__item {
  padding: 0.625rem 0.875rem;
}

.stats__label {
  font-size: 0.875rem;
}

.stats__value {
  font-family: var(--win-font-pixel);
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.shelf {
  padding: 2px;
}

.shelf__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 3rem 1rem;
  text-align: center;
  background-color: var(--win-field);
}

.shelf__state-icon {
  width: 2rem;
  height: 2rem;
  color: var(--win-sakura-ink);
}

.shelf__state-detail {
  max-width: 65ch;
  font-size: 0.875rem;
  color: var(--win-muted);
}

/* Covers are the focus: as many columns as the window allows. */
.shelf__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
  gap: 1rem 0.75rem;
  padding: 0.875rem;
  background-color: var(--win-field);
}

.shelf__item {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  height: 100%;
  padding: 0.25rem;
  color: var(--win-ink);
  text-decoration: none;
}

.shelf__item:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: 1px;
}

.shelf__cover {
  display: grid;
  place-items: center;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  padding: 2px;
  background-color: var(--win-face-shade);
  box-shadow:
    inset -1px -1px 0 var(--win-light),
    inset 1px 1px 0 var(--win-shadow);
}

.shelf__cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.shelf__cover-placeholder {
  width: 2rem;
  height: 2rem;
}

.shelf__title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  /* Always two lines tall, so badges and numbers line up across a row. */
  min-height: calc(2 * 1.3em);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--win-link);
  text-underline-offset: 2px;
}

.shelf__item:hover .shelf__title {
  text-decoration: underline;
}

.shelf__numbers {
  display: flex;
  flex-direction: column;
  margin-top: auto;
  white-space: nowrap;
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: var(--win-muted);
}

.status-badge {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  background-color: var(--win-face);
  color: var(--win-ink);
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
  line-height: 1.4;
  white-space: nowrap;
  box-shadow: inset 0 0 0 1px var(--win-shadow);
}

.status-badge.is-current {
  background-color: var(--win-sakura-soft);
  box-shadow: inset 0 0 0 1px var(--win-sakura-ink);
}

.status-badge.is-done {
  background-color: var(--win-face-shade);
}

/* ---------- Blinkies ---------- */

.blinkies {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
  padding: 1.25rem 1rem;
  background-color: var(--win-field);
}

.blinkies__img {
  width: 176px; /* 88x31 at 2x */
  height: 62px;
  transition: transform 200ms ease-out;
}

.blinkies__img:hover {
  transform: scale(1.06);
}

/* Narrow windows: the three tabs share one row (labels wrap inside them),
   and the shelf turns into a list with a small cover beside each entry. */
@container (max-width: 26rem) {
  .hobbies__tab {
    flex: 1 1 0;
    min-width: 0;
    padding-inline: 0.375rem;
    white-space: normal;
    text-align: center;
  }

  .hobbies__tab:not(.is-selected) + .hobbies__tab:not(.is-selected) {
    margin-left: 0;
  }

  .shelf__grid {
    grid-template-columns: 1fr;
    gap: 0.25rem;
    padding: 0.375rem;
  }

  .shelf__item {
    display: grid;
    grid-template-columns: 3.5rem minmax(0, 1fr);
    grid-template-rows: auto auto 1fr;
    gap: 0.25rem 0.75rem;
  }

  .shelf__cover {
    grid-row: 1 / span 3;
    align-self: start;
  }

  .shelf__item > :not(.shelf__cover) {
    grid-column: 2;
  }

  .shelf__title {
    min-height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .blinkies__img {
    transition: none;
  }
}
</style>

