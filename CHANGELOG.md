# Revisioni della beta

## 38.3: diagnosi della visualizzazione su iPhone

- Una schermata dell'utente conferma che la 38.2 riconosce l'archivio, ma l'utente riferisce assenza delle letture. La causa sul dispositivo resta aperta.
- Il ripristino in memoria avvia subito le letture: le scritture per riparare le copie locali proseguono separatamente. Importazione e rimozione attendono la fine di tali scritture per evitare conflitti.
- Controlli di importazione richiusi quando l'archivio è presente e pulsante «Vai alle letture».
- Rapporto locale delle due memorie, della modalità di apertura e del numero di blocchi visualizzati; raccolta degli eventuali errori JavaScript di avvio, senza trasmissioni al server.
- Distinta la disponibilità dell'archivio dalla riuscita della visualizzazione. Serve riscontro sul dispositivo iPhone interessato.

## 38.2: croce e conservazione dei testi

- Croce disegnata in SVG, indipendente dai caratteri emoji del dispositivo.
- Salvataggio dell'archivio verificato tramite rilettura prima della riapertura.
- Copia locale di recupero separata dalle cache dell'app, ripristino automatico e migrazione degli archivi già importati.
- Avvio del calendario anche se un archivio locale non risponde; richiesta facoltativa di conservazione persistente al browser.
- L'utente segnala che la perdita dell'archivio avviene aprendo dall'icona Home. Causa specifica iPhone non riprodotta; da ricollaudare sul dispositivo dopo l'aggiornamento.
- Verifiche automatiche: ripristino dopo perdita della copia IndexedDB, salvataggio con IndexedDB indisponibile, conservazione della copia personale durante gli aggiornamenti, cancellazione di entrambe le copie e compatibilità del calendario.

# Revisione 38.1

## Contenuti personali

- Recuperate dal PDF originale dell'anno B, verificato tramite SHA-256, le letture di nove schede prima prive di sezioni.
- Ricollocate 33 iniziali decorative presenti nel PDF, senza ricostruire parole mancanti per congettura.
- Conservate le due alternative per il Vangelo della processione delle Palme e le forme lunga e breve della Passione.
- Separate le alternative della seconda lettura e del Vangelo di Pasqua; conservate le sequenze di Pasqua e Pentecoste.
- Presentazione del Signore: nei giorni feriali si sceglie una sola lettura prima del Salmo; forme lunga e breve del Vangelo selezionabili.
- Vecchi archivi v38 ancora accettati. La revisione dei testi va importata dal dispositivo; non è distribuita dal sito.

## Fonti del recupero

Lezionario_Domenicale_e_Festivo_Anno_B.pdf, 558 pagine.
SHA-256: f3b5b274915b4438bd9fdff4be56b747fc63c5a502d7120220dba4cbc47d8664.

Pagine PDF: 132–150, 161–165, 166–179, 215–226, 283–290, 479–484, 527–530, 531–535, 536–540.

Controlli: struttura dei nove gruppi di letture, varianti, assenza di caratteri di sostituzione, avvio sulle 1.826 date con entrambi gli archivi e confronto visivo di pagine campione. Non costituiscono una revisione editoriale completa. Le orazioni dei nove formulari restano da associare e verificare.

## Collaudo

Online iPhone: l'utente riferisce esito positivo. Offline iPhone: l'utente riferisce mancato funzionamento e chiede di proseguire senza bloccare lo sviluppo. Nessuna dichiarazione di offline risolto.

Sito stabile escluso dalle modifiche. Archivio integrale dei testi escluso da GitHub e GitHub Pages.
