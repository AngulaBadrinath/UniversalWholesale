const errorMap = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/weak-password': 'Password must be at least 8 characters.',
  'auth/network-request-failed': 'Network error. Please check your internet connection.',
  'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/popup-blocked': 'Popup blocked by your browser.',
  'auth/requires-recent-login': 'Please login again before performing this action.',
  'auth/user-disabled': 'This account has been disabled.',
}

export function getFirebaseErrorMessage(error) {
  if (error?.code && errorMap[error.code]) {
    return errorMap[error.code]
  }

  if (error?.message) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}
