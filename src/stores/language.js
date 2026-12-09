import { ref, computed } from "vue";

// Storage can be blocked (privacy settings): fall back to English for this visit.
function readLanguage() {
  try {
    return localStorage.getItem("language") || "en";
  } catch {
    return "en";
  }
}

const currentLanguage = ref(readLanguage());

export function useLanguage() {
  function setLanguage(language) {
    currentLanguage.value = language;
    try {
      localStorage.setItem("language", language);
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
  }

  function toggleLanguage() {
    setLanguage(currentLanguage.value === "fr" ? "en" : "fr");
  }

  const isFrench = computed(() => currentLanguage.value === "fr");

  return {
    currentLanguage,
    isFrench,
    setLanguage,
    toggleLanguage
  };
}