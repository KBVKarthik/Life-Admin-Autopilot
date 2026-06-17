import axios from 'axios'
import * as db from './indexedDb'

const API = axios.create({ baseURL: 'http://localhost:4000/api' })

let token = localStorage.getItem('token')
if (token) API.defaults.headers.common['Authorization'] = `Bearer ${token}`

export function setToken(t) {
  token = t
  localStorage.setItem('token', t)
  API.defaults.headers.common['Authorization'] = `Bearer ${t}`
}

export async function register(email, password, name) {
  const res = await API.post('/auth/register', { email, password, name })
  setToken(res.data.token)
  await db.saveUser(res.data.user)
  return res.data
}

export async function login(email, password) {
  const res = await API.post('/auth/login', { email, password })
  setToken(res.data.token)
  await db.saveUser(res.data.user)
  return res.data
}

export async function createHousehold(ownerId, name) {
  if (!navigator.onLine) {
    await db.queueSync('createHousehold', { ownerId, name })
    return { id: Date.now(), owner_id: ownerId, name }
  }
  const res = await API.post('/households', { owner_id: ownerId, name })
  await db.saveHousehold(res.data)
  return res.data
}

export async function fetchTasks(householdId) {
  try {
    const res = await API.get(`/tasks/household/${householdId}`)
    await db.saveTasks(res.data)
    return res.data
  } catch (e) {
    // fallback to cached
    return await db.listTasks(householdId)
  }
}

export async function createTask(householdId, title, description, dueDate, amount, metadata) {
  const payload = { household_id: householdId, title, description, due_date: dueDate, amount, metadata }
  if (!navigator.onLine) {
    await db.queueSync('createTask', payload)
    return { id: Date.now(), ...payload }
  }
  const res = await API.post('/tasks', payload)
  return res.data
}

export async function uploadFile(householdId, uploaderId, file) {
  const formData = new FormData()
  formData.append('household_id', householdId)
  formData.append('uploader_id', uploaderId)
  formData.append('file', file)
  const res = await API.post('/uploads', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  return res.data
}

export async function uploadText(householdId, uploaderId, text) {
  const res = await API.post('/uploads', { household_id: householdId, uploader_id: uploaderId, text })
  return res.data
}

export async function extractOcr(base64) {
  const res = await API.post('/ocr/extract', { base64 })
  return res.data
}

export async function syncQueue() {
  const queue = await db.getSyncQueue()
  for (const item of queue) {
    try {
      if (item.action === 'createTask') {
        await API.post('/tasks', item.payload)
      } else if (item.action === 'createHousehold') {
        await API.post('/households', { owner_id: item.payload.ownerId, name: item.payload.name })
      }
      await db.markSynced(item.id)
    } catch (e) {
      console.error('sync failed:', e)
    }
  }
}

export default API
