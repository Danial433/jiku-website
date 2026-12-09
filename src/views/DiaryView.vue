<template>
  <!--
    Hobbies.exe (Jiku OS): an Explorer window on C:\Jiku\Hobbies, with the same
    toolbar, large-icon list, keyboard and status bar as My Computer. The folder
    holds three things, and each one opens in place (Back returns):
      manga shelf   the live AniList collection as a literal bookshelf,
                    one plank per reading status
      blinkies      the 9 blinkies as files
      vn.txt        one line of text
    AniList data logic is unchanged from the accepted implementation; it loads
    when the window opens, so the shelf is ready by the time it is opened.
  -->
  <div ref="rootRef" class="explorer hobbies" tabindex="-1" @keydown="onRootKeydown">
    <!-- Toolbar: Back, Up, address bar (+ Refresh and AniList on the shelf) -->
    <div class="explorer__toolbar">
      <button type="button" class="win-btn" :disabled="!history.length" @click="goBack">
        <Icon icon="pixelarticons:arrow-left" class="h-4 w-4 shrink-0" aria-hidden="true" />
        {{ ex.back }}
      </button>
      <button
        type="button"
        class="win-btn explorer__up"
        :disabled="!current.parent"
        :aria-label="ui.up"
        :title="ui.up"
        @click="goUp"
      >
        <Icon icon="pixelarticons:arrow-up" class="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>

      <div class="explorer__address">
        <span :id="ids.address" class="explorer__address-label">{{ ex.address }}</span>
        <output class="win-field explorer__address-field" :aria-labelledby="ids.address" aria-live="polite">
          <img :src="current.icon" width="16" height="16" alt="" class="explorer__icon-sm" />
          <span class="truncate">{{ addressPath }}</span>
        </output>
      </div>

      <template v-if="location === 'manga'">
        <button type="button" class="win-btn" :disabled="loadingManga" @click="fetchMangaList">
          <Icon
            icon="mingcute:refresh-2-fill"
            class="h-4 w-4 shrink-0"
            :class="{ 'animate-spin': loadingManga }"
            aria-hidden="true"
          />
          {{ ui.refresh }}
        </button>
        <a href="https://anilist.co/user/Jikue" target="_blank" rel="noopener noreferrer" class="win-btn">
          <Icon icon="mingcute:external-link-fill" class="h-4 w-4 shrink-0" aria-hidden="true" />
          AniList
        </a>
      </template>
    </div>

    <div
      ref="viewRef"
      class="explorer__view bevel-sunken"
      :tabindex="location === 'hobbies' ? -1 : 0"
      :aria-label="location === 'hobbies' ? undefined : current.label"
    >
      <!-- ===== C:\Jiku\Hobbies ===== -->
      <template v-if="location === 'hobbies'">
        <ul
          role="listbox"
          :aria-label="current.label"
          :aria-describedby="ids.hint"
          class="explorer__items"
        >
          <li
            v-for="(item, i) in items"
            :key="item.key"
            role="option"
            :aria-selected="item.key === selected ? 'true' : 'false'"
            :tabindex="item.key === focusKey ? 0 : -1"
            :data-item="item.key"
            class="explorer__item"
            @pointerdown="pointerType = $event.pointerType"
            @click="onItemClick(item)"
            @dblclick="openItem(item)"
            @keydown="onItemKeydown($event, i)"
          >
            <img :src="item.icon" width="32" height="32" alt="" draggable="false" class="explorer__icon-lg" />
            <span class="explorer__item-label">{{ item.label }}</span>
          </li>
        </ul>
        <p :id="ids.hint" class="sr-only">{{ ex.openHint }}</p>
      </template>

      <!-- ===== manga shelf ===== -->
      <div v-else-if="location === 'manga'" class="shelf" :aria-busy="loadingManga">
        <div v-if="loadingManga && !allMangaList.length" class="shelf__state" role="status">
          <Icon icon="mingcute:loading-fill" class="shelf__state-icon animate-spin" aria-hidden="true" />
          <p>{{ t.hobbies.loading }}</p>
        </div>

        <div v-else-if="mangaError" class="shelf__state" role="alert">
          <Icon icon="mingcute:warning-fill" class="shelf__state-icon" aria-hidden="true" />
          <p class="font-bold">{{ ui.loadError }}</p>
          <p class="shelf__state-detail">{{ mangaError }}</p>
          <button type="button" class="win-btn mt-2" @click="fetchMangaList">
            <Icon icon="mingcute:refresh-2-fill" class="h-4 w-4 shrink-0" aria-hidden="true" />
            {{ ui.tryAgain }}
          </button>
        </div>

        <template v-else>
          <section
            v-for="plank in planks"
            :key="plank.key"
            class="shelf__section"
            :aria-labelledby="`${ids.plank}-${plank.key}`"
          >
            <h3 :id="`${ids.plank}-${plank.key}`" class="shelf__label">
              {{ plank.label }} <span class="shelf__count">{{ plank.books.length }}</span>
            </h3>

            <!-- Books stand on the planks drawn by the list's background. -->
            <ul class="shelf__books">
              <li v-for="book in plank.books" :key="book.id">
                <a :href="book.url" :title="book.title" target="_blank" rel="noopener noreferrer" class="book">
                  <span class="book__cover">
                    <img
                      v-if="book.cover"
                      :src="book.cover"
                      :srcset="book.coverLarge ? `${book.cover} 1x, ${book.coverLarge} 2x` : undefined"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      class="book__img"
                    />
                    <img
                      v-else
                      :src="mangaIcon"
                      width="32"
                      height="32"
                      alt=""
                      class="book__placeholder image-render-pixel"
                    />
                  </span>
                  <span class="book__title">{{ book.title }}</span>
                  <span class="book__meta">{{ formatBookMeta(book) }}</span>
                </a>
              </li>
            </ul>
          </section>
        </template>
      </div>

      <!-- ===== blinkies ===== -->
      <div v-else-if="location === 'blinkies'" class="blinkies">
        <p class="blinkies__note">{{ ui.blinkiesNote }}</p>

        <ul class="blinkies__files">
          <li v-for="blinkie in blinkies" :key="blinkie.file" class="blinkies__file">
            <img
              :src="blinkie.src"
              :alt="blinkie.alt"
              width="88"
              height="31"
              class="blinkies__img image-render-pixel"
              loading="lazy"
            />
            <span class="blinkies__name">{{ blinkie.file }}</span>
          </li>
        </ul>
      </div>

      <!-- ===== vn.txt ===== -->
      <p v-else-if="location === 'vn'" class="textfile">{{ ui.vnText }}</p>
    </div>

    <!-- Status bar -->
    <div class="win-statusbar">
      <template v-if="location === 'manga'">
        <span class="win-pane" role="status">
          <template v-if="loadingManga">{{ t.hobbies.loading }}</template>
          <template v-else>{{ shelfSummary }}</template>
        </span>
        <span class="win-pane flex-none">
          <template v-if="formattedLastUpdated">{{ ui.lastUpdated }} {{ formattedLastUpdated }}</template>
          <template v-else>{{ ui.notUpdated }}</template>
        </span>
      </template>
      <span v-else class="win-pane" role="status">{{ statusText }}</span>
    </div>
  </div>
