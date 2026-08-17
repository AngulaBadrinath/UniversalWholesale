import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { env } from '../config/env'

const firebaseConfig = {
  apiKey: env.firebase.apiKey,
  authDomain: env.firebase.authDomain,
  projectId: env.firebase.projectId,
  storageBucket: env.firebase.storageBucket,
  messagingSenderId: env.firebase.messagingSenderId,
  appId: env.firebase.appId,
}

// Initialize Firebase ONLY ONCE
export const app = initializeApp(firebaseConfig)

// Firebase Authentication
export const auth = getAuth(app)
