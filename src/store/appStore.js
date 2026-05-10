import { create } from 'zustand'
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, query, where, orderBy, onSnapshot,
} from 'firebase/firestore'
import { db } from '../lib/firebase'

function col(uid, name) {
  return collection(db, 'users', uid, name)
}

export const useAppStore = create((set, get) => ({
  campusApps: [],
  offCampusApps: [],
  notes: [],
  notifications: [],
  activity: [],
  loading: false,

  subscribeAll: (uid) => {
    const unsubs = []

    const campusQ = query(col(uid, 'campus'), orderBy('createdAt', 'desc'))
    unsubs.push(onSnapshot(campusQ, (snap) => {
      set({ campusApps: snap.docs.map(d => ({ id: d.id, ...d.data() })) })
    }))

    const offQ = query(col(uid, 'offcampus'), orderBy('createdAt', 'desc'))
    unsubs.push(onSnapshot(offQ, (snap) => {
      set({ offCampusApps: snap.docs.map(d => ({ id: d.id, ...d.data() })) })
    }))

    const notesQ = query(col(uid, 'notes'), orderBy('createdAt', 'desc'))
    unsubs.push(onSnapshot(notesQ, (snap) => {
      set({ notes: snap.docs.map(d => ({ id: d.id, ...d.data() })) })
    }))

    const actQ = query(col(uid, 'activity'), orderBy('createdAt', 'desc'))
    unsubs.push(onSnapshot(actQ, (snap) => {
      set({ activity: snap.docs.map(d => ({ id: d.id, ...d.data() })) })
    }))

    return () => unsubs.forEach(u => u())
  },

  logActivity: async (uid, message, type = 'info') => {
    await addDoc(col(uid, 'activity'), {
      message, type, createdAt: new Date().toISOString()
    })
  },

  // CAMPUS
  addCampus: async (uid, data) => {
    const entry = {
      ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    const ref = await addDoc(col(uid, 'campus'), entry)
    await get().logActivity(uid, `Added campus drive — ${data.company}`, 'campus')
    return ref.id
  },

  updateCampus: async (uid, id, data) => {
    await updateDoc(doc(db, 'users', uid, 'campus', id), {
      ...data, updatedAt: new Date().toISOString()
    })
    await get().logActivity(uid, `Updated ${data.company || 'campus application'}`, 'campus')
  },

  deleteCampus: async (uid, id, company) => {
    await deleteDoc(doc(db, 'users', uid, 'campus', id))
    await get().logActivity(uid, `Deleted campus drive — ${company}`, 'campus')
  },

  // OFF CAMPUS
  addOffCampus: async (uid, data) => {
    const entry = {
      ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    const ref = await addDoc(col(uid, 'offcampus'), entry)
    await get().logActivity(uid, `Added off-campus application — ${data.company}`, 'offcampus')
    return ref.id
  },

  updateOffCampus: async (uid, id, data) => {
    await updateDoc(doc(db, 'users', uid, 'offcampus', id), {
      ...data, updatedAt: new Date().toISOString()
    })
    await get().logActivity(uid, `Updated ${data.company || 'off-campus application'}`, 'offcampus')
  },

  deleteOffCampus: async (uid, id, company) => {
    await deleteDoc(doc(db, 'users', uid, 'offcampus', id))
    await get().logActivity(uid, `Deleted off-campus — ${company}`, 'offcampus')
  },

  // NOTES
  addNote: async (uid, data) => {
    const entry = { ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    const ref = await addDoc(col(uid, 'notes'), entry)
    await get().logActivity(uid, `Added note — ${data.title}`, 'note')
    return ref.id
  },

  updateNote: async (uid, id, data) => {
    await updateDoc(doc(db, 'users', uid, 'notes', id), {
      ...data, updatedAt: new Date().toISOString()
    })
  },

  deleteNote: async (uid, id, title) => {
    await deleteDoc(doc(db, 'users', uid, 'notes', id))
    await get().logActivity(uid, `Deleted note — ${title}`, 'note')
  },

  // NOTIFICATIONS
  addNotification: (msg, type = 'info') => {
    const notif = { id: Date.now().toString(), message: msg, type, read: false, createdAt: new Date().toISOString() }
    set(s => ({ notifications: [notif, ...s.notifications] }))
  },

  markNotifRead: (id) => {
    set(s => ({ notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n) }))
  },

  clearNotifications: () => set({ notifications: [] }),
}))
