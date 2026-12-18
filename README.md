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
- Pagina 404 per gli indirizzi inesistenti
- Sidebar che sotto i 936 px lascia il posto a una barra in alto

### Extra

- Player audio con le anteprime di trenta secondi: riproduzione, pausa, brano
  precedente e successivo, casuale, ripeti, volume e barra di avanzamento
- Coda di riproduzione e sezione «ascoltati di recente» nella home
- Player che si adatta allo schermo: a 375 px restano copertina, titolo e play,
  e i comandi ricompaiono man mano che c'e' spazio

## Indirizzi

| Indirizzo | Cosa mostra |
|---|---|
| `/` | home: ascoltati di recente e tre righe di brani per genere |
| `/search?q=testo` | risultati della ricerca, con l'ordinamento |
| `/preferiti` | i brani salvati, con conteggio e durata totale |
| `/artista/:nome` | i brani dell'artista |
| `/album/:id` | le tracce dell'album |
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
```

## Versioni

| Tag | Contenuto |
|---|---|
| `v1.0.0` | Sei rotte, ricerca Deezer, preferiti persistenti, player responsive con le anteprime di trenta secondi |
