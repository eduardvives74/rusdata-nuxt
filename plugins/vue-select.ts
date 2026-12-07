import { defineNuxtPlugin } from "#app";
import vSelect from 'vue-select'
import 'vue-select/dist/vue-select.css';

export default defineNuxtPlugin((nuxtapp) => {
  nuxtapp.vueApp.component("vue-select", vSelect);
});
