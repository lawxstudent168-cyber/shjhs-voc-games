const open = new Promise((resolve, reject) => {
  const request = indexedDB.open('exam-desktop', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('tables');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function operation(key, write) {
  const db = await open;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('tables', write ? 'readwrite' : 'readonly');
    const table = tx.objectStore('tables');
    const request = write ? table.put(JSON.parse(JSON.stringify(write)), key) : table.get(key);
    tx.oncomplete = () => resolve(request.result ?? []);
    tx.onabort = () => reject(tx.error);
  });
}

export const readBank = key => operation(key);
export const replaceBank = (key, rows) => operation(key, rows);
export const localBank = {
  from(name) {
    const query = {
      select: () => query,
      order: () => query,
      range: async (start, end) => {
        try {
          return { data: (await readBank(name)).slice(start, end + 1), error: null };
        } catch (error) {
          return { data: null, error };
        }
      },
      limit: count => query.range(0, count - 1)
    };
    return query;
  },
  async rpc(method, input) {
    const preset = method.endsWith('score_preset') || method.endsWith('score_presets');
    const key = (preset ? 'score-presets:' : 'drafts:') + (input.p_owner || 'local');
    try {
      let rows = await readBank(key);
      let data;
      if (method.startsWith('list_')) {
        data = rows.filter(row => !preset || String(row.grade) === String(input.p_grade));
      } else if (method.startsWith('get_')) {
        data = rows.find(row => row.id === input.p_id);
      } else if (method.startsWith('delete_')) {
        data = rows.some(row => row.id === input.p_id);
        await replaceBank(key, rows.filter(row => row.id !== input.p_id));
      } else if (method.startsWith('save_')) {
        rows = rows.filter(row => row.id !== input.p_id);
        if (preset && input.p_default) {
          rows = rows.map(row => row.grade === input.p_grade ? { ...row, is_default: false } : row);
        }
        rows.unshift({ id: input.p_id, name: input.p_name, payload: input.p_payload,
          grade: input.p_grade, spec: input.p_spec, is_default: input.p_default,
          updated_at: new Date().toISOString() });
        await replaceBank(key, rows);
        data = true;
      } else {
        throw new Error('此操作無法在本機執行');
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
};

export async function unavailableTranslation() {
  throw new Error('離線版請使用本機字庫查詢釋義');
}
