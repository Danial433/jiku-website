<template>
  <!--
    The desktop. The wallpaper comes from the Display Properties theme (body styles
    and [data-theme] tokens in main.css). .on-desktop gives text that sits straight
    on the wallpaper the theme's desktop ink; windows and cards set their own ink.
  -->
  <div class="on-desktop relative min-h-screen overflow-x-clip">
    <h1 class="sr-only">Jiku Labs</h1>
    <JikuParticles />
    <EntranceOverlay />

    <!-- Music lives in useMusicPlayer.js (one audio for the site); the taskbar opens its player. -->
    <TaskbarComponent />
    <DisplayProperties />

    <!-- Lucky Star desktop companions (floating layer, 1024px and wider). -->
    <DesktopCompanions />

    <!-- Bottom padding keeps content and footer clear of the fixed taskbar (48px / 40px). -->
    <!--
      .desktop-content lets clicks pass through its empty margins to the
      companions underneath; its children (pages, footer) take the pointer.
    -->
    <div class="desktop-content relative z-10 pb-12 sm:pb-10">
      <DesktopIcons />
      <RouterView />
      <CompanionShelf />
    </div>

    <!-- Jiku OS app windows (one per app), over the desktop, under the taskbar. -->
    <AppDesktop />
  </div>
</template>

<script setup>
import { RouterView } from "vue-router";
import AppDesktop from "@/components/AppDesktop.vue";
import TaskbarComponent from "@/components/TaskbarComponent.vue";
import JikuParticles from "@/components/JikuParticles.vue";
import EntranceOverlay from "@/components/EntranceOverlay.vue";
import DesktopIcons from "@/components/DesktopIcons.vue";
import DisplayProperties from "@/components/DisplayProperties.vue";
import DesktopCompanions from "@/components/companions/DesktopCompanions.vue";
import CompanionShelf from "@/components/companions/CompanionShelf.vue";
</script>