</template>

<script>
let hobbiesCount = 0;
</script>

<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { Icon } from "@iconify/vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();

const t = computed(() => {
  return text[currentLanguage.value];
});

const ex = computed(() => t.value.explorer);

const n = ++hobbiesCount;
const ids = { address: `hobbies-address-${n}`, hint: `hobbies-hint-${n}`, plank: `hobbies-plank-${n}` };

const rootRef = ref(null);
const viewRef = ref(null);

/*
|--------------------------------------------------------------------------
| Small interface translations
|--------------------------------------------------------------------------
|
| Kept here so portfolioText.js does not need more keys. The captions are
| Danial's own words.
|
*/

const ui = computed(() => {
  const isFrench = currentLanguage.value === "fr";

  return isFrench
    ? {
        up: "Dossier parent",
        mangaShelf: "étagère manga",
        blinkies: "blinkies",
        refresh: "Actualiser",
        loadError: "Impossible de charger la liste AniList",
        tryAgain: "Réessayer",
        lastUpdated: "mis à jour",
        notUpdated: "pas encore mis à jour",
        planks: {
          reading: "en cours",
          done: "fini",
          paused: "en pause",
          dropped: "lâché",
          someday: "un jour",
          other: "autre"
        },
        summary: "{total} manga · {reading} en cours · {completed} finis · moyenne {average}",
        chapter: "ch.",
        blinkiesNote: "je les ai juste pris parce qu'ils avaient l'air cool",
        vnText: "je lis tellement de vn en ce moment que je sais même pas comment les mettre lol"
      }
    : {
        up: "Up one level",
        mangaShelf: "manga shelf",
        blinkies: "blinkies",
        refresh: "Refresh",
        loadError: "Unable to load the AniList list",
        tryAgain: "Try again",
        lastUpdated: "updated",
        notUpdated: "not updated yet",
        planks: {
          reading: "reading",
          done: "done",
          paused: "paused",
          dropped: "dropped",
          someday: "someday",
          other: "other"
        },
        summary: "{total} manga · {reading} reading · {completed} done · avg {average}",
        chapter: "ch",
        blinkiesNote: "i just picked them cause they looked cool",
        vnText: "im currently reading so many vns i dont know how to put them lol"
      };
});

