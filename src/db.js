import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyAkf20hbqdfn-EX2MazXo9mI6PFMfn218s",
  authDomain: "pink-contact-book.firebaseapp.com",
  projectId: "pink-contact-book",
  storageBucket: "pink-contact-book.firebasestorage.app",
  messagingSenderId: "791745516093",
  appId: "1:791745516093:web:668fff285e345e61625054"
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export default db