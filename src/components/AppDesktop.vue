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
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppWindow from "@/components/AppWindow.vue";
import HomeView from "@/views/HomeView.vue";
import { APPS, useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { explorerRoute, inHobbies, useExplorer } from "@/composables/useExplorer";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const MyComputerView = defineAsyncComponent(() => import("@/views/MyComputerView.vue"));
const CastView = defineAsyncComponent(() => import("@/views/CastView.vue"));
const DeskNotesView = defineAsyncComponent(() => import("@/views/DeskNotesView.vue"));
const DeskEditorView = defineAsyncComponent(() => import("@/views/DeskEditorView.vue"));
const KonataFusen = defineAsyncComponent(() => import("@/components/accessories/KonataFusen.vue"));
const KonataPlayer = defineAsyncComponent(() => import("@/components/accessories/KonataPlayer.vue"));
const LuckyTyping = defineAsyncComponent(() => import("@/components/accessories/LuckyTyping.vue"));

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);

const { windows, activeId, open } = useWindowManager();
const { viewport } = useCompanions();
const { current: explorerFolder, location: explorerLocation } = useExplorer();
const route = useRoute();
const router = useRouter();

const apps = computed(() => [
  { id: "home", title: t.value.desktop.home, component: HomeView },
  // The Explorer's title is the open folder's name, as in Windows.
  { id: "computer", title: explorerFolder.value.label, component: MyComputerView },
  { id: "cast", title: t.value.cast.title, component: CastView },
  { id: "desk", title: t.value.deskNotes.title, component: DeskNotesView },
  { id: "editor", title: t.value.deskEditor.title, component: DeskEditorView },
  { id: "notes", title: t.value.computer.fusenTitle, component: KonataFusen, bare: true },
  { id: "player", title: t.value.computer.playerTitle, component: KonataPlayer, bare: true },
  { id: "typing1", title: t.value.computer.typingTitle, component: LuckyTyping, bare: true, props: { id: "typing1" } },
  { id: "typing3", title: t.value.computer.typingTitle, component: LuckyTyping, bare: true, props: { id: "typing3" } }
]);

// The address bar follows the active app (and the Explorer's folder), so
// links and reloads land on it.
watch([activeId, explorerRoute], ([id]) => {
  const path = id === "computer" ? explorerRoute.value : id ? APPS[id].route : "/";
  if (route.path !== path) router.replace(path);
});

// Back from the Access sign-in (/admin/login adds ?desk-editor=1): open the
// Desk Editor and drop the flag from the address.
if (route.query["desk-editor"] !== undefined) {
  open("editor", viewport);
  router.replace({ path: route.path, query: {} });
}

// A direct link or Back/Forward to an app page opens that app. /hobbies is
// already showing while the active Explorer is anywhere inside Hobbies.
watch(
  () => route.meta.app,
  (app) => {
    const showing = app === "hobbies" ? activeId.value === "computer" && inHobbies(explorerLocation.value) : activeId.value === app;
    if (app && !showing) open(app, viewport);
  },
  { immediate: true }
);
</script>
