import { defineConfig } from 'vite';
import { cpSync } from 'node:fs';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { tools } from './tools.mjs';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  publicDir: false,
  resolve: { alias: { '~': fileURLToPath(new URL('..', import.meta.url)) } },
  server: { host: '127.0.0.1', port: 1420, strictPort: true },
  plugins: [{
    name: 'desktop-exam-pages',
    enforce: 'pre',
    closeBundle() {
      cpSync(new URL('../public/ocr', import.meta.url), new URL('./dist/ocr', import.meta.url), { recursive: true });
    },
    transform(source, id) {
      const name = id.match(/\/pages\/admin\/([^/]+)\.vue$/)?.[1];
      const drafts = id.endsWith('/components/admin/NamedExamDrafts.vue');
      if (!drafts && !Object.hasOwn(tools, name)) return;
      return source
        .replace(/<script setup>/, "<script setup>\nimport { localBank, unavailableTranslation } from '~/desktop/local-bank.mjs';")
        .replace(/definePageMeta\([^\n]+\);/, '')
        .replace('useSupabaseClient()', 'localBank')
        .replace("useCookie('teacher_auth')", "ref('本機')")
        .replace('const accessVerified = ref(false)', 'const accessVerified = ref(true)')
        .replace("const accessCode = ref('')", "const accessCode = ref('local')")
        .replace(/<AdminExamAccessGate[^>]+\/>\s*<main v-else/, '<main')
        .replace(/<NuxtLink/g, '<RouterLink').replace(/<\/NuxtLink>/g, '</RouterLink>')
        .replace("langPath: '/ocr', corePath: '/ocr/core', workerPath: '/ocr/worker.min.js'",
          "langPath: new URL('./ocr', location.href).href, corePath: new URL('./ocr/core', location.href).href, workerPath: new URL('./ocr/worker.min.js', location.href).href")
        .replace('  resetBlueprint();\n  const [vocabResult', "  resetBlueprint();\n  refreshDrafts();\n  refreshScorePresets(true);\n  const [vocabResult")
        .replaceAll('$fetch(', 'unavailableTranslation(');
    }
  }, vue()]
});
