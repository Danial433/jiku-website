<template>
  <!--
    Under-construction notice as a compact Win95 dialog (same pattern as the
    Jiku OS welcome). Native <dialog> + showModal(): top layer, focus trap and
    inert desktop come from the browser. Esc or the button dismisses it.
  -->
  <dialog
    v-if="showNotice"
    ref="noticeRef"
    class="chat-notice win-window"
    aria-labelledby="chat-notice-title"
    aria-describedby="chat-notice-message"
    @close="showNotice = false"
  >
    <div class="win-titlebar">
      <span>Notice</span>
    </div>

    <div class="chat-notice__body">
      <div class="chat-notice__message">
        <img
          :src="shortcutIcon"
          width="32"
          height="32"
          alt=""
          class="chat-notice__icon"
        />

        <div class="min-w-0">
          <h2 id="chat-notice-title" class="chat-notice__title">
            This page is actively under construction
          </h2>
          <p id="chat-notice-message" class="chat-notice__text">
            I'm experimenting with AI here, because I'm so lonely, I made a small character chat space.
          </p>
          <p class="chat-notice__note">
            Some things may change, break, or behave strangely while I test new ideas.
          </p>
        </div>
      </div>

      <div class="chat-notice__actions">
        <button type="button" class="win-btn chat-notice__default" autofocus @click="closeNotice">
          Enter ChatRoom
        </button>
      </div>
    </div>
  </dialog>

  <!--
    ChatRoom.exe content (Jiku OS), composed like a visual-novel scene in three
    layers: edge-to-edge setting background, character sprite, then a wide, low
    box with a nameplate on its upper-left edge. Browsing only: choosing a
    character makes no network request (live chat is switched off below).
  -->
  <section class="vn" aria-labelledby="vn-name">
    <div class="vn__toolbar" role="group" aria-label="Characters">
      <button
        v-for="character in characters"
        :key="character.id"
        type="button"
        class="win-btn"
        :class="{ 'is-active': selectedCharacterId === character.id }"
        :aria-pressed="selectedCharacterId === character.id ? 'true' : 'false'"
        @click="selectCharacter(character.id)"
      >
        {{ character.name }}
      </button>
    </div>

    <div class="vn__stage" :data-setting="currentCharacter.id">
      <img class="vn__sprite" :src="spriteSrc" alt="" @error="spriteFailed = true" />

      <div class="vn__box">
        <h2 id="vn-name" class="vn__nameplate">{{ currentCharacter.name }}</h2>

        <!-- Focusable so long profiles can be scrolled with the keyboard. -->
        <div class="vn__text" tabindex="0" aria-labelledby="vn-name">
          <p class="vn__label">Profile</p>
          <p class="vn__lead">{{ currentCharacter.shortDescription }}</p>
          <p class="vn__body">{{ currentCharacter.personality }}</p>
        </div>
      </div>
    </div>

    <p class="vn__status">
      A small experimental room for characters, roleplay, ideas, and strange conversations.
    </p>
  </section>

  <!-- Live chat panel: kept for when the chat service is back (LIVE_CHAT_ENABLED). -->
  <div v-if="LIVE_CHAT_ENABLED" class="mint-skin p-2 sm:p-3">
    <section class="jiku-card rounded-3xl overflow-hidden">
      <div class="p-5 sm:p-8">
        <main class="space-y-4 min-w-0">
          <div
            class="rounded-2xl border border-[#7ed9ad]/50 bg-[#f4fff9]/80 overflow-hidden min-h-[520px] flex flex-col"
          >
            <div
              class="flex items-center justify-between gap-3 p-4 border-b border-[#7ed9ad]/40 bg-[#d7f5e6]/50"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="min-w-0">
                  <p class="font-bold leading-tight">{{ currentCharacter.name }}</p>
                  <p class="text-xs opacity-50 mt-1">
                    Memory note: I can only recall recent messages here, not everything forever.
                  </p>
                </div>
              </div>

              <div class="relative shrink-0">
                <button
                  @click="toggleCharacterMenu"
                  type="button"
                  class="px-3 py-2 rounded-xl bg-white/70 border border-[#7ed9ad]/50 hover:bg-[#7ed9ad]/30 duration-200 flex items-center gap-2 font-bold text-sm"
                >
                  <span class="hidden sm:inline">{{ currentCharacter.name }}</span>

                  <Icon
                    icon="mingcute:down-fill"
                    class="duration-200"
                    :class="characterMenuOpen ? 'rotate-180' : ''"
                  />
                </button>

                <div
                  v-if="characterMenuOpen"
                  class="absolute right-0 mt-2 z-30 w-60 rounded-2xl border border-[#7ed9ad]/50 bg-[#f4fff9] shadow-xl overflow-hidden"
                >
                  <button
                    v-for="character in characters"
                    :key="character.id"
                    @click="selectCharacter(character.id)"
                    type="button"
                    class="w-full text-left p-3 hover:bg-[#d7f5e6] duration-200"
                    :class="selectedCharacterId === character.id ? 'bg-[#7ed9ad]/30' : ''"
                  >
                    <div class="min-w-0">
                      <p class="font-bold">{{ character.name }}</p>
                      <p class="text-xs opacity-70 truncate">
                        {{ character.shortDescription }}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div class="flex-1 p-4 overflow-y-auto space-y-3">
              <div
                v-for="message in messages"
                :key="message.id"
                class="rounded-2xl p-3 border max-w-[85%]"
                :class="
                  message.role === 'user'
                    ? 'bg-[#7ed9ad]/25 border-[#7ed9ad]/50 ml-auto'
                    : 'bg-white/70 border-[#7ed9ad]/30 mr-auto'
                "
              >
                <p class="text-xs uppercase tracking-[0.2em] opacity-50 mb-1">
                  {{ message.role === "user" ? identity.name : currentCharacter.name }}
                </p>

                <MarkdownComponent :content="message.text" />
              </div>
            </div>

            <form
              @submit.prevent="sendMessage"
              class="p-4 border-t border-[#7ed9ad]/40 bg-[#f4fff9]/80"
            >
              <div class="flex max-sm:flex-col gap-2">
                <input
                  v-model="chatInput"
                  type="text"
                  placeholder="Type a message, scene, or project thought..."
                  class="w-full rounded-xl border border-[#7ed9ad]/50 bg-white/70 px-4 py-2 outline-none focus:border-[#3f9f73]"
                />

                <button
                  type="submit"
                  :disabled="isCharacterThinking"
                  class="px-4 py-2 rounded-xl bg-[#7ed9ad] text-[#1f3329] font-bold hover:scale-105 duration-200 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {{ isCharacterThinking ? "Thinking..." : "Send" }}
                </button>
              </div>
            </form>
          </div>

        </main>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from "vue";