/*
|--------------------------------------------------------------------------
| Folder and its contents
|--------------------------------------------------------------------------
*/

const shortcutIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.png`;
const jikuIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.svg`;

// Home's 16x16 manga icon, the shelf's placeholder for a missing cover.
const mangaIcon = `${import.meta.env.BASE_URL}interest-icons/manga.png`;

const folders = computed(() => ({
  hobbies: { label: "C:\\Jiku\\Hobbies", icon: shortcutIcon("folder"), parent: null },
  manga: { label: ui.value.mangaShelf, icon: shortcutIcon("folder"), parent: "hobbies" },
  blinkies: { label: ui.value.blinkies, icon: shortcutIcon("folder"), parent: "hobbies" },
  vn: { label: "vn.txt", icon: jikuIcon("text-file"), parent: "hobbies" }
}));

const items = computed(() => [
  { key: "manga", label: ui.value.mangaShelf, icon: shortcutIcon("folder") },
  { key: "blinkies", label: ui.value.blinkies, icon: shortcutIcon("folder") },
  { key: "vn", label: "vn.txt", icon: jikuIcon("text-file") }
]);

/*
|--------------------------------------------------------------------------
| Navigation (as in My Computer)
|--------------------------------------------------------------------------
*/

const location = ref("hobbies");
const selected = ref(null);
const history = ref([]); // [{ location, selected }], newest last

const current = computed(() => folders.value[location.value]);

const addressPath = computed(() => {
  const parts = [];
  for (let id = location.value; id; id = folders.value[id].parent) parts.unshift(folders.value[id].label);
  return parts.join("\\");
});

const statusText = computed(() => {
  if (location.value === "hobbies") return ex.value.objects.replace("{n}", items.value.length);
  if (location.value === "blinkies") return ex.value.objects.replace("{n}", blinkies.length);
  return current.value.label;
});

function navigate(to, select = null) {
  if (to === location.value) return;
  history.value.push({ location: location.value, selected: selected.value });
  location.value = to;
  selected.value = select;
  focusItem(select);
}

function goBack() {
  const previous = history.value.pop();
  if (!previous) return;
  location.value = previous.location;
  selected.value = previous.selected;
  focusItem(previous.selected);
}

// Up selects the folder you came from, as Explorer does.
function goUp() {
  const parent = current.value.parent;
  if (parent) navigate(parent, location.value);
}

function openItem(item) {
  selected.value = item.key;
  navigate(item.key);
}

// Backspace and Alt+Left go back, Alt+Up goes up, as in Explorer.
function onRootKeydown(event) {
  const back = (event.key === "Backspace" && !event.altKey) || (event.key === "ArrowLeft" && event.altKey);
  if (back && history.value.length) {
    event.preventDefault();
    goBack();
  } else if (event.key === "ArrowUp" && event.altKey && current.value.parent) {
    event.preventDefault();
    goUp();
  }
}

let pointerType = "mouse";

// The item that takes Tab focus: the selected one, else the first.
const focusKey = computed(() =>
  items.value.some((item) => item.key === selected.value) ? selected.value : items.value[0]?.key
);

function focusItem(key) {
  nextTick(() => {
    const k = key ?? focusKey.value;
    const target = location.value === "hobbies" && k && rootRef.value?.querySelector(`[data-item="${k}"]`);
    // Inside a file or subfolder there is no icon list: focus the view, so it
    // shows a focus ring and scrolls with the keyboard.
    (target || viewRef.value || rootRef.value)?.focus();
  });
}

// A mouse click selects and a double-click opens; a tap opens at once.
function onItemClick(item) {
  if (pointerType === "mouse") selected.value = item.key;
  else openItem(item);
}

