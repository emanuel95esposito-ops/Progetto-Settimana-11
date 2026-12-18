// Solo i campi che l'app usa davvero. La risposta del proxy ne contiene molti
// altri (isrc, md5_image, explicit_lyrics...): tipizzarli tutti non serve e
// renderebbe piu' rumoroso ogni punto in cui si legge un brano.

export interface Artist {
	id: number;
	name: string;
	picture_medium: string;
	tracklist: string;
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
