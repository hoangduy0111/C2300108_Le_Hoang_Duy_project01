import "./assets/main.css";

import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";

// Import Bootstrap CSS và JS
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// Fallback: Đảm bảo Bootstrap được load trên window
import * as bootstrapLib from "bootstrap";
window.bootstrap = window.bootstrap || bootstrapLib;

const app = createApp(App);

app.use(router);

app.mount("#app");
