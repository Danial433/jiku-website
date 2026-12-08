<template>
  <!--
    Meet the Cast window content: a character viewer, not a chatbot. The cast
    list (grouped, with a search box and a Where they appear filter) sits
    beside the selected profile. In a narrow window the list and the profile
    take turns, with Back to the cast, like Desk Notes.
    Data: src/data/luckyStarCast.js (adapted from the Lucky Star Wiki).
  -->
  <div class="cast" :class="{ 'is-reading': reading }">
    <div class="cast__toolbar">
      <label class="cast__field">
        <span class="cast__field-label">{{ ui.searchLabel }}</span>
        <input v-model="query" type="search" class="win-field" :placeholder="ui.searchPlaceholder" autocomplete="off" />
      </label>
      <label class="cast__field">
        <span class="cast__field-label">{{ ui.filterLabel }}</span>
        <select v-model="filter" class="win-field">
          <option value="all">{{ ui.filterAll }}</option>
          <option value="both">{{ ui.filterBoth }}</option>
          <option value="manga">{{ ui.filterManga }}</option>
          <option value="other">{{ ui.filterOther }}</option>
        </select>
      </label>
    </div>

    <div class="cast__body">
      <nav class="cast__list" :aria-label="ui.listLabel">
        <p v-if="!groups.length" class="cast__empty" role="status">{{ ui.noMatch }}</p>
        <div v-for="group in groups" :key="group.key" class="cast__group">
          <h3 class="cast__group-label">{{ group.label }}</h3>
          <ul>
            <li v-for="person in group.people" :key="person.id">
              <button
                :ref="(el) => (itemRefs[person.id] = el)"
                type="button"
                class="cast__item"
                :class="{ 'is-selected': selected.id === person.id }"
                :aria-current="selected.id === person.id ? 'true' : undefined"
                @click="choose(person.id)"
              >
                <span class="cast__avatar" :style="{ backgroundColor: person.color }" aria-hidden="true">
                  <img v-if="person.picture" :src="pictureOf(person)" alt="" loading="lazy" />
                  <template v-else>{{ initialsOf(person) }}</template>
                </span>
                <span class="cast__item-label">{{ person.name }}</span>
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <article ref="profileRef" class="cast__profile" tabindex="-1" :aria-labelledby="`cast-name-${selected.id}`">
        <button type="button" class="win-btn cast__back" @click="backToList">
          <Icon icon="pixelarticons:arrow-left" class="h-4 w-4 shrink-0" aria-hidden="true" />
          {{ ui.back }}
        </button>

        <header class="cast__header">
          <figure class="cast__picture" :style="{ backgroundColor: selected.picture ? undefined : selected.color }">
            <img v-if="selected.picture" :src="pictureOf(selected)" :alt="selected.name" />
            <span v-else class="cast__picture-initials" aria-hidden="true">{{ initialsOf(selected) }}</span>
          </figure>
          <div class="cast__intro">
            <h2 :id="`cast-name-${selected.id}`" class="cast__name">{{ selected.name }}</h2>
            <p v-if="selected.kanji" class="cast__kanji" lang="ja">{{ selected.kanji }}</p>
            <p class="cast__badge">{{ ui.badges[badgeOf(selected)] }}</p>
            <p class="cast__about">{{ selected.about[lang] }}</p>
          </div>
        </header>

        <dl class="cast__facts">
          <template v-if="selected.birthday">
            <dt>{{ ui.birthday }}</dt>
            <dd>{{ birthdayOf(selected) }}</dd>
          </template>
          <template v-if="selected.school">
            <dt>{{ ui.school }}</dt>
            <dd>{{ ui.schools[selected.school] }}</dd>
          </template>
          <template v-if="selected.class">
            <dt>{{ ui.class }}</dt>
            <dd>{{ selected.class }}</dd>
          </template>
          <template v-if="selected.job">
            <dt>{{ ui.job }}</dt>
            <dd>{{ selected.job[lang] }}</dd>
          </template>
          <template v-if="selected.links.length">
            <dt>{{ ui.links }}</dt>
            <dd>
              <ul class="cast__links">
                <li v-for="[id, relation] in selected.links" :key="id">
                  <button type="button" class="cast__link" @click="jumpTo(id)">
                    {{ byId[id].name }}<span class="cast__relation">, {{ ui.relations[relation] }}</span>
                  </button>
                </li>
              </ul>
            </dd>
          </template>
          <dt>{{ ui.seenIn }}</dt>
          <dd>
            <ul class="cast__seen">
              <li v-for="[medium, detail] in selected.seenIn" :key="medium">
                {{ ui.media[medium] }}<template v-if="detail !== null">: {{ detailOf(detail) }}</template>
              </li>
            </ul>
          </dd>
        </dl>

        <p class="cast__source">
          <a :href="wikiUrl(selected.wiki)" target="_blank" rel="noopener noreferrer">
            {{ ui.wiki }}
            <Icon icon="pixelarticons:open" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </p>
      </article>
    </div>

    <p class="cast__credit">{{ ui.credit }}</p>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref } from "vue";
