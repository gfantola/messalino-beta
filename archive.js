'use strict';
// This database and every preference belong only to the beta.
const ARCHIVE_HASHES = new Set(['986375fe19c28e18155137505233b74d7c84f408286f9a8f9af74f71ba187189','96b192f87b44dcbacb7c901e1474744579fd602339b44230a74980f266be2d44']);
const DB_NAME = 'messalino-beta-v38-texts';
const archiveStatus = document.getElementById('textStatus');
const importInput = document.getElementById('textImport');
const removeButton = document.getElementById('textRemove');
function openTextDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('archive');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('Chiudi le altre finestre della beta e riprova.'));
  });
}
async function textStore(mode, value) {
  const db = await openTextDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('archive', mode);
      const store = tx.objectStore('archive');
      const req = mode === 'readonly' ? store.get('v38') : value === null ? store.delete('v38') : store.put(value, 'v38');
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Salvataggio interrotto'));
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
    const saved = await textStore('readonly');
    if (saved) {
      const archive = await validateArchive(saved);
      document.getElementById('data').textContent = saved;
      window.messalinoHasTexts = true;
      removeButton.hidden = false;
      archiveStatus.textContent = archive.archiveRevision === '38.1' ? 'Testi 38.1 importati: recuperate le letture di nove formulari B, ancora da validare.' : 'Testi v38 importati. È disponibile la revisione 38.1: importa il nuovo file personale per recuperare nove formulari B.';
    } else archiveStatus.textContent = 'Nessun testo importato. Il calendario è già consultabile.';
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
    await textStore('readwrite', raw);
    archiveStatus.textContent = 'Testi salvati. Riapertura della beta…';
    location.reload();
  } catch (error) {
    archiveStatus.textContent = 'Importazione non riuscita: '+error.message+' L’eventuale archivio precedente resta disponibile.';
    importInput.disabled = false;
    importInput.value = '';
  }
};
removeButton.onclick = async () => {
  removeButton.disabled = true;
  try { await textStore('readwrite', null); location.reload(); }
  catch (error) { archiveStatus.textContent = 'Rimozione non riuscita: '+error.message; removeButton.disabled = false; }
};
