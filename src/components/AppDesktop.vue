<template>
  <!--
    Window layer: every running app as one AppWindow, over the wallpaper and
    desktop icons, under the taskbar. App content mounts when the app opens and
    unmounts when it closes (minimized apps keep their state).
  -->
  <div class="app-desktop fixed inset-0 z-[20]">
    <template v-for="app in apps" :key="app.id">
      <AppWindow v-if="windows[app.id].state !== 'closed'" :id="app.id" :title="app.title">
        <component :is="app.component" />
      </AppWindow>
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
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const ProjectsView = defineAsyncComponent(() => import("@/views/ProjectsView.vue"));
const DiaryView = defineAsyncComponent(() => import("@/views/DiaryView.vue"));
const ChatroomView = defineAsyncComponent(() => import("@/views/ChatroomView.vue"));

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
  { id: "chatroom", title: t.value.desktop.chatroom, component: ChatroomView }
]);

// The address bar follows the active app, so links and reloads land on it.
watch(activeId, (id) => {
  const path = id ? APPS[id].route : "/";
  if (route.path !== path) router.replace(path);
});

// A direct link or Back/Forward to an app page opens that app.
watch(
  () => route.meta.app,
  (app) => {
    if (app && activeId.value !== app) open(app, viewport);
  },
  { immediate: true }
);
</script>
