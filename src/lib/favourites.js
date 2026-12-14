// AI-assisted - see AI-USAGE.md #2

export const FAVOURITES_KEY = 'cosmic-explorer:favourites';

export function userFavouritesKey(uid) {
   return `${FAVOURITES_KEY}:${uid}`;
}

export function toggleId(ids, id) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

//combining cloud and guest favourites ensuring no duplicates
export function mergeFavourites(primaryIds, secondaryIds) {
  return [...new Set([...primaryIds, ...secondaryIds])].filter((id) => typeof id === 'string');
}

export function loadFavourites(storage, key = FAVOURITES_KEY) {
  try {
    const raw = storage?.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveFavourites(storage, ids, key = FAVOURITES_KEY) {
  try {
    storage?.setItem(key, JSON.stringify(ids));
  } catch {
    // Storage is full or blocked: favourites keep working in memory.
  }
}

export function clearFavourites(storage, key = FAVOURITES_KEY) {
  try {
    storage?.removeItem(key);
  } catch {
    //ignores any storage errors ig any
  }
}