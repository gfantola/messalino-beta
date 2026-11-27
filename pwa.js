(() => {
  const status = document.getElementById('offlineStatus'), install = document.getElementById('installApp'), retry = document.getElementById('retryOffline');
  let installPrompt;
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; install.hidden = false; });
  install.onclick = async () => {
    if (!installPrompt) return;
    const prompt = installPrompt; installPrompt = null; install.hidden = true;
    try { await prompt.prompt(); await prompt.userChoice; } catch { status.textContent = 'Usa il menu del browser per installare.'; }
  };
  window.addEventListener('appinstalled', () => { install.hidden = true; });
  async function prepare() {
    retry.hidden = true;
    if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') {
      status.textContent = 'Apri la beta tramite HTTPS per installarla e preparare il funzionamento offline.'; return;
    }
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', {scope:'./'});
      await navigator.serviceWorker.ready;
      const cache = await caches.open('messalino-beta-v38-local-1');
      const assets = ['./index.html','./archive.js','./app.js','./pwa.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png'];
      const hits = await Promise.all(assets.map(asset => cache.match(new URL(asset,location.href))));
      status.textContent = hits.every(Boolean) ? 'Applicazione e calendario disponibili offline. Per i testi verifica il pannello Testi sul dispositivo.' : 'Preparazione offline incompleta. Riprova con Internet attivo.';
      retry.hidden = hits.every(Boolean);
      const notifyUpdate = () => {
        status.textContent += ' Aggiornamento pronto: chiudi tutte le finestre della beta e riaprila.';
      };
      if (registration.waiting) notifyUpdate();
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (worker) worker.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) notifyUpdate(); });
      });
    } catch { status.textContent = 'Impossibile preparare la beta offline. Verifica la connessione e riprova.'; retry.hidden = false; }
  }
  retry.onclick = prepare;
  prepare();
})();
