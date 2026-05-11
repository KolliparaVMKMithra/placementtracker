import { create } from 'zustand'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { generateOTP, sendOTPEmail } from '../lib/emailjs'

const otpStore = {}

const DEFAULT_PROFILE = {
  name: '',
  email: '',
  createdAt: new Date().toISOString(),
  college: '',
  branch: '',
  graduationYear: '',
  cgpa: '',
  phone: '',
  linkedin: '',
  github: '',
  portfolio: '',
  photoURL: '',
  bio: '',
  targetRoles: [],
  targetCompanies: [],
  preferredLocations: [],
}

export const useAuthStore = create((set, get) => ({
  user: null,
  userProfile: null,
  loading: true,
  pendingVerification: null,

  init: () => {
    onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await get().fetchProfile(firebaseUser.uid)
        set({ user: firebaseUser, userProfile: profile, loading: false })
      } else {
        set({ user: null, userProfile: null, loading: false })
      }
    })
  },

  fetchProfile: async (uid) => {
    const snap = await getDoc(doc(db, 'users', uid))
    return snap.exists() ? snap.data() : null
  },

  register: async (email, password, name) => {
    const otp = generateOTP()
    otpStore[email] = { otp, expiresAt: Date.now() + 10 * 60 * 1000, password, name }
    await sendOTPEmail(email, name, otp)
    set({ pendingVerification: { email, name } })
    return { success: true }
  },

  verifyOTP: async (email, enteredOTP) => {
    const record = otpStore[email]
    if (!record) throw new Error('No OTP found. Please register again.')
    if (Date.now() > record.expiresAt) {
      delete otpStore[email]
      throw new Error('OTP expired. Please register again.')
    }
    if (record.otp !== enteredOTP) throw new Error('Invalid OTP. Please try again.')

    let cred
    try {
      cred = await createUserWithEmailAndPassword(auth, email, record.password)
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        cred = await signInWithEmailAndPassword(auth, email, record.password)
      } else {
        throw err
      }
    }

    await updateProfile(cred.user, { displayName: record.name })

    await setDoc(doc(db, 'users', cred.user.uid), {
      ...DEFAULT_PROFILE,
      name: record.name,
      email,
      createdAt: new Date().toISOString(),
    }, { merge: true })

    delete otpStore[email]
    set({ pendingVerification: null })
    return { success: true }
  },

  resendOTP: async (email) => {
    const record = otpStore[email]
    if (!record) throw new Error('Session expired. Please register again.')
    const otp = generateOTP()
    otpStore[email] = { ...record, otp, expiresAt: Date.now() + 10 * 60 * 1000 }
    await sendOTPEmail(email, record.name, otp)
    return { success: true }
  },

  login: async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const profile = await useAuthStore.getState().fetchProfile(cred.user.uid)
    set({ userProfile: profile })
    return { success: true }
  },

  logout: async () => {
    await signOut(auth)
    set({ user: null, userProfile: null })
  },

  // Always uses setDoc with merge:true — works whether doc exists or not
  updateProfile: async (data) => {
    const { user } = get()
    if (!user) return
    await setDoc(doc(db, 'users', user.uid), {
      ...DEFAULT_PROFILE,
      ...data,
      email: user.email,
    }, { merge: true })
    const updated = await get().fetchProfile(user.uid)
    set({ userProfile: updated })
  },

  cancelVerification: () => {
    set({ pendingVerification: null })
  },
}))