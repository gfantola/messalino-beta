# Il Messalino 38.3 Beta

Ambiente separato per il collaudo: https://gfantola.github.io/messalino-beta/

Derivato da Messalino_v38_Collaudo.zip. Il sito stabile non viene modificato.

## Testi personali

Questo repository contiene codice, calendario 2026–2030 e indici, senza l'archivio integrale dei testi CEI. Importare dal pannello «Testi sul dispositivo» il file personale aggiornato `Messalino_v38_1_testi_locali.json`. Sono ancora accettati `Messalino_v38_testi_locali.json` e `index.html` dello ZIP originale, che mantengono le nove lacune dell'anno B. Non caricare gli archivi personali nel repository pubblico.

Il file viene verificato tramite SHA-256 e salvato in IndexedDB, senza inviarlo in rete. La disponibilità di un file non equivale a una licenza di redistribuzione. La verifica dei diritti dell'archivio integrale resta aperta; consultate le note legali di BibbiaEDU: https://www.bibbiaedu.it/site/twig/templates/v3/html/notelegali/

La versione 38.2 verifica il salvataggio rileggendo il file e conserva una seconda copia locale in una cache personale separata dagli aggiornamenti dell'app. Alla riapertura prova entrambe le copie e recupera quella valida; gli archivi precedenti vengono migrati automaticamente. Se supportato, all'importazione richiede la conservazione persistente al browser, che decide se concederla. Nessun testo viene inviato al server. La perdita completa dei dati dell'app richiede comunque una nuova importazione: la copia di recupero non sostituisce il file personale da conservare.

La versione 38.3 separa l'avvio delle letture dalla riparazione delle copie locali, che prosegue senza bloccare la visualizzazione. Quando trova i testi, chiude i controlli di importazione e propone «Vai alle letture». La scritta del selettore file non indica la presenza o assenza dell'archivio salvato.

In «Gestisci o aggiorna i testi → Verifica della memoria», «Controlla archivio» mostra modalità di apertura, presenza di una precedente importazione, esito delle due letture locali ed eventuali errori della visualizzazione. Il rapporto non contiene i testi personali e non viene trasmesso. Sul dispositivo dell'utente il messaggio di archivio ripristinato coesiste con la segnalazione di letture non visibili: il problema non è ancora dichiarato risolto.

## Collaudo iPhone

1. Aprire la beta in Safari. Il collaudo online su iPhone ha avuto esito positivo secondo la segnalazione dell'utente; l'offline non funziona nel suo collaudo ed è rinviato.
2. Condividi → Aggiungi alla schermata Home. L'icona si chiama «Messalino Beta».
3. Aprire dall'icona e importare i testi dal dispositivo. Se Safari e l'app Home hanno archivi separati, importare nel contesto effettivamente utilizzato.
4. Provare data odierna, precedente/successiva, cinque parti della Messa, formulari, prefazi, preghiere eucaristiche, caratteri e modalità notturna.
5. Attivare modalità aereo, chiudere e riaprire dall'icona, cambiare data e verificare letture e preferenze.
6. Riattivare la rete e annotare modello, versione iOS ed eventuali anomalie.

I PDF collegati manualmente durano per la sessione e vanno riselezionati alla riapertura. I dati locali possono essere rimossi dal browser o dall'utente: conservare il file di importazione. «Rimuovi testi» cancella l'archivio della sola beta, nel contesto attuale.

## Limiti e aggiornamenti

La revisione personale 38.1 recupera le letture dei nove formulari dell'anno B che erano vuoti: Palme, Giovedì e Venerdì Santo, Pasqua, Pentecoste, Presentazione e tre schemi del 2 novembre. Conserva le varianti, le sequenze e i riferimenti alle pagine. Le orazioni di quei formulari restano non associate: il recupero delle letture non completa l'intera celebrazione.

Testi estratti non ancora validati integralmente. La beta non certifica la completezza liturgica e non sostituisce i libri originali. Offline iPhone: problema aperto, non bloccante per il collaudo online.

Cache, database e preferenze sono specifici della beta. Il service worker controlla soltanto `/messalino-beta/` e rimuove esclusivamente cache con prefisso `messalino-beta-v38-`. Non cancella cache o preferenze del sito stabile.

Per aggiornare codice o risorse incrementare il nome della cache in `sw.js` e `pwa.js` insieme. Per un nuovo archivio personale aggiornare hash, versione e istruzioni in `archive.js` dopo verifica. Pubblicare soltanto i file di questa cartella. `.nojekyll` abilita la pubblicazione statica senza trasformazioni.
