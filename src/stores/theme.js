import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";

const STORAGE_KEY = "theme";
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

// Light or dark. A saved choice wins; otherwise follow the device setting.
export const useThemeStore = defineStore("theme", () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  const theme = ref(
    saved === "light" || saved === "dark"
      ? saved
      : darkQuery.matches
        ? "dark"
        : "light",
  );
  const isDark = computed(() => theme.value === "dark");

  function toggle() {
    theme.value = isDark.value ? "light" : "dark";
    localStorage.setItem(STORAGE_KEY, theme.value);
  }

  // Until the user picks, keep following the device setting.
  darkQuery.addEventListener("change", (event) => {
    if (!localStorage.getItem(STORAGE_KEY))
      theme.value = event.matches ? "dark" : "light";
  });

  watch(
    theme,
    (value) => document.documentElement.setAttribute("data-theme", value),
    { immediate: true },
  );

  return { theme, isDark, toggle };
});
