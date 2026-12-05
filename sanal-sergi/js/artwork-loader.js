/**
 * Biresku Sanal Sergi — Independent Exhibition Data Loader
 * /sanal-sergi/data/exhibition-100.json dosyasından bağımsız 100 eserlik seçkiyi yükler.
 * Kullanıcı yalnızca exhibition-100.json dosyasını güncelleyerek farklı sanatçı ve eserleri sergileyebilir.
 */

export const WING_DIRECTIONS = {
  north: { x: 0, z: -1 },
  east: { x: 1, z: 0 },
  west: { x: -1, z: 0 },
  south: { x: 0, z: 1 },
};

export async function loadCuratedExhibitionData(jsonUrl = '/sanal-sergi/data/exhibition-100.json') {
  const res = await fetch(jsonUrl, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Sergi verisi yüklenemedi (${res.status}): ${jsonUrl}`);
  }
  const payload = await res.json();
  const rawWings = Array.isArray(payload.wings) ? payload.wings : [];
  const rawArtworks = Array.isArray(payload.artworks) ? payload.artworks : [];

  const wingMetaMap = new Map();
  for (const w of rawWings) {
    wingMetaMap.set(w.id, w);
  }

  const wingOrder = ['north', 'east', 'west', 'south'];
  const wingsMap = new Map();
  for (const wid of wingOrder) {
    const meta = wingMetaMap.get(wid) || { id: wid, name: wid.toUpperCase(), subtitle: '' };
    wingsMap.set(wid, {
      id: wid,
      name: meta.name,
      subtitle: meta.subtitle || '',
      direction: WING_DIRECTIONS[wid],
      artworks: [],
    });
  }

  const allArtworks = [];
  const artistsMap = new Map();

  rawArtworks.forEach((raw, idx) => {
    const wingId = wingsMap.has(raw.wing) ? raw.wing : wingOrder[idx % 4];
    const wingObj = wingsMap.get(wingId);

    const artistId = raw.artistId || slugify(raw.artist || `artist-${idx + 1}`);
    const artistName = raw.artist || 'Sanatçı';
    const title = raw.title && String(raw.title).trim() ? String(raw.title).trim() : null;

    if (!artistsMap.has(artistId)) {
      artistsMap.set(artistId, {
        id: artistId,
        name: artistName,
        wingId,
        wingName: wingObj.name,
        coverImage: raw.artistAvatar || raw.thumbUrl || raw.fullUrl || '',
        artworkCount: 0,
        firstArtworkIndex: idx,
      });
    }
    const artistSummary = artistsMap.get(artistId);
    artistSummary.artworkCount += 1;

    const item = {
      index: idx,
      id: raw.id || `work-${idx + 1}`,
      artistId,
      artistName,
      artistDiscipline: raw.medium || '',
      artistPeriod: raw.period || (raw.year ? String(raw.year) : ''),
      artistQuote: raw.quote || '',
      artistShortBio: raw.description || '',
      artistCover: raw.artistAvatar || '',
      profileUrl: raw.profileUrl || null,
      wingId,
      wingName: wingObj.name,
      title,
      year: raw.year || null,
      medium: raw.medium || null,
      dimensions: raw.dimensions || null,
      thumbUrl: raw.thumbUrl || raw.fullUrl,
      fullUrl: raw.fullUrl || raw.thumbUrl,
      orderInArtist: artistSummary.artworkCount,
      totalForArtist: 0, // filled below
    };

    wingObj.artworks.push(item);
    allArtworks.push(item);
  });

  // Fill totalForArtist
  for (const item of allArtworks) {
    const summary = artistsMap.get(item.artistId);
    item.totalForArtist = summary ? summary.artworkCount : 1;
  }

  return {
    exhibitionTitle: payload.exhibitionTitle || 'Top 100 Seçki — Sanal Sanat Galerisi',
    wings: wingOrder.map((id) => wingsMap.get(id)),
    artworks: allArtworks,
    artists: Array.from(artistsMap.values()),
    totalCount: allArtworks.length,
  };
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'artist';
}
