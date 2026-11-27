'use strict';
// This database and every preference belong only to the beta.
const ARCHIVE_HASHES = new Set(['986375fe19c28e18155137505233b74d7c84f408286f9a8f9af74f71ba187189','96b192f87b44dcbacb7c901e1474744579fd602339b44230a74980f266be2d44']);
const DB_NAME = 'messalino-beta-v38-texts';
// Personal data is kept separately from the disposable application caches.
const TEXT_BACKUP_CACHE = 'messalino-beta-personal-texts-v1';
const TEXT_BACKUP_KEY = new URL('./__personal_archive_v38', location.href).href;
const archiveStatus = document.getElementById('textStatus');
const importInput = document.getElementById('textImport');
const removeButton = document.getElementById('textRemove');
const MEMORY_MARKER = 'messalino-beta-memory-check';
let previousMemoryMarker = false;
try {
  previousMemoryMarker = localStorage.getItem(MEMORY_MARKER) === 'imported';
} catch { /* Report only; localStorage is not used for the texts. */ }
function showMemoryReport(lines) {
  const box = document.getElementById('memoryReport');
  if (!box) return;
  const home = navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
  box.textContent = ['Beta 38.3', 'Apertura: '+(home?'app Home':'browser'), 'Importazione precedente registrata: '+(previousMemoryMarker?'sì':'no'), ...lines].join('\n');
}
async function inspectLocalCopies(reads) {
  const labels = ['Archivio principale','Copia di recupero'];
  return Promise.all(reads.map(async(result,i)=>{
    if (result.status === 'rejected') return labels[i]+': errore '+(result.reason?.name||'lettura')+' — '+(result.reason?.message||'non disponibile');
    if (!result.value) return labels[i]+': vuoto';
    try { await validateArchive(result.value); return labels[i]+': presente e valido'; }
    catch (error) { return labels[i]+': presente ma non riconosciuto — '+error.message; }
  }));
}
async function refreshMemoryReport() {
  showMemoryReport(['Controllo in corso…']);
  const reads = await Promise.allSettled([storageDeadline(textStore('readonly')),storageDeadline(textBackup('readonly'))]);
  showMemoryReport(await inspectLocalCopies(reads));
}
const memoryCheck = document.getElementById('memoryCheck');
let renderingFailure = '';
function recordRenderingFailure(error) {
  renderingFailure = error?.message || String(error || 'Errore di visualizzazione');
  const box = document.getElementById('readingCheck');
  if (box) box.textContent = 'Visualizzazione non riuscita: '+renderingFailure;
}
window.addEventListener('error',event=>recordRenderingFailure(event.error || event.message));
window.addEventListener('unhandledrejection',event=>recordRenderingFailure(event.reason));
window.messalinoReadingFailure = recordRenderingFailure;
window.messalinoCheckReadings = () => {
  const count = document.querySelectorAll('#day .readingText').length;
  const box = document.getElementById('readingCheck');
  if (box) box.textContent = renderingFailure ? 'Visualizzazione non riuscita: '+renderingFailure : count ? 'Blocchi di testo visualizzati: '+count : 'Nessun blocco di testo visualizzato per la scelta attuale.';
};
const goReadings = document.getElementById('goReadings');
if (goReadings) goReadings.onclick = () => (document.getElementById('rite-2') || document.getElementById('day')).scrollIntoView({behavior:'smooth',block:'start'});
if (memoryCheck) memoryCheck.onclick = async () => {
  memoryCheck.disabled = true;
  try { await refreshMemoryReport(); window.messalinoCheckReadings(); } finally { memoryCheck.disabled = false; }
};
function storageDeadline(promise) {
  return new Promise((resolve,reject) => {
    const timer = setTimeout(() => reject(new Error('Memoria locale non disponibile in tempo utile.')),6000);
    promise.then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});
  });
}
function openTextDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    let expired = false;
    const timer = setTimeout(() => { expired = true; reject(new Error('La memoria locale non risponde.')); }, 5000);
    req.onupgradeneeded = () => req.result.createObjectStore('archive');
    req.onsuccess = () => { clearTimeout(timer); if (expired) req.result.close(); else resolve(req.result); };
    req.onerror = () => { clearTimeout(timer); reject(req.error); };
    req.onblocked = () => { clearTimeout(timer); reject(new Error('Chiudi le altre finestre della beta e riprova.')); };
  });
}
async function textBackup(mode, value) {
  const cache = await caches.open(TEXT_BACKUP_CACHE);
  if (mode === 'readonly') {
    const response = await cache.match(TEXT_BACKUP_KEY);
    return response ? response.text() : undefined;
  }
  if (value === null) return cache.delete(TEXT_BACKUP_KEY);
  await cache.put(TEXT_BACKUP_KEY, new Response(value, {headers:{'Content-Type':'application/json; charset=utf-8'}}));
}
async function savePersonalTexts(raw) {
  const results = await Promise.allSettled([
    storageDeadline((async () => { await textStore('readwrite',raw); if (await textStore('readonly') !== raw) throw new Error('Verifica salvataggio fallita.'); })()),
    storageDeadline((async () => { await textBackup('readwrite',raw); if (await textBackup('readonly') !== raw) throw new Error('Verifica copia locale fallita.'); })())
  ]);
  if (!results.some(result => result.status === 'fulfilled')) throw new Error('Questo browser non riesce a conservare i testi. Apri il sito in Safari normale o dall’icona Home e importa lì.');
}
async function textStore(mode, value) {
  const db = await openTextDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('archive', mode);
      const timer = setTimeout(() => { try { tx.abort(); } catch {} reject(new Error('Operazione sulla memoria locale interrotta.')); }, 5000);
      const store = tx.objectStore('archive');
      const req = mode === 'readonly' ? store.get('v38') : value === null ? store.delete('v38') : store.put(value, 'v38');
      tx.oncomplete = () => { clearTimeout(timer); resolve(req.result); };
      tx.onerror = () => { clearTimeout(timer); reject(tx.error); };
      tx.onabort = () => { clearTimeout(timer); reject(tx.error || new Error('Salvataggio interrotto')); };
    });
  } finally { db.close(); }
}
async function validateArchive(raw) {
  if (typeof raw !== 'string' || raw.length > 15000000) throw new Error('File non valido o troppo grande.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  if (!ARCHIVE_HASHES.has(hash)) throw new Error('Questo file non corrisponde a un archivio supportato (v38 o v38.1). Seleziona il JSON fornito o index.html estratto dal pacchetto v38.');
  return JSON.parse(raw);
}
window.messalinoHasTexts = false;
window.messalinoArchiveReady = (async () => {
  try {
    const reads = await Promise.allSettled([storageDeadline(textStore('readonly')),storageDeadline(textBackup('readonly'))]);
    showMemoryReport(await inspectLocalCopies(reads));
    const candidates = [];
    for (const result of reads) if (result.status === 'fulfilled' && result.value) {
      try { candidates.push({raw:result.value,archive:await validateArchive(result.value)}); } catch { /* Try the other independent local copy. */ }
    }
    candidates.sort((a,b) => Number(b.archive.archiveRevision === '38.1') - Number(a.archive.archiveRevision === '38.1'));
    if (candidates.length) {
      const {raw:saved,archive} = candidates[0];
      document.getElementById('data').textContent = saved;
      window.messalinoHasTexts = true;
      removeButton.hidden = false;
      archiveStatus.textContent = 'Archivio personale '+(archive.archiveRevision || '38')+' ritrovato. Non serve selezionare nuovamente il file.';
      const manage = document.getElementById('textManage');
      if (manage) manage.open = false;
      const manageLabel = document.getElementById('textManageLabel');
      if (manageLabel) manageLabel.textContent = 'Gestisci o aggiorna i testi';
      if (goReadings) goReadings.hidden = false;
      // Migrate legacy imports and repair either local copy without delaying the app.
      // Never block rendering on a repair write. Import/removal wait for it separately.
      window.messalinoStorageRepair = savePersonalTexts(saved).catch(() => {});
    } else archiveStatus.textContent = reads.every(r=>r.status === 'rejected') ? 'Questo browser non rende disponibile la memoria locale. Apri la beta in Safari normale e importa lì.' : 'Nessun testo salvato in questo browser. Importa una volta e riapri sempre nello stesso browser o dalla stessa icona Home.';
  } catch (error) {
    archiveStatus.textContent = 'Archivio locale non disponibile: '+error.message+' Puoi consultare il calendario e riprovare l’importazione.';
  }
})();
importInput.onchange = async () => {
  const file = importInput.files[0];
  if (!file) return;
  importInput.disabled = true;
  try {
    await window.messalinoArchiveReady;
    await window.messalinoStorageRepair;
    if (file.size > 15000000) throw new Error('Il file supera il limite di 15 MB.');
    archiveStatus.textContent = 'Verifica e salvataggio sul dispositivo…';
    let raw = await file.text();
    if (raw.trimStart().startsWith('<')) {
      // Parse a detached inert fragment; never execute the imported HTML.
      const match = raw.match(/<script\s+id=["']data["']\s+type=["']application\/json["']\s*>([\s\S]*?)<\/script>/i);
      if (!match) throw new Error('Archivio dati non trovato nell’HTML.');
      raw = match[1];
    }
    await validateArchive(raw);
    await savePersonalTexts(raw);
    try { localStorage.setItem(MEMORY_MARKER,'imported'); previousMemoryMarker = true; } catch { /* The report exposes that this marker could not survive. */ }
    // WebKit decides whether to grant persistent storage; a refusal is not a failed import.
    try { if (navigator.storage?.persist) await storageDeadline(navigator.storage.persist()); } catch { /* Optional browser support. */ }
    archiveStatus.textContent = 'Salvataggio verificato sul dispositivo. Riapertura della beta…';
    location.reload();
  } catch (error) {
    archiveStatus.textContent = 'Importazione non riuscita: '+error.message+' L’eventuale archivio precedente resta disponibile.';
    importInput.disabled = false;
    importInput.value = '';
  }
};
removeButton.onclick = async () => {
  removeButton.disabled = true;
  try { await window.messalinoArchiveReady; await window.messalinoStorageRepair; await Promise.all([textStore('readwrite', null),textBackup('readwrite', null)]); try { localStorage.removeItem(MEMORY_MARKER); } catch {} location.reload(); }
  catch (error) { archiveStatus.textContent = 'Rimozione non riuscita: '+error.message; removeButton.disabled = false; }
};