function onItemKeydown(event, index) {
  const last = items.value.length - 1;
  const moves = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last };
  if (event.key === "Enter") {
    event.preventDefault();
    openItem(items.value[index]);
  } else if (event.key in moves && !event.altKey) {
    event.preventDefault();
    const next = items.value[Math.min(Math.max(moves[event.key], 0), last)];
    selected.value = next.key;
    focusItem(next.key);
  }
}

/*
|--------------------------------------------------------------------------
| Blinkies
|--------------------------------------------------------------------------
*/

const blinkies = [
  { file: "blinkie1.gif", alt: "Never Internet Explorer" },
  { file: "blinkie2.gif", alt: "Google" },
  { file: "blinkie3.gif", alt: "GeoCities Pipeline" },
  { file: "blinkie4.gif", alt: "A sword on black" },
  { file: "blinkie5.gif", alt: "I love Caramelldansen" },
  { file: "blinkie6.gif", alt: "i love stars" },
  { file: "blinkie7.png", alt: "A laughing face" },
  { file: "blinkie8.gif", alt: "Vocaloid fan" },
  { file: "blinkie9.png", alt: "Yep! I play Minecraft" }
].map((blinkie) => ({ ...blinkie, src: `${import.meta.env.BASE_URL}blinkies/${blinkie.file}` }));

/*
|--------------------------------------------------------------------------
| AniList settings and state
|--------------------------------------------------------------------------
*/

const ANILIST_API_URL = "https://graphql.anilist.co";
const ANILIST_USERNAME = "Jikue";

const loadingManga = ref(false);
const mangaError = ref("");

const allMangaList = ref([]);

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
| Shelf planks
|--------------------------------------------------------------------------
|
| One plank per reading status, in the existing status order. Each plank
| keeps the sorted order (most recently updated first). Empty planks are
| left out.
|
*/

const plankOf = {
  CURRENT: "reading",
  REPEATING: "reading",
  COMPLETED: "done",
  PAUSED: "paused",
  DROPPED: "dropped",
  PLANNING: "someday"
};

const plankOrder = ["reading", "done", "paused", "dropped", "someday", "other"];

const planks = computed(() => {
  const groups = new Map(plankOrder.map((key) => [key, []]));

  for (const book of allMangaList.value) {
    groups.get(plankOf[book.status] || "other").push(book);
  }

  return plankOrder
    .filter((key) => groups.get(key).length)
    .map((key) => ({ key, label: ui.value.planks[key], books: groups.get(key) }));
});

/*
|--------------------------------------------------------------------------
| Manga statistics
|--------------------------------------------------------------------------
|
| Statistics are calculated from the complete collection.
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

const shelfSummary = computed(() => {
  const stats = mangaStats.value;

  return ui.value.summary
    .replace("{total}", stats.total)
    .replace("{reading}", stats.reading)
    .replace("{completed}", stats.completed)
    .replace(
      "{average}",
      stats.averageScore === "-"
        ? "-"
        : new Intl.NumberFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-GB").format(stats.averageScore)
    );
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
| Formatting
|--------------------------------------------------------------------------
*/

// "ch 318/?" and, only when scored, "· 9.7".
function formatBookMeta(book) {
  const chapters = `${ui.value.chapter} ${book.progress}/${book.chapters ?? "?"}`;
  return book.score ? `${chapters} · ${book.score}` : chapters;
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
/* ---------- Explorer frame (same as My Computer) ---------- */

.explorer {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  height: 100%;
  padding: 0.25rem;
  color: var(--win-ink);
  outline: none;
}

.image-render-pixel {
  image-rendering: pixelated;
}

.explorer__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  padding: 0.125rem 0.125rem 0.375rem;
  box-shadow:
    0 1px 0 var(--win-light),
    inset 0 -1px 0 var(--win-shadow);
}

.explorer__up {
  width: 2.25rem;
  padding: 0;
}

.explorer__address {
  display: flex;
  flex: 1 1 14rem;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
  margin-left: 0.125rem;
}

.explorer__address-label {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

.explorer__address-field {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.5rem;
  font-family: var(--win-font-mono);
  font-size: 0.8125rem;
}

@container (max-width: 420px) {
  .explorer__address-label {
    display: none;
  }
}

.explorer__view {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0.375rem;
}

.explorer__view:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: -4px;
}

