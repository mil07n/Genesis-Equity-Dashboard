'use client'

import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, type User } from 'firebase/auth'
import { firebaseClientConfig } from '@/lib/env'

// ─── Initialize Firebase (singleton) ───
const app = getApps().length === 0 ? initializeApp(firebaseClientConfig) : getApp()
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

// ─── Auth helpers ───
export const signInWithGoogle = () => signInWithPopup(auth, googleProvider)

export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password)

export const signUpWithEmail = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password)

export const signOutUser = () => signOut(auth)

export { onAuthStateChanged, type User }
