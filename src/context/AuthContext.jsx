//see AI-USAGE.md #11
import {createContext, useContext, useEffect, useState} from 'react'
import{
    onAuthStateChanged,
    signOut, 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase.js'; //changed to import db

const AuthContext = createContext(null)
export function AuthProvider({children}){
    const [user,setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        return onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
    }, []);

    async function signup(email, password) {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        try {
            await setDoc(
                doc(db, 'users', credential.user.uid),
                { email: credential.user.email, favourites: [], createdAt: serverTimestamp() },
                { merge: true },
            );
        } catch {
            // Firestore sync errors are surfaced by useFavourites; do not fail account creation.
        }
        return credential;
    }

    const value = {
    user,
    loading,
    signup,
    login: (email, password) => signInWithEmailAndPassword(auth, email.trim(), password),
    logout: () => signOut(auth),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}



