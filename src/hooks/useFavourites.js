// AI-assisted - see AI-USAGE.md #2

import { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'; 
import { useAuth } from '../context/AuthContext.jsx'; 
import { db } from '../firebase.js'; 
import {
  clearFavourites,
  loadFavourites,
  mergeFavourites,
  saveFavourites,
  toggleId,
  userFavouritesKey,
} from '../lib/favourites.js'; 

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export default function useFavourites() {
  const { user } = useAuth();
  const [guestIds, setGuestIds] = useState(() => loadFavourites(getStorage()));
  const [account, setAccount] = useState({ uid: null, ids: [], syncError: '' });

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const storage = getStorage();
    const guestSnapshot = loadFavourites(storage);

    async function loadAccountFavourites() {
      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        const cloudIds = snap.exists() && Array.isArray(snap.data()?.favourites)
          ? snap.data().favourites.filter((id) => typeof id === 'string')
          : [];

        const merged = mergeFavourites(cloudIds, guestSnapshot);

        // Save to Firestore if this is a brand-new user doc or guest items were merged in
        if (!snap.exists() || merged.length !== cloudIds.length) {
          await setDoc(
            userRef,
            { favourites: merged, email: user.email ?? null, updatedAt: serverTimestamp() },
            { merge: true },
          );
        }

        if (cancelled) return;
        clearFavourites(storage);
        saveFavourites(storage, merged, userFavouritesKey(user.uid));
        setGuestIds([]);
        setAccount({ uid: user.uid, ids: merged, syncError: '' });
      } catch {
        if (!cancelled) {
          const cachedIds = loadFavourites(storage, userFavouritesKey(user.uid));
          setAccount({
            uid: user.uid,
            ids: mergeFavourites(cachedIds, guestSnapshot),
            syncError: 'Could not sync favourites to your account. Changes are saved on this device.',
          });
        }
      }
    }

    loadAccountFavourites();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const storage = getStorage();
  const favouriteIds = !user
    ? guestIds
    : account.uid === user.uid
      ? account.ids
      : mergeFavourites(loadFavourites(storage, userFavouritesKey(user.uid)), guestIds);

  const syncError = user && account.uid === user.uid ? account.syncError : '';

  async function toggleFavourite(id) {
    const next = toggleId(favouriteIds, id);

    if (!user) {
      setGuestIds(next);
      saveFavourites(storage, next);
      return;
    }

    setAccount({ uid: user.uid, ids: next, syncError: '' });
    saveFavourites(storage, next, userFavouritesKey(user.uid));
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        { favourites: next, email: user.email ?? null, updatedAt: serverTimestamp() },
        { merge: true },
      );
    } catch {
      setAccount((prev) => ({
        ...prev,
        syncError: 'Could not sync favourites to your account. Changes are saved on this device.',
      }));
    }
  }

  return { favouriteIds, toggleFavourite, syncError };
}
