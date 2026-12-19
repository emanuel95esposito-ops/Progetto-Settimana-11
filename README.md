# Spotify in Redux

Progetto settimanale della Settimana 11 del percorso Front-End EPICODE.

Riproduzione dell'interfaccia di Spotify in React e TypeScript, con lo stato
gestito da Redux Toolkit e i brani presi dal proxy Deezer di Strive School.

**Provala online: https://emanuel95esposito-ops.github.io/Progetto-Settimana-11/**

![La home: sidebar, righe di brani per genere e player in riproduzione](docs/anteprima.png)

## Prima di provarla: l'ascolto richiede l'accesso

Come su Spotify, per far partire un brano bisogna avere un account: al clic
compare la finestra che invita a iscriversi o ad accedere. E' una scelta
voluta, non un player che non funziona. **Per usare l'app, quindi, il primo
passo e' Iscriviti (o Accedi, se l'account c'e' gia').**

![La finestra che chiede di iscriversi o accedere, aperta dal play di We Found Love](docs/accesso-richiesto.jpg)

Registrarsi prende pochi secondi: bastano un indirizzo email e una password
di almeno sei caratteri, senza conferma via posta.

Senza accesso l'app resta navigabile: ricerca, pagine artista e album, testi
e biografie funzionano.

Se il progetto gira senza il file `.env` con le chiavi Firebase, l'accesso non
e' disponibile e l'ascolto resta libero, con i preferiti salvati solo nel
browser.

## Funzionalita'

### Richieste dalla traccia

- Ricerca dei brani con `createAsyncThunk`, con stato di caricamento, errore e
  annullamento della richiesta precedente
- Ordinamento dei risultati per rilevanza, titolo o durata
- Preferiti gestiti nello stato e conservati fra una visita e l'altra
- Pagine dedicate all'artista e all'album
- Il player resta in basso dalla prima schermata, con il primo brano gia'
  caricato e fermo
- Pagina 404 per gli indirizzi inesistenti
- Test con Vitest, oltre i tre richiesti: 66 casi in 18 file, sui reducer
  e i selettori Redux, la chiamata all'API, la formattazione delle durate,
  le card, la finestra di accesso e l'elenco dei brani del karaoke
- Sidebar che sotto i 936 px lascia il posto a una barra in alto

### Extra

- Player audio con le anteprime di trenta secondi: riproduzione, pausa, brano
  precedente e successivo, casuale, ripeti, volume e barra di avanzamento
- Coda di riproduzione e sezione «ascoltati di recente» nella home
- Player che si adatta allo schermo: a 375 px restano copertina, titolo e play,
  e i comandi ricompaiono man mano che c'e' spazio
- Frecce di scorrimento sulle righe di brani, che spariscono quando non c'e'
  piu' niente da scorrere, e barra di scorrimento nascosta
- Riquadri segnaposto al posto delle card durante il caricamento
- Scorciatoie da tastiera: barra spaziatrice per riproduci e pausa, frecce per
  il brano precedente e successivo
- Pannello laterale con la coda di riproduzione, copertine e foto degli artisti
- Pagina del testo del brano: i versi arrivano da lrclib.net e si scorrono in
  un riquadro che li aggancia al centro, dove la riga si accende; quando il
  player cambia brano la pagina lo segue, se stava mostrando quello in ascolto;
  ci si arriva dal titolo di una card o dal brano in riproduzione nel player
- Accesso e registrazione con email e password, appoggiati a Firebase: i
  preferiti seguono l'account e quelli salvati prima dell'accesso si uniscono
  ai suoi al primo ingresso
- Anche gli artisti si possono mettere fra i preferiti, e la pagina li mostra
  come ritratti circolari, in una sezione separata dai brani
- Biografia dell'artista da Wikipedia, con il collegamento alla voce e la
  licenza CC BY-SA
- Pagina dell'artista con i brani piu' ascoltati e la discografia in ordine di
  uscita
- Quattro schede grandi nella home, su due colonne quando c'e' spazio: artista della settimana e tre generi
- Album preferiti con cuore nella discografia e nella pagina album, sezione dedicata nei Preferiti e persistenza
- Discografia e altri brani dell'artista in caroselli orizzontali; card album con artista, anno, tipo e, quando disponibili, brani e durata
- Artista della settimana condiviso fra Home e coda, salvato fino alla settimana successiva
- Cuore dei preferiti nel player e nella pagina brano, sincronizzato con le card
- Navigazione Brani / Artisti / Album con pagine dedicate e caroselli per genere e scheda Riprendi l'ascolto nella sidebar
- Sidebar sinistra comprimibile a icone, artisti circolari e copertina con play; scorrimento senza scrollbar visibile
- Footer con le fonti dei dati e i collegamenti
- Karaoke: il testo segue l'anteprima da solo, con una pagina dedicata ai brani verificati e un badge nella pagina del brano

## Schermate

### La stessa home a cinque larghezze

Da 992 px in su la sidebar sta a sinistra e la coda a destra; sotto i 936 px
la sidebar diventa una barra in alto, e sotto i 768 px le voci di menu e i
bottoni di accesso passano nel menu del bottone a tre linee. Le cinque viste sono alla stessa scala, quindi
le proporzioni fra gli schermi sono quelle vere.

![La home a 1280, 992, 768, 576 e 375 px](docs/responsive.jpg)

### I cataloghi

![Catalogo degli artisti, con caroselli per genere](docs/catalogo-artisti.jpg)

![Catalogo degli album, con artista, anno e tipo](docs/catalogo-album.jpg)

### Il karaoke

La pagina Karaoke raccoglie per genere i brani in cui testo e audio sono
verificati; dalla card si apre la pagina del brano, dove il testo segue
l'anteprima e compare il badge verde.

