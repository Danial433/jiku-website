<template>
  <!--
    Lives in the taskbar tray (TaskbarComponent.vue), which stays mounted in
    DefaultLayout, so music keeps playing across route changes.
  -->
  <button
    @click="toggleMusic"
    type="button"
    class="tray-btn"
    :class="{ 'is-on': isPlaying }"
    :aria-pressed="isPlaying"
    :aria-label="labels.musicLabel"
    :title="isPlaying ? labels.musicOn : labels.musicOff"
  >
    <Icon
      :icon="isPlaying ? 'mingcute:music-2-fill' : 'mingcute:volume-mute-fill'"
      class="h-4 w-4 shrink-0"
      aria-hidden="true"
    />
    <span class="hidden sm:inline">
      {{ isPlaying ? labels.musicOn : labels.musicOff }}
    </span>
  </button>

  <audio
    ref="audioRef"
    src="/audio/site-theme.mp3"
    loop
    preload="auto"
  ></audio>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();
const labels = computed(() => text[currentLanguage.value].taskbar);

const audioRef = ref(null);
const isPlaying = ref(false);

async function playMusic() {
  if (!audioRef.value) return;

  audioRef.value.volume = 0.05;

  try {
    await audioRef.value.play();
    isPlaying.value = true;
    localStorage.setItem("my-music", "on");
  } catch (error) {
    isPlaying.value = false;
    console.log("Music play failed:", error);
  }
}

function pauseMusic() {
  if (!audioRef.value) return;

  audioRef.value.pause();
  isPlaying.value = false;
  localStorage.setItem("my-music", "off");
}

async function toggleMusic() {
  if (isPlaying.value) {
    pauseMusic();
    return;
  }

  await playMusic();
}

function handleEntryClick() {
  const musicPreference = localStorage.getItem("my-music");

  if (musicPreference === "off") return;

  playMusic();
}

onMounted(() => {
  window.addEventListener("jiku-entered", handleEntryClick);
});

onUnmounted(() => {
  window.removeEventListener("jiku-entered", handleEntryClick);
});
</script>