import { characters, SPRITE_FALLBACK } from "@/data/characters";
import MarkdownComponent from "@/components/MarkdownComponent.vue";
import { useIdentity } from "@/composables/useIdentity";

const API_URL = "https://api.jikulabs.xyz/chat";

// Live chat is unavailable for now: ChatRoom shows a character gallery and
// makes no requests. Set to true to bring back the chat panel and openings.
const LIVE_CHAT_ENABLED = false;

const selectedCharacterId = ref(localStorage.getItem("jiku-character") || "shizuku");
const characterMenuOpen = ref(false);
const showNotice = ref(true);
const noticeRef = ref(null);
// Same icon as the ChatRoom.exe desktop shortcut.
const shortcutIcon = `${import.meta.env.BASE_URL}win95-icons/netmeeting-chat.png`;
const { identity } = useIdentity();

const chatInput = ref("");
const isCharacterThinking = ref(false);


const currentCharacter = computed(() => {
  return characters.find((character) => character.id === selectedCharacterId.value) || characters[0];
});

const messages = ref([]);

// Sprite path from the character data, or the shared silhouette when it is
// empty or fails to load.
const spriteFailed = ref(false);
const spriteSrc = computed(() => {
  const path = (!spriteFailed.value && currentCharacter.value.sprite) || SPRITE_FALLBACK;
  return `${import.meta.env.BASE_URL}${path}`;
});

watch(selectedCharacterId, () => {
  spriteFailed.value = false;
});

onMounted(() => {
  noticeRef.value?.showModal();
  if (LIVE_CHAT_ENABLED) startCharacterConversation();
});

watch(selectedCharacterId, () => {
  localStorage.setItem("jiku-character", selectedCharacterId.value);
  if (LIVE_CHAT_ENABLED) startCharacterConversation();
});

watch(
  () => identity.value.role,
  () => {
    if (LIVE_CHAT_ENABLED) startCharacterConversation();
  }
);

function toggleCharacterMenu() {
  characterMenuOpen.value = !characterMenuOpen.value;
}

function closeNotice() {
  noticeRef.value?.close();
  showNotice.value = false;
}