import { CAST_GROUPS, appearsIn, cast, wikiUrl } from "@/data/luckyStarCast";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();
const lang = computed(() => (currentLanguage.value === "fr" ? "fr" : "en"));
const ui = computed(() => text[currentLanguage.value].cast);

const byId = Object.fromEntries(cast.map((person) => [person.id, person]));

// ---------- List: search and filter ----------

const query = ref("");
const filter = ref("all");

// "Kō" matches "ko": compare without accents or case.
const fold = (value) => value.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

const groups = computed(() => {
  const q = fold(query.value.trim());
  const shown = cast.filter(
    (person) =>
      (filter.value === "all" || appearsIn(person) === filter.value) &&
      (!q || fold(person.name).includes(q) || (person.kanji || "").includes(query.value.trim()))
  );
  return CAST_GROUPS.map((key) => ({
    key,
    label: ui.value.groups[key],
    people: shown.filter((person) => person.group === key)
  })).filter((group) => group.people.length);
});

// ---------- Profile ----------

const selectedId = ref(cast[0].id);
const selected = computed(() => byId[selectedId.value]);

// Narrow windows: true while the profile fills the window instead of the list.
const reading = ref(false);
const profileRef = ref(null);
const itemRefs = reactive({});

async function choose(id) {
  selectedId.value = id;
  reading.value = true;
  await nextTick();
  // Move focus only when the profile replaced the list (narrow window).
  if (itemRefs[id] && !itemRefs[id].offsetParent) profileRef.value?.focus();
}

// A Family and friends link: show that person, and make sure the list can
// show them too.
async function jumpTo(id) {
  const hidden = !groups.value.some((group) => group.people.some((person) => person.id === id));
  if (hidden) {
    query.value = "";
    filter.value = "all";
  }
  selectedId.value = id;
  await nextTick();
  profileRef.value?.focus();
  profileRef.value?.scrollIntoView?.({ block: "nearest" });
  itemRefs[id]?.scrollIntoView?.({ block: "nearest" });
}

async function backToList() {
  reading.value = false;
  await nextTick();
  itemRefs[selectedId.value]?.focus();
}

// ---------- Formatting ----------

const pictureOf = (person) => `${import.meta.env.BASE_URL}lucky-star/cast/${person.id}.webp`;

// "Konata Izumi" → "KI", "Cherry" → "C".
const initialsOf = (person) =>
  person.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

function badgeOf(person) {
  const where = appearsIn(person);
  if (where !== "other") return where;
  const media = person.seenIn.map(([medium]) => medium);
  if (media.includes("game")) return "game";
  if (media.includes("spinoff")) return "spinoff";
  return "anime";
}

function birthdayOf(person) {
  const [month, day] = person.birthday.split("-").map(Number);
  return new Intl.DateTimeFormat(lang.value === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long" }).format(
    new Date(2000, month - 1, day)
  );
}

const detailOf = (detail) =>
  typeof detail === "number" ? ui.value.episode.replace("{n}", detail) : ui.value.details[detail];
</script>

<style scoped>
/* Layout follows the app window's width, not the browser's. */
.cast {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.75rem;
  color: var(--win-ink);
}

/* ---------- Toolbar ---------- */

.cast__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
}

