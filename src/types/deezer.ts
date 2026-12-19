// Solo i campi che l'app usa davvero. La risposta del proxy ne contiene molti
// altri (isrc, md5_image, explicit_lyrics...): tipizzarli tutti non serve e
// renderebbe piu' rumoroso ogni punto in cui si legge un brano.

export interface Artist {
	id: number;
	link: string;
	name: string;
	picture: string;
	picture_small: string;
	picture_medium: string;
	picture_big: string;
	picture_xl: string;
	tracklist: string;
	type: string;
}

export interface Album {
	id: number;
	title: string;
	cover_medium: string;
	tracklist: string;
}

export interface Track {
	id: number;
	title: string;
	duration: number;
	preview: string;
	rank: number;
	link: string;
	artist: Artist;
	album: Album;
}

// Il proxy di Strive restituisce solo `data`: niente `total` ne' `next`,
// che l'API di Deezer diretta invece manda.
export interface SearchResponse {
	data: Track[];
}

// Risposta di album/<id>. I brani dentro `tracks` arrivano con artista e album
// incompleti (senza copertina ne' foto): deezerApi li completa con i dati
// dell'album, cosi' qui sono gia' dei Track veri e passano a playQueue.
export interface AlbumDettaglio extends Album {
	artist: Artist;
	release_date: string;
	nb_tracks: number;
	duration: number;
	tracks: { data: Track[] };
}

// Un elemento di artist/<id>/albums: solo i campi che la risposta ha davvero.
// record_type distingue album, singoli ed EP.
export interface AlbumArtista {
	id: number;
	title: string;
	link: string;
	cover_medium: string;
	cover_big: string;
	cover_xl: string;
	genre_id: number;
	fans: number;
	release_date: string;
	record_type: string;
	tracklist: string;
	explicit_lyrics: boolean;
}

// Dati gia' disponibili dalla discografia o dal dettaglio dell'album.
export interface AlbumPreferito extends Album {
	artist: Artist;
	release_date?: string;
	record_type?: string;
	nb_tracks?: number;
	duration?: number;
}