function selectCharacter(id) {
  selectedCharacterId.value = id;
  characterMenuOpen.value = false;
}

function getCharacterOpeningPrompt() {
  return `${currentCharacter.value.firstScenePrompt}

Scene:
${currentCharacter.value.scenario}

Personality:
${currentCharacter.value.personality}

Speaking style:
${currentCharacter.value.speakingStyle}`;
}

async function startCharacterConversation() {
  const characterAtStart = currentCharacter.value;
  const thinkingMessageId = crypto.randomUUID();

  isCharacterThinking.value = true;

  messages.value = [
    {
      id: thinkingMessageId,
      role: "assistant",
      text: `${characterAtStart.name} is connecting...`
    }
  ];

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        personality: selectedCharacterId.value,
        character: currentCharacter.value,
        userProfile: identity.value,
        history: [],
        message: getCharacterOpeningPrompt()
      })
    });

    const data = await response.json();

    const thinkingMessage = messages.value.find(
      (message) => message.id === thinkingMessageId
    );

    if (thinkingMessage) {
      thinkingMessage.text = data.reply || "....";
    }
  } catch (error) {
    const thinkingMessage = messages.value.find(
      (message) => message.id === thinkingMessageId
    );

    if (thinkingMessage) {
      thinkingMessage.text = "I could not reach the Chatroom API right now.";
    }
  } finally {
    isCharacterThinking.value = false;
  }
}

async function sendMessage() {
  const text = chatInput.value.trim();

  if (!text || isCharacterThinking.value) return;

  const previousHistory = messages.value.slice(-20).map((message) => ({
    role: message.role,
    text: message.text
  }));

  messages.value.push({
    id: crypto.randomUUID(),
    role: "user",
    text
  });

  chatInput.value = "";
  isCharacterThinking.value = true;

  const thinkingMessageId = crypto.randomUUID();

  messages.value.push({
    id: thinkingMessageId,
    role: "assistant",
    text: `${currentCharacter.value.name} is thinking...`
  });

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text,
        personality: selectedCharacterId.value,
        character: currentCharacter.value,
        userProfile: identity.value,
        history: previousHistory
      })
    });

    const data = await response.json();

    const thinkingMessage = messages.value.find(
      (message) => message.id === thinkingMessageId
    );

    if (thinkingMessage) {
      thinkingMessage.text = data.reply || "I could not generate a reply.";
    }
  } catch (error) {
    const thinkingMessage = messages.value.find(
      (message) => message.id === thinkingMessageId
    );

    if (thinkingMessage) {
      thinkingMessage.text = "I could not reach the Chatroom API right now.";
    }
  } finally {
    isCharacterThinking.value = false;
  }
}
</script>
<style scoped>
/* ---------- Under-construction notice (Win95 dialog) ---------- */

.chat-notice {
  width: min(26rem, calc(100vw - 1.5rem));
  max-width: none;
  margin: auto;
  border: 0;
  overflow: visible;
  color: var(--win-ink);
  /* Hard pixel shadow, no blur, as Win95 windows cast. */
  filter: drop-shadow(2px 2px 0 var(--win-dark));
}

/* Light tint only: the desktop stays recognisable behind the dialog. */
.chat-notice::backdrop {
  background: rgb(42 15 36 / 0.18);
}

.chat-notice__body {
  padding: 1rem 0.875rem 0.875rem;
}

.chat-notice__message {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.chat-notice__icon {
  flex: none;
  width: 32px;
  height: 32px;
  image-rendering: pixelated;
}

.chat-notice__title {
  font-family: var(--win-font-pixel);
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.25;
  text-wrap: balance;
}

.chat-notice__text {
  margin-top: 0.5rem;
  font-size: 0.9375rem;
  line-height: 1.5;
}

.chat-notice__note {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--win-muted);
}

.chat-notice__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

/* Default button: the extra 1px ink outline of a classic dialog's OK button. */
.chat-notice__default {
  min-width: 6.5rem;
  box-shadow:
    0 0 0 1px var(--win-dark),
    inset -1px -1px 0 var(--win-dark),
    inset 1px 1px 0 var(--win-light),
    inset -2px -2px 0 var(--win-shadow),
    inset 2px 2px 0 var(--win-light-2);
}

.chat-notice__default:focus {
  outline: 1px dotted var(--win-ink);
  outline-offset: -5px;
}

@media (pointer: coarse) {
  .chat-notice__default {
    min-height: 2.75rem;
  }
}

