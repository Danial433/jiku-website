<template>
  <!--
    Jiku OS welcome dialog. A native <dialog> opened with showModal(), so the
    browser handles the top layer, focus trapping and the inert desktop behind
    it. It has no title bar controls: the only ways out are the real buttons.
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
          @click="enterAsVisitor"
        >
          {{ t.enter }}
        </button>

        <button
          v-if="!identityPanelOpen"
          ref="identifyRef"
          type="button"
          class="win-btn"
          @click="openIdentityPanel"
        >
          {{ t.identify }}
        </button>
      </div>

      <form
        v-if="identityPanelOpen"
        class="entrance__identity"
        @submit.prevent="verifyIdentity"
      >
        <label for="entrance-code" class="entrance__label">{{ t.codeLabel }}</label>

        <input
          id="entrance-code"
          ref="codeRef"
          v-model="identityCode"
          type="password"
          autocomplete="current-password"
          class="win-field"
          :aria-invalid="identityError ? 'true' : undefined"
          :aria-describedby="identityError ? 'entrance-error' : undefined"
        />

        <p v-if="identityError" id="entrance-error" class="entrance__error" role="alert">
          {{ identityError }}
        </p>

        <div class="entrance__actions">
          <button type="submit" class="win-btn" :disabled="isChecking">
            {{ isChecking ? t.checking : t.verify }}
          </button>

          <button type="button" class="win-btn" @click="closeIdentityPanel">
            {{ t.cancel }}
          </button>
        </div>
      </form>
    </div>
  </dialog>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { useIdentity } from "@/composables/useIdentity";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import PixelMug from "@/components/PixelMug.vue";

const API_IDENTIFY_URL = "https://api.jikulabs.xyz/identify";

const { setIdentity, clearIdentity } = useIdentity();
const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value].entrance);

const showEntrance = ref(sessionStorage.getItem("jiku-entered") !== "true");
const identityPanelOpen = ref(false);
const identityCode = ref("");
// Error keys ("invalid" / "unreachable"), so the message follows EN/FR switches.
const identityErrorKey = ref("");
const identityError = computed(() => (identityErrorKey.value ? t.value[identityErrorKey.value] : ""));
const isChecking = ref(false);

const dialogRef = ref(null);
const identifyRef = ref(null);
const codeRef = ref(null);

onMounted(() => {
  if (showEntrance.value) dialogRef.value?.showModal();
});

// Esc never skips the welcome (entry also starts the music and marks the
// session). Inside the identity form it backs out to the main choice.
// Handled on keydown too: a cancelled keydown stops the browser from sending
// a close request at all (Chromium force-closes on a repeated Esc otherwise).
function onCancel(event) {
  event.preventDefault();
  if (identityPanelOpen.value) closeIdentityPanel();
}

// Safety net if a browser still closes the modal: until the visitor has
// actually entered, put the dialog back and keep focus where it was.
function onClose() {
  if (!showEntrance.value) return;
  const last = document.activeElement;
  dialogRef.value?.showModal();
  if (dialogRef.value?.contains(last)) last.focus();
}

function finishEntry() {
  sessionStorage.setItem("jiku-entered", "true");
  showEntrance.value = false;
  window.dispatchEvent(new Event("jiku-entered"));
}

function enterAsVisitor() {
  clearIdentity();
  finishEntry();
}

async function openIdentityPanel() {
  identityPanelOpen.value = true;
  identityErrorKey.value = "";
  await nextTick();
  codeRef.value?.focus();
}

async function closeIdentityPanel() {
  identityPanelOpen.value = false;
  identityCode.value = "";
  identityErrorKey.value = "";
  await nextTick();
  identifyRef.value?.focus();
}

async function verifyIdentity() {
  const code = identityCode.value.trim();

  if (!code || isChecking.value) return;

  isChecking.value = true;
  identityErrorKey.value = "";

  try {
    const response = await fetch(API_IDENTIFY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ code })
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      identityErrorKey.value = "invalid";
      return;
    }

    setIdentity(data.identity);
    finishEntry();
  } catch (error) {
    identityErrorKey.value = "unreachable";
  } finally {
    isChecking.value = false;
  }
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

/* Identity form, set off by an etched line. */
.entrance__identity {
  margin-top: 1rem;
  padding-top: 0.875rem;
  border-top: 1px solid var(--win-shadow);
  box-shadow: inset 0 1px 0 var(--win-light);
}

.entrance__label {
  display: block;
  margin-bottom: 0.375rem;
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
}

.entrance__error {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #a3261f;
}

@media (pointer: coarse) {
  .entrance .win-btn {
    min-height: 2.75rem;
  }
}
</style>
