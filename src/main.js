import "./assets/main.css";
// Applies the saved Display Properties theme before the app mounts (no wallpaper flash).
import "./composables/useTheme";

import { createApp } from "vue";
import { createPinia } from "pinia";
import { MotionPlugin } from "@vueuse/motion";
import { Icon } from "@iconify/vue";

import App from "./App.vue";
import router from "./router";

import Separator from "./components/Separator.vue";

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(MotionPlugin);

app.component("Separator", Separator);
app.component("Icon", Icon);

app.mount("#app");