/* ---------- Visual-novel scene ---------- */

/* Fills the window body; scrolls only when the window is very short. */
.vn {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 24rem;
  color: var(--win-ink);
}

.vn__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  padding: 0.375rem;
  background-color: var(--win-face);
  border-bottom: 1px solid var(--win-shadow);
  box-shadow: 0 1px 0 var(--win-light);
}

/* Layer 1: edge-to-edge setting background. Sized container, so the sprite
   and box can scale with both the window's width and height. */
.vn__stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  container-type: size;
  background: var(--stage, var(--win-face-shade));
}

.vn__stage[data-setting="shizuku"] {
  /* quiet room near an old shrine */
  --stage: linear-gradient(180deg, #fbe6ee 0%, #f3c6d6 70%, #d99ab3 100%);
}

.vn__stage[data-setting="archivist"] {
  /* dusty archive of paper and shelves */
  --stage: linear-gradient(180deg, #f6ecdc 0%, #e7d4b5 70%, #c9ad85 100%);
}

.vn__stage[data-setting="terminal"] {
  /* dim server room, green monitor glow */
  --stage: linear-gradient(180deg, #2c3d36 0%, #1d2b26 70%, #121b18 100%);
}

.vn__stage[data-setting="rinka"] {
  /* shrine path in the late afternoon */
  --stage: linear-gradient(180deg, #ffe9d2 0%, #ffc9a8 65%, #ef9a8c 100%);
}

/* Layer 2: sprite, standing on the bottom edge with room above the head.
   Height is capped by width too (sprites are 2:3), so narrow windows keep
   the whole figure in frame. */
.vn__sprite {
  position: absolute;
  bottom: 0;
  left: 50%;
  height: min(90cqh, 135cqw);
  width: auto;
  max-width: none;
  transform: translateX(-50%);
  pointer-events: none;
  user-select: none;
}

/* Layer 3: wide, low box over the lower torso. Plum glass with blush
   borders keeps text readable over any background (#fff4f8 on it > 10:1). */
.vn__box {
  position: absolute;
  left: 4%;
  right: 4%;
  bottom: 3cqh;
  display: flex;
  /* Fixed and low, like a VN text box: same place for every character.
     Longer profiles scroll inside it. */
  height: max(7rem, 28cqh);
  background-color: rgb(42 15 36 / 0.88);
  color: #fff4f8;
  box-shadow:
    inset 0 0 0 1px #f2b3cf,
    inset 0 0 0 3px rgb(42 15 36 / 0.9),
    inset 0 0 0 4px rgb(242 179 207 / 0.45),
    2px 2px 0 #1a0816;
}

/* Nameplate attached to the box's upper-left edge. */
.vn__nameplate {
  position: absolute;
  bottom: 100%;
  left: 1rem;
  padding: 0.25rem 0.875rem 0.1875rem;
  background-color: #f2b3cf; /* blush; plum text 7.6:1 */
  color: #3d1838;
  font-family: var(--win-font-pixel);
  font-size: 1.0625rem;
  font-weight: 700;
  line-height: 1.2;
  box-shadow:
    inset 1px 1px 0 #ffe1ee,
    inset -1px 0 0 #b9708f,
    0 0 0 1px #3d1838;
}

.vn__text {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 1rem 1.25rem;
  scrollbar-color: #f2b3cf transparent;
}

.vn__text:focus-visible {
  outline: 1px dotted #f2b3cf;
  outline-offset: -6px;
}

.vn__label {
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #f2b3cf;
}

.vn__lead {
  margin-top: 0.25rem;
  max-width: 70ch;
  font-size: 1.0625rem;
  font-weight: 700;
  line-height: 1.45;
}

.vn__body {
  margin-top: 0.375rem;
  max-width: 70ch;
  line-height: 1.6;
}

.vn__status {
  padding: 0.25rem 0.5rem;
  background-color: var(--win-face);
  border-top: 1px solid var(--win-light);
  box-shadow: 0 -1px 0 var(--win-shadow);
  font-size: 0.8125rem;
  color: var(--win-muted);
}

@container (max-width: 30rem) {
  .vn__box {
    left: 0.5rem;
    right: 0.5rem;
    bottom: 0.5rem;
    height: max(7rem, 34cqh);
  }

  .vn__text {
    padding: 0.875rem 0.875rem 0.75rem;
  }

  .vn__lead {
    font-size: 1rem;
  }
}
</style>
