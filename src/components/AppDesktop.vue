<template>
  <!--
    Window layer: every running app as one AppWindow, over the wallpaper and
    desktop icons, under the taskbar. App content mounts when the app opens and
    unmounts when it closes (minimized apps keep their state).
  -->
  <div class="app-desktop fixed inset-0 z-[20]">
    <template v-for="app in apps" :key="app.id">
      <template v-if="windows[app.id].state !== 'closed'">
        <!-- Borderless accessories (Lucky Star BOX) draw their own window. -->
        <component :is="app.component" v-if="app.bare" v-bind="app.props" />
        <AppWindow v-else :id="app.id" :title="app.title">
          <component :is="app.component" />
        </AppWindow>
      </template>
    </template>

    <!-- Startup popup: a mini sticky note, not the whole app. -->
    <DeskStickyNote />
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, onUnmounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppWindow from "@/components/AppWindow.vue";
import DeskStickyNote from "@/components/DeskStickyNote.vue";
import HomeView from "@/views/HomeView.vue";
import { APPS, useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { runStartupPopups } from "@/composables/useStartupPopups";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const ProjectsView = defineAsyncComponent(() => import("@/views/ProjectsView.vue"));
const DiaryView = defineAsyncComponent(() => import("@/views/DiaryView.vue"));
const MyComputerView = defineAsyncComponent(() => import("@/views/MyComputerView.vue"));
const CastView = defineAsyncComponent(() => import("@/views/CastView.vue"));
const DeskNotesView = defineAsyncComponent(() => import("@/views/DeskNotesView.vue"));
const FunFactView = defineAsyncComponent(() => import("@/views/FunFactView.vue"));
const DeskEditorView = defineAsyncComponent(() => import("@/views/DeskEditorView.vue"));
const KonataFusen = defineAsyncComponent(() => import("@/components/accessories/KonataFusen.vue"));
const KonataPlayer = defineAsyncComponent(() => import("@/components/accessories/KonataPlayer.vue"));
const LuckyTyping = defineAsyncComponent(() => import("@/components/accessories/LuckyTyping.vue"));

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);

const { windows, activeId, open } = useWindowManager();
const { viewport } = useCompanions();
const route = useRoute();
const router = useRouter();

const apps = computed(() => [
  { id: "home", title: t.value.desktop.home, component: HomeView },
  { id: "projects", title: t.value.home.projectsTitle, component: ProjectsView },
  { id: "hobbies", title: t.value.desktop.hobbies, component: DiaryView },
  { id: "computer", title: t.value.computer.title, component: MyComputerView },
  { id: "cast", title: t.value.cast.title, component: CastView },
  { id: "desk", title: t.value.deskNotes.title, component: DeskNotesView },
  { id: "fact", title: t.value.funFact.title, component: FunFactView },
  { id: "editor", title: t.value.deskEditor.title, component: DeskEditorView },
  { id: "notes", title: t.value.computer.fusenTitle, component: KonataFusen, bare: true },
  { id: "player", title: t.value.computer.playerTitle, component: KonataPlayer, bare: true },
  { id: "typing1", title: t.value.computer.typingTitle, component: LuckyTyping, bare: true, props: { id: "typing1" } },
  { id: "typing3", title: t.value.computer.typingTitle, component: LuckyTyping, bare: true, props: { id: "typing3" } }
]);

// The address bar follows the active app, so links and reloads land on it.
watch(activeId, (id) => {
  const path = id ? APPS[id].route : "/";
  if (route.path !== path) router.replace(path);
});

// Back from the Access sign-in (/admin/login adds ?desk-editor=1): open the
// Desk Editor and drop the flag from the address.
if (route.query["desk-editor"] !== undefined) {
  open("editor", viewport);
  router.replace({ path: route.path, query: {} });
}

// Once the entrance closes (or at load, if this visit already entered): at
// most one sticky note, the latest unseen note or today's fun fact. Never
// while the owner is signing in or writing in the Desk Editor.
function startupPopups() {
  runStartupPopups({
    busy: () => windows.editor.state !== "closed" || route.query["desk-editor"] !== undefined
  });
}
if (sessionStorage.getItem("jiku-entered") === "true") startupPopups();
else window.addEventListener("jiku-entered", startupPopups, { once: true });
onUnmounted(() => window.removeEventListener("jiku-entered", startupPopups));

// A direct link or Back/Forward to an app page opens that app.
watch(
  () => route.meta.app,
  (app) => {
    if (app && activeId.value !== app) open(app, viewport);
  },
  { immediate: true }
);
</script>
