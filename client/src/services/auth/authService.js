import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
} from 'firebase/auth'

import { auth } from '../../firebase/firebase'

const googleProvider = new GoogleAuthProvider()

export const authService = {
  async signup(name, email, password) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)

    await updateProfile(credential.user, {
      displayName: name,
    })

    await sendEmailVerification(credential.user)

    return credential
  },

  login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  },

  async loginWithGoogle() {
    googleProvider.setCustomParameters({
      prompt: 'select_account',
    })

    const credential = await signInWithPopup(auth, googleProvider)

    return credential
  },

  forgotPassword(email) {
    return sendPasswordResetEmail(auth, email)
  },

  logout() {
    return signOut(auth)
  },
}
