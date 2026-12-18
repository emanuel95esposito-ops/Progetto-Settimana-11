# Spotify in Redux

Progetto settimanale della Settimana 11 del percorso Front-End EPICODE.

Riproduzione dell'interfaccia di Spotify in React e TypeScript, con lo stato
gestito da Redux Toolkit e i brani presi dal proxy Deezer di Strive School.

![La home: sidebar, righe di brani per genere e player in riproduzione](docs/anteprima.png)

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
- Tre test con Vitest: la formattazione delle durate, il reducer dei
  preferiti e il rendering di una card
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
- Pannello laterale con la coda di riproduzione
- Pagina del testo del brano: i versi arrivano da lrclib.net e si scorrono in
  un riquadro che li aggancia al centro, dove la riga si accende; quando il
  player cambia brano la pagina lo segue, se stava mostrando quello in ascolto;
  ci si arriva dal titolo di una card o dal brano in riproduzione nel player

## Indirizzi

| Indirizzo | Cosa mostra |
|---|---|
| `/` | home: ascoltati di recente e tre righe di brani per genere |
| `/search?q=testo` | risultati della ricerca, con l'ordinamento |
| `/preferiti` | i brani salvati, con conteggio e durata totale |
| `/artista/:nome` | i brani dell'artista |
| `/album/:id` | le tracce dell'album |
| `/brano/:id` | il testo del brano, con il verso corrente evidenziato |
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

Il testo non scorre pero' da solo: l'anteprima di Deezer e' un estratto di
trenta secondi che parte da un punto che l'API non dichiara e che non e' lo
stesso per tutti i brani, quindi senza quel punto non si sa a che altezza della
canzone corrisponda il secondo che si sta ascoltando. A scegliere la riga
accesa e' percio' lo scorrimento: si accende quella piu' vicina al centro del
riquadro, e un clic su una riga la porta al centro. Il codice per seguire
l'audio c'e' gia' e prende il posto dello scorrimento per i brani di cui quel
punto sia noto, elencati in `src/dati/offsetAnteprime.ts`.

La pagina dell'artista cerca per nome e filtra i risultati, perche' la rotta
della traccia porta il nome e non l'identificativo.

## Stack

React 19 con Vite, TypeScript, Redux Toolkit con RTK Query, React Router,
React Bootstrap con Bootstrap 5.3, react-icons, oxlint.

Il layout e le soglie responsive si appoggiano alle utility di Bootstrap; il
CSS del progetto tiene solo i colori e le misure specifiche, con il nesting
nativo e una sola media query, quella dei 936 px.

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

## Versioni

| Tag | Contenuto |
|---|---|
| `v1.0.0` | Sei rotte, ricerca Deezer, preferiti persistenti, player responsive con le anteprime di trenta secondi |