.cast__field {
  display: flex;
  min-width: 0;
  flex: 1 1 12rem;
  flex-direction: column;
  gap: 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

.cast__field .win-field {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

/* ---------- List beside the profile ---------- */

.cast__body {
  display: grid;
  grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}

.cast__list {
  display: flex;
  max-height: 32rem;
  flex-direction: column;
  gap: 0.625rem;
  overflow-y: auto;
  padding: 0.375rem;
  background-color: var(--win-field);
  box-shadow:
    inset 1px 1px 0 var(--win-shadow),
    inset -1px -1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-dark),
    inset -2px -2px 0 var(--win-light-2);
}

.cast__empty {
  padding: 0.5rem 0.25rem;
  font-family: var(--win-font-pixel);
}

.cast__group-label {
  padding: 0 0.25rem 0.125rem;
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--win-muted);
}

.cast__item {
  display: flex;
  width: 100%;
  min-height: 2rem;
  align-items: center;
  gap: 0.5rem;
  padding: 0.1875rem 0.25rem;
  text-align: left;
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  color: var(--win-ink);
}

.cast__item-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cast__item.is-selected {
  background-color: var(--win-select);
  color: #ffffff;
}

.cast__item:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: -2px;
}

.cast__item.is-selected:focus-visible {
  outline-color: #ffffff;
}

/* Small square badge: the picture, or initials on the character's colour. */
.cast__avatar {
  display: inline-grid;
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
  place-items: center;
  overflow: hidden;
  font-size: 0.6875rem;
  font-weight: 700;
  color: #3d1838;
  box-shadow: inset 0 0 0 1px var(--win-dark);
}

.cast__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

/* ---------- Profile ---------- */

.cast__profile {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.875rem;
  background-color: var(--win-field);
  box-shadow:
    inset 1px 1px 0 var(--win-shadow),
    inset -1px -1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-dark),
    inset -2px -2px 0 var(--win-light-2);
}

.cast__profile:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: -4px;
}

.cast__back {
  display: none;
  align-self: flex-start;
}

.cast__header {
  display: flex;
  gap: 0.875rem;
  align-items: flex-start;
}

.cast__picture {
  display: grid;
  width: 8rem;
  height: 11rem;
  flex-shrink: 0;
  place-items: center;
  overflow: hidden;
  background-color: var(--win-face);
  box-shadow:
    inset 1px 1px 0 var(--win-dark),
    inset -1px -1px 0 var(--win-dark);
}

.cast__picture img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.cast__picture-initials {
  font-family: var(--win-font-pixel);
  font-size: 2.5rem;
  font-weight: 700;
  color: #3d1838;
}

.cast__intro {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.375rem;
}

.cast__name {
  font-family: var(--win-font-pixel);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.15;
}

.cast__kanji {
  color: var(--win-muted);
  font-size: 0.9375rem;
}

.cast__badge {
  padding: 0.0625rem 0.375rem;
  font-family: var(--win-font-pixel);
  font-size: 0.75rem;
  font-weight: 700;
  box-shadow: inset 0 0 0 1px var(--win-ink);
}

.cast__about {
  max-width: 60ch;
  font-size: 0.9375rem;
  line-height: 1.55;
}

.cast__facts {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 0.5rem 0.875rem;
  font-size: 0.9375rem;
}

.cast__facts dt {
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--win-muted);
  padding-top: 0.125rem;
}

.cast__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.375rem;
}

/* Family and friends: links that open that person's profile. */
.cast__link {
  padding: 0.0625rem 0.25rem;
  color: var(--win-select);
  text-decoration: underline;
  text-underline-offset: 2px;
  text-align: left;
}

.cast__link:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: 1px;
}

.cast__relation {
  color: var(--win-muted);
  text-decoration: none;
  display: inline-block;
}

.cast__seen {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.cast__source a {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  color: var(--win-select);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.cast__credit {
  font-size: 0.75rem;
  color: var(--win-muted);
}

/* Narrow window: the profile gets the whole window, with Back to the cast. */
@container (max-width: 34rem) {
  .cast__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .cast:not(.is-reading) .cast__profile,
  .cast.is-reading .cast__list,
  .cast.is-reading .cast__toolbar {
    display: none;
  }

  .cast__list {
    max-height: none;
  }

  .cast__back {
    display: inline-flex;
  }

  .cast__item {
    min-height: 2.75rem;
  }

  .cast__header {
    flex-direction: column;
  }

  .cast__facts {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.125rem;
  }

  .cast__facts dd {
    margin-bottom: 0.375rem;
  }
}
</style>
