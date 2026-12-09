<template>
  <!--
    Jiku OS welcome dialog. A native <dialog> opened with showModal(), so the
    browser handles the top layer, focus trapping and the inert desktop behind
    it. It has no title bar controls: the only ways out are its two buttons,
    Enter as Guest (the default, so Enter key works) and Owner Logon….
  -->
  <dialog
    v-if="showEntrance"
    ref="dialogRef"
    class="entrance win-window"
    aria-labelledby="entrance-title"
    aria-describedby="entrance-message"
    @keydown.esc="onCancel"
    @cancel="onCancel"
    @close="onClose"
  >
    <div class="win-titlebar">
      <span>Jiku OS</span>
    </div>

    <div class="entrance__body">
      <div class="entrance__greeting">
        <PixelMug class="entrance__mug" />

        <div class="min-w-0">
          <h2 id="entrance-title" class="entrance__title">{{ t.title }}</h2>
          <p id="entrance-message" class="entrance__message">{{ t.message }}</p>
        </div>
      </div>

      <div class="entrance__actions">
        <button
          type="button"
          class="win-btn entrance__default"
          autofocus
          @click="finishEntry"
        >
          {{ t.guest }}
        </button>
        <button type="button" class="win-btn" @click="ownerLogon">
          {{ t.owner }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import PixelMug from "@/components/PixelMug.vue";
import { useMusicPlayer } from "@/composables/useMusicPlayer";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value].entrance);

const showEntrance = ref(sessionStorage.getItem("jiku-entered") !== "true");
const dialogRef = ref(null);

onMounted(() => {
  if (showEntrance.value) dialogRef.value?.showModal();
});

// Esc never skips the welcome (entry also starts the music and marks the
// session). Handled on keydown too: a cancelled keydown stops the browser from
// sending a close request at all (Chromium force-closes on a repeated Esc otherwise).
function onCancel(event) {
  event.preventDefault();
}

// Safety net if a browser still closes the modal: until the visitor has
// actually entered, put the dialog back and keep focus where it was.
function onClose() {
  if (!showEntrance.value) return;
  const last = document.activeElement;
  dialogRef.value?.showModal();
  if (dialogRef.value?.contains(last)) last.focus();
}

const { play } = useMusicPlayer();
const { open } = useWindowManager();
const { viewport } = useCompanions();

// Both buttons enter the same way. The click is the user gesture browsers
// need before audio, so the music player's BGM starts here.
function finishEntry() {
  sessionStorage.setItem("jiku-entered", "true");
  showEntrance.value = false;
  play();
  window.dispatchEvent(new Event("jiku-entered"));
}

// Owner Logon… only opens the Desk Editor, which runs the real sign-in
// (Cloudflare Access, verified by the Worker). This button grants nothing,
// and it does not touch the ChatRoom persona in useIdentity.js. The editor
// opens before "jiku-entered" so the startup popups see it and stay away.
function ownerLogon() {
  open("editor", viewport);
  finishEntry();
}
</script>

<style scoped>
.entrance {
  width: min(25rem, calc(100vw - 1.5rem));
  max-width: none;
  margin: auto;
  border: 0;
  overflow: visible;
  /* Hard pixel shadow, no blur, as Win95 windows cast. */
  filter: drop-shadow(2px 2px 0 var(--win-dark));
}

/* Light tint only: the wallpaper stays recognisable behind the dialog. */
.entrance::backdrop {
  background: rgb(42 15 36 / 0.18);
}

.entrance__body {
  padding: 1rem 0.875rem 0.875rem;
}

.entrance__greeting {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.entrance__mug {
  flex: 0 0 auto;
  width: 4.25rem; /* 17px grid at 4x, as on Home */
  height: 4.25rem;
}

.entrance__title {
  font-family: var(--win-font-pixel);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.2;
  text-wrap: balance;
}

.entrance__message {
  margin-top: 0.375rem;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--win-muted);
}

.entrance__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}

.entrance__actions .win-btn {
  min-width: 6.5rem;
}

/* Default button: the extra 1px ink outline of a classic dialog's OK button. */
.entrance__default {
  box-shadow:
    0 0 0 1px var(--win-dark),
    inset -1px -1px 0 var(--win-dark),
    inset 1px 1px 0 var(--win-light),
    inset -2px -2px 0 var(--win-shadow),
    inset 2px 2px 0 var(--win-light-2);
}

/* The focus rectangle shows whenever the default button has focus,
   including the automatic focus when the dialog opens. */
.entrance__default:focus {
  outline: 1px dotted var(--win-ink);
  outline-offset: -5px;
}

@media (pointer: coarse) {
  .entrance .win-btn {
    min-height: 2.75rem;
  }
}
</style>
