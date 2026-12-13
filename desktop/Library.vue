<script setup>
import { onMounted, ref } from 'vue';
import Papa from 'papaparse';
import { readBank, replaceBank } from './local-bank.mjs';
import { tools } from './tools.mjs';

const banks = [
  { key: 'vocabularies', label: '單字與例句', required: ['version', 'volume', 'unit', 'en_us', 'zh_tw'], optional: ['example_en', 'example_zh'] },
  { key: 'grammar_questions', label: '文法題庫', required: ['version', 'volume', 'unit', 'question_text', 'option_1', 'option_2', 'option_3', 'option_4', 'answer'], optional: [] }
];
const counts = ref({});
const pending = ref(null);
const message = ref('');
onMounted(async () => {
  try {
    for (const bank of banks) counts.value[bank.key] = (await readBank(bank.key)).length;
  } catch (error) { message.value = error.message; }
});

async function preview(event, bank) {
  pending.value = null;
  message.value = '';
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    const parsed = Papa.parse(await file.text(), { header: true, skipEmptyLines: 'greedy', transformHeader: key => key.trim() });
    if (parsed.errors.length) throw new Error(parsed.errors[0].message);
    if (!parsed.data.length) throw new Error('CSV 沒有資料');
    const rows = parsed.data.map((row, index) => {
      const missing = bank.required.filter(key => !row[key]?.trim());
      if (missing.length) throw new Error(`第 ${index + 2} 列缺少 ${missing.join('、')}`);
      return { id: index + 1, ...Object.fromEntries([...bank.required, ...bank.optional].map(key => [key, row[key]?.trim() || ''])) };
    });
    pending.value = { bank, rows, filename: file.name };
  } catch (error) { message.value = error.message; }
}

async function save() {
  const batch = pending.value;
  if (!batch) return;
  try {
    await replaceBank(batch.bank.key, batch.rows);
    counts.value[batch.bank.key] = batch.rows.length;
    pending.value = null;
    message.value = '已儲存本機題庫';
  } catch (error) { message.value = error.message; }
}
</script>
<template>
  <main>
    <h1>英語出題工具</h1>
    <nav><RouterLink v-for="(label, name) in tools" :key="name" :to="'/admin/' + name">{{ label }}</RouterLink></nav>
    <h2>本機題庫</h2>
    <section v-for="bank in banks" :key="bank.key">
      <label>{{ bank.label }}（{{ counts[bank.key] ?? '…' }} 筆）
        <input type="file" accept=".csv,text/csv" @change="preview($event, bank)">
      </label>
      <p>CSV 欄位 {{ [...bank.required, ...bank.optional].join(', ') }}</p>
    </section>
    <section v-if="pending">
      <p>{{ pending.filename }} 有 {{ pending.rows.length }} 筆。儲存會取代目前的{{ pending.bank.label }}。</p>
      <button @click="save">取代並儲存</button> <button @click="pending = null">取消</button>
    </section>
    <p role="status">{{ message }}</p>
  </main>
</template>
<style scoped>
main { max-width: 960px; padding: 2rem; margin: auto; }
nav { display: flex; flex-wrap: wrap; gap: .75rem; }
nav a { background: #173b63; color: white; padding: .8rem 1rem; border-radius: .5rem; text-decoration: none; }
section { margin-block: 1rem; background: white; padding: 1rem; border-radius: .5rem; overflow-wrap: anywhere; }
input { display: block; margin-top: .5rem; }
</style>