.explorer__icon-sm {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.explorer__icon-lg {
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  image-rendering: pixelated;
  -webkit-user-drag: none;
}

.explorer__items {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 0.5rem;
  padding: 0.25rem;
}

.explorer__item {
  display: flex;
  width: 7rem;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.125rem;
  text-align: center;
  cursor: default;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.explorer__item-label {
  padding: 0.0625rem 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
  line-height: 1.15;
  overflow-wrap: break-word;
  text-wrap: balance;
  max-width: 100%;
}

.explorer__item[aria-selected="true"] .explorer__item-label {
  background-color: var(--win-select);
  color: #ffffff;
}

.explorer__item:focus-visible {
  outline: none;
}

.explorer__item:focus-visible .explorer__item-label {
  outline: 1px dotted var(--win-ink);
  outline-offset: 1px;
}

/* ---------- Manga shelf ---------- */

/*
  Every book cell has the same fixed size, so the planks can be painted by
  the list's background: one raised plank under each row of covers. A row
  is cover + plank + label; the background repeats once per row + gap.
*/
.shelf__books {
  --book-w: 5.5rem;
  --cover-h: 8.25rem; /* 2:3 */
  --plank-h: 0.9375rem; /* 15px: 5px top surface, 10px front edge */
  --label-h: 3.375rem; /* 2 title lines + 1 meta line */
  --row-gap: 0.875rem;
  --row-h: calc(var(--cover-h) + var(--plank-h) + var(--label-h));

  display: grid;
  grid-template-columns: repeat(auto-fill, var(--book-w));
  grid-auto-rows: var(--row-h);
  gap: var(--row-gap) 1rem;
  padding: 0 0.75rem;
  --p0: var(--cover-h);
  --p1: calc(var(--cover-h) + 5px);
  --p2: calc(var(--cover-h) + var(--plank-h));
  background-image: linear-gradient(
    to bottom,
    transparent var(--p0),
    var(--win-face-shade) var(--p0) var(--p1),
    var(--win-shadow) var(--p1) calc(var(--p1) + 1px),
    var(--win-light) calc(var(--p1) + 1px) calc(var(--p1) + 2px),
    var(--win-face) calc(var(--p1) + 2px) calc(var(--p2) - 2px),
    var(--win-shadow) calc(var(--p2) - 2px) calc(var(--p2) - 1px),
    var(--win-dark) calc(var(--p2) - 1px) var(--p2),
    transparent var(--p2)
  );
  background-size: 100% calc(var(--row-h) + var(--row-gap));
  background-repeat: repeat-y;
}

.shelf__section + .shelf__section {
  margin-top: 1.25rem;
}

.shelf__label {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin: 0.25rem 0.75rem 0.5rem;
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  font-weight: 700;
}

.shelf__count {
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--win-muted);
}

.book {
  display: grid;
  grid-template-rows: var(--cover-h) var(--plank-h) auto auto;
  height: 100%;
  color: var(--win-ink);
  text-decoration: none;
}

.book:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: 2px;
}

/* A cover stands on the plank: square-cornered, with a hard 1px edge. */
.book__cover {
  display: grid;
  place-items: center;
  overflow: hidden;
  background-color: var(--win-face-shade);
  box-shadow: inset 0 0 0 1px var(--win-shadow);
}

.book__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book__placeholder {
  width: 2rem;
  height: 2rem;
}

.book__title {
  grid-row: 3;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.25;
  color: var(--win-link);
  text-underline-offset: 2px;
}

.book:hover .book__title {
  text-decoration: underline;
}

.book__meta {
  grid-row: 4;
  white-space: nowrap;
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
  color: var(--win-muted);
}

.shelf__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 3rem 1rem;
  text-align: center;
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

/* ---------- Blinkies ---------- */

.blinkies__note {
  margin: 0.25rem 0.5rem 0.75rem;
  font-size: 0.9375rem;
}

.blinkies__files {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 1.25rem;
  padding: 0.25rem 0.5rem 0.5rem;
}

.blinkies__file {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.blinkies__img {
  width: 176px; /* 88x31 at 2x */
  height: 62px;
  transition: transform 200ms ease-out;
}

.blinkies__img:hover {
  transform: scale(1.06);
}

.blinkies__name {
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
}

/* ---------- vn.txt ---------- */

.textfile {
  margin: 0.25rem 0.5rem;
  max-width: 75ch;
  font-family: var(--win-font-mono);
  font-size: 0.875rem;
  line-height: 1.6;
  white-space: pre-wrap;
}

@media (prefers-reduced-motion: reduce) {
  .blinkies__img {
    transition: none;
  }
}
</style>
