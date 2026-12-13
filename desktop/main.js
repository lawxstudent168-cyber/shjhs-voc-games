import { createApp } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';
import App from './App.vue';
import Library from './Library.vue';
import AdminRegularExamSheet from '../components/admin/RegularExamSheet.vue';
import { tools } from './tools.mjs';

import AdminNamedExamDrafts from '../components/admin/NamedExamDrafts.vue';
import AdminHolidayHomeworkSheet from '../components/admin/HolidayHomeworkSheet.vue';
import AdminMakeupExamSheet from '../components/admin/MakeupExamSheet.vue';
import AdminVocabExamSheet from '../components/admin/VocabExamSheet.vue';

const pages = import.meta.glob(['../pages/admin/holiday-homework-generator.vue', '../pages/admin/vocab-exam-generator.vue', '../pages/admin/makeup-exam-generator.vue', '../pages/admin/regular-exam-generator.vue', '../pages/admin/vocabulary-scope-reviewer.vue']);
const routes = Object.keys(tools).map(name => ({
  path: '/admin/' + name,
  component: pages['../pages/admin/' + name + '.vue']
}));
routes.push({ path: '/', alias: '/admin/automation-engineering', component: Library });
createApp(App).component('AdminRegularExamSheet', AdminRegularExamSheet)
  .component('AdminNamedExamDrafts', AdminNamedExamDrafts)
  .component('AdminHolidayHomeworkSheet', AdminHolidayHomeworkSheet)
  .component('AdminMakeupExamSheet', AdminMakeupExamSheet)
  .component('AdminVocabExamSheet', AdminVocabExamSheet)
  .use(createRouter({ history: createWebHashHistory(), routes })).mount('#app');
