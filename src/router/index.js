import { createRouter, createWebHistory } from "vue-router";
// Jiku OS renders apps as windows (src/components/AppDesktop.vue), not as
// routed pages. Routes only keep addresses: meta.app names the app to open.
const Desktop = { render: () => null };


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }

    if (to.hash) {
      return {
        el: to.hash,
        // The nav moved to a bottom taskbar, so anchors no longer need a 100px top offset.
        top: 16,
        behavior: "smooth"
      };
    }

    return {
      top: 0,
      behavior: "smooth"
    };
  },

  routes: [
    {
      path: "/",
      component: () => import("../layouts/DefaultLayout.vue"),
      children: [
        {
          path: "",
          component: Desktop
        },
        {
          path: "hobbies",
          component: Desktop,
          meta: { app: "hobbies" }
        },
        {
          path: "chatroom",
          name: "chatroom",
          component: Desktop,
          meta: { app: "chatroom" }
        }
      ]
    }
  ]
});

export default router;