![Pagina Karaoke con le righe Rock, Pop e Hip Hop](docs/karaoke.jpg)

![Don't Stop Me Now in riproduzione: la riga accesa segue l'audio e sopra il testo c'e' il badge verde](docs/brano-in-riproduzione.jpg)

### I preferiti

Brani, artisti e album in tre sezioni, con conteggio e durata totale dei brani.

![Pagina dei preferiti con brani, artisti e album](docs/preferiti.jpg)

## Indirizzi

| Indirizzo | Cosa mostra |
|---|---|
| `/` | home: ascoltati di recente e tre righe di brani per genere |
| `/artisti` | catalogo artisti con caroselli per genere |
| `/album` | catalogo album per genere, con artisti alternati |
| `/search?q=testo` | risultati della ricerca, con l'ordinamento |
| `/preferiti` | i brani salvati, con conteggio e durata totale |
| `/artista/:nome` | i brani dell'artista |
| `/album/:id` | le tracce dell'album |
| `/brano/:id` | il testo del brano, con il verso corrente evidenziato |
| `/karaoke` | i brani in cui testo e audio sono verificati |
| qualunque altro | pagina non trovata |

## Lo stato

| Fetta | Cosa tiene |
|---|---|
| `search` | risultati, stato della richiesta, messaggio di errore |
| `liked` | i brani preferiti, salvati per intero |
| `player` | brano corrente, riproduzione, volume, progresso, ripeti, casuale |
| `queue` | la coda e la posizione corrente |
| `recent` | gli ultimi dieci brani ascoltati |
| `deezerApi` | cache di RTK Query per artisti e album |

`liked` e `recent` vengono scritti in `localStorage` a ogni cambiamento dello
store e riletti all'avvio come `preloadedState`. Le altre fette no: ripartire
da una coda vecchia darebbe un player che mostra un brano senza averlo caricato.

`precedente` e `successivo` sono thunk e non reducer, perche' per decidere il
brano seguente serve leggere due fette insieme: la coda e le opzioni casuale e
ripeti, che stanno nel player.

## Le chiamate

Tutte al proxy `https://striveschool-api.herokuapp.com/api/deezer`, che non
richiede chiavi.

| Endpoint | Usato da |
|---|---|
| `search?q=` | home, ricerca e pagina dell'artista |
| `album/<id>` | pagina dell'album |
| `track/<id>` | pagina del testo |

Il testo dei brani arriva invece da `https://lrclib.net/api/search`, un
archivio aperto che non richiede chiavi e restituisce i versi con il tempo di
ciascuno.

Il testo segue l'anteprima da solo: l'anteprima di Deezer e' un estratto di
trenta secondi che parte da un punto che l'API non dichiara. Quel punto e' stato
misurato trascrivendo diciotto anteprime con Whisper e cercando le parole
riconosciute nel testo sincronizzato: in 15 casi su 17 misurabili l'anteprima
parte a **48 secondi** dall'inizio del brano. La riga accesa e' quindi l'ultima
il cui tempo e' passato, contando 48 secondi piu' quanto si e' ascoltato.

Non vale sempre: in *Rolling in the Deep* la misura non torna, e sotto i 78
secondi di durata 48 + 30 supererebbe la fine del brano. In questi ultimi il
testo resta fermo e si scorre a mano, con la riga piu' vicina al centro che si
accende. Per gli altri il testo segue l'audio, ma la garanzia c'e' solo per gli
undici brani in cui la misura ha dato almeno tre frasi concordi: sono quelli
della pagina **Karaoke** e del badge verde «verificato» nella pagina del brano.
L'elenco sta in `src/dati/offsetAnteprime.ts`.

La pagina dell'artista cerca per nome e filtra i risultati, perche' la rotta
della traccia porta il nome e non l'identificativo.

## Stack

React 19 con Vite, TypeScript, Redux Toolkit con RTK Query, React Router,
React Bootstrap con Bootstrap 5.3, react-icons, oxlint.

Il layout e le soglie responsive si appoggiano alle utility di Bootstrap; il
CSS del progetto tiene solo i colori e le misure specifiche, con il nesting
nativo e media query solo `min-width`, in fondo al file: i gradini di
Bootstrap (576, 768, 992) piu' i 936 px della traccia, dove la sidebar diventa
barra in alto.

## Avvio

```
npm install
npm run dev
```

Per la build di produzione e i controlli:

```
npm run build
npm run lint
npm test
```

### Pubblicazione

A ogni push su `main` il workflow `.github/workflows/pages.yml` costruisce
l'app e la pubblica su GitHub Pages, sotto `/Progetto-Settimana-11/`. Le chiavi
Firebase arrivano dai segreti della repo (`VITE_FIREBASE_*`); `404.html` e'
una copia di `index.html`, cosi' anche un indirizzo interno aperto da un link,
come `/karaoke`, carica l'app.

## Versioni

| Tag | Contenuto |
|---|---|
| `v1.0.0` | Sei rotte, ricerca Deezer, preferiti persistenti, player responsive con le anteprime di trenta secondi |
| `v1.1.0` | Pagina del testo del brano da lrclib.net |
| `v1.2.0` | Test, brano caricato all'avvio e recupero delle anteprime scadute |
| `v1.3.0` | Biografie degli artisti da Wikipedia |
| `v1.4.0` | Brani popolari, discografia, pannello della coda e footer |
| `v1.5.0` | Accesso con Firebase, preferiti artisti, layout responsive |
| `v1.6.0` | Cataloghi di artisti e album, caroselli, album preferiti, accesso in due passi, scala dei livelli |
| `v1.7.0` | Karaoke con testo sincronizzato all'anteprima, pagina dei brani verificati e badge; pubblicazione su GitHub Pages |
