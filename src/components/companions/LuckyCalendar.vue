<template>
  <CompanionFrame id="calendar" :label="labels.calendar" :hint="labels.moveHint" :floating="floating">
    <div class="calendar">
      <img
        :src="`${base}lucky-star/calendar-skin-${skin}.webp`"
        width="300"
        height="300"
        alt=""
        class="absolute inset-0"
        draggable="false"
      />

      <!-- Year (small digits) over the logo, month (large digits) in the circle. -->
      <span class="year" aria-hidden="true">
        <span v-for="(g, i) in yearGlyphs" :key="i" class="glyph" :style="g"></span>
      </span>

      <button
        type="button"
        class="art-button month"
        :aria-label="`${monthLabel}. ${labels.backToToday}`"
        @pointerdown.stop
        @click.stop="goToday"
      >
        <span v-for="(g, i) in monthGlyphs" :key="i" class="glyph" :style="g"></span>
      </button>

      <!-- The art's ▲ ▼ triangles change the month, like a spinner. -->
      <button
        type="button"
        class="art-button spin spin-up"
        :aria-label="labels.nextMonth"
        @pointerdown.stop
        @click.stop="shiftMonth(1)"
      ></button>
      <button
        type="button"
        class="art-button spin spin-down"
        :aria-label="labels.previousMonth"
        @pointerdown.stop
        @click.stop="shiftMonth(-1)"
      ></button>

      <!-- Day grid under the art's SAN-SAT buttons. -->
      <table class="grid" :aria-label="monthLabel">
        <thead class="sr-only">
          <tr>
            <th v-for="day in weekdayNames" :key="day" scope="col">{{ day }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(week, w) in weeks" :key="w" :style="{ top: `${rowTop(w)}px` }">
            <td
              v-for="(cell, c) in week"
              :key="c"
              :style="{ left: `${COLUMN_CENTERS[c]}px` }"
              :aria-current="cell && cell.today ? 'date' : undefined"
            >
              <template v-if="cell">
                <span class="sr-only">{{ cell.day }}</span>
                <span class="day" aria-hidden="true">
                  <span v-for="(g, i) in cell.glyphs" :key="i" class="glyph" :style="g"></span>
                </span>
                <!-- Today: one of the sheet's red diamond marks. -->
                <span v-if="cell.today" class="today-mark" aria-hidden="true"></span>
              </template>
            </td>
          </tr>
        </tbody>
      </table>

      <button
        type="button"
        class="art-button close-hit"
        :aria-label="labels.hideCalendar"
        @pointerdown.stop
        @click.stop="setVisible('calendar', false)"
      ></button>
    </div>
  </CompanionFrame>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import CompanionFrame from "./CompanionFrame.vue";
import { useCompanions } from "@/composables/useCompanions";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

defineProps({ floating: { type: Boolean, default: true } });

const base = import.meta.env.BASE_URL;
const { state, setVisible } = useCompanions();
const { currentLanguage } = useLanguage();
const labels = computed(() => text[currentLanguage.value].companions);
const locale = computed(() => (currentLanguage.value === "fr" ? "fr-FR" : "en-US"));

const skin = computed(() => state.calendar.skin);

// ---------- Dates ----------

const today = ref(new Date());
const viewYear = ref(today.value.getFullYear());
const viewMonth = ref(today.value.getMonth()); // 0-11

// Roll "today" over at midnight (checked every minute; cheap).
let timer = null;
onMounted(() => {
  timer = setInterval(() => {
    const d = new Date();
    if (d.toDateString() !== today.value.toDateString()) {
      const wasOnToday =
        viewYear.value === today.value.getFullYear() && viewMonth.value === today.value.getMonth();
      today.value = d;
      if (wasOnToday) goToday();
    }
  }, 60_000);
});
onUnmounted(() => clearInterval(timer));

function shiftMonth(delta) {
  const d = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = d.getFullYear();
  viewMonth.value = d.getMonth();
}

function goToday() {
  viewYear.value = today.value.getFullYear();
  viewMonth.value = today.value.getMonth();
}

const monthLabel = computed(() =>
  new Intl.DateTimeFormat(locale.value, { month: "long", year: "numeric" }).format(
    new Date(viewYear.value, viewMonth.value, 1)
  )
);

const weekdayNames = computed(() => {
  const fmt = new Intl.DateTimeFormat(locale.value, { weekday: "long" });
  // 2023-01-01 was a Sunday: the art's columns run Sunday to Saturday.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2023, 0, 1 + i)));
});

// ---------- Glyph sheets (measured from the originals) ----------

// calendar-numbers.png: large digits (row 0-38) and small digits (row 40-59).
const LARGE = [[2, 24], [34, 14], [57, 24], [85, 27], [113, 24], [142, 23], [170, 23], [198, 24], [226, 23], [254, 23]];
const SMALL = [[1, 11], [18, 7], [30, 12], [45, 13], [60, 12], [76, 11], [91, 11], [106, 12], [121, 11], [136, 11]];

function sheetGlyph([x, w], y, h) {
  return {
    width: `${w}px`,
    height: `${h}px`,
    backgroundImage: `url(${base}lucky-star/calendar-numbers.png)`,
    backgroundPosition: `-${x}px -${y}px`
  };
}

const yearGlyphs = computed(() =>
  [...String(viewYear.value)].map((d) => sheetGlyph(SMALL[d], 40, 19))
);
const monthGlyphs = computed(() =>
  [...String(viewMonth.value + 1)].map((d) => sheetGlyph(LARGE[d], 0, 38))
);

// calendar-days.png: 15x22 cells (13x20 glyph + cleared separators).
// Rows: 0 weekday (black), 1 Saturday (blue), 2 Sunday (red).
function dayGlyphs(day, column) {
  const row = column === 0 ? 2 : column === 6 ? 1 : 0;
  return [...String(day)].map((d) => ({
    width: "13px",
    height: "20px",
    backgroundImage: `url(${base}lucky-star/calendar-days.png)`,
    backgroundPosition: `-${Number(d) * 15}px -${row * 22}px`
  }));
}

// Column centres = the art's SAN..SAT buttons; rows start under them.
const COLUMN_CENTERS = [36, 74, 113, 151, 190, 229, 267];

const weeks = computed(() => {
  const first = new Date(viewYear.value, viewMonth.value, 1).getDay();
  const days = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const t = today.value;
  const cells = [];

  for (let i = 0; i < first; i++) cells.push(null);
  for (let day = 1; day <= days; day++) {
    const column = (first + day - 1) % 7;
    cells.push({
      day,
      glyphs: dayGlyphs(day, column),
      today:
        day === t.getDate() && viewMonth.value === t.getMonth() && viewYear.value === t.getFullYear()
    });
  }
  while (cells.length % 7) cells.push(null);

  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
});

// Five rows fit at the original 27px pitch; a six-row month tightens to 25px
// so the last row stays inside the frame.
function rowTop(index) {
  return weeks.value.length > 5 ? 137 + index * 25 : 139 + index * 27;
}
</script>

<style scoped>
.calendar {
  position: relative;
  width: 300px;
  height: 300px;
}

.glyph {
  display: block;
  flex: none;
  background-repeat: no-repeat;
}

.year {
  position: absolute;
  left: 25px;
  top: 16px;
  display: flex;
  gap: 2px;
  pointer-events: none;
}

/* The light-blue circle holds the month; pressing it returns to today. */
.month {
  position: absolute;
  left: 30px;
  top: 34px;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  border-radius: 9999px;
  cursor: pointer;
}

.spin {
  position: absolute;
  width: 28px;
  height: 28px;
  cursor: pointer;
}

.spin-up {
  left: 6px;
  top: 52px;
}

.spin-down {
  left: 84px;
  top: 51px;
}

.grid,
.grid tbody {
  display: block;
}

.grid tr {
  position: absolute;
  left: 0;
  width: 300px;
  height: 22px;
}

.grid td {
  position: absolute;
  top: 0;
  padding: 0;
  transform: translateX(-50%);
}

.day {
  display: flex;
}

/* Two-digit days sit a pixel tighter, as in the original. */
.day .glyph + .glyph {
  margin-left: -1px;
}

/* Sits just left of today's number, clear of the digit and the previous column. */
.today-mark {
  position: absolute;
  left: -15px;
  top: 2px;
  width: 15px;
  height: 16px;
  background: url("/lucky-star/calendar-numbers.png") -280px -1px no-repeat;
  image-rendering: pixelated;
  pointer-events: none;
}

.close-hit {
  position: absolute;
  top: 0;
  right: 0;
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  cursor: pointer;
}
</style>
