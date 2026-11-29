import axios from 'axios'

const MODE = (import.meta.env.VITE_BACKEND_AKTIF || 'fiber').toLowerCase()
export const adalahFiber = MODE === 'fiber'

const klien = axios.create({
  baseURL: adalahFiber ? import.meta.env.VITE_API_FIBER : import.meta.env.VITE_API_LARAVEL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

klien.interceptors.request.use((konfigurasi) => {
  const token = sessionStorage.getItem('token')
  if (token) {
    konfigurasi.headers.Authorization = `Bearer ${token}`
  }
  return konfigurasi
})

klien.interceptors.response.use(
  (respons) => respons,
  (galat) => {
    if (galat.response && galat.response.status === 401) {
      sessionStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(galat)
  }
)

export const infoBackend = {
  mode: MODE,
  adalahFiber,
}

export function ekstrakGalatValidasi(galat) {
  const resp = galat.response?.data
  if (!resp) {
    return { umum: 'Tidak dapat menghubungi server', perField: {} }
  }

  const perField = {}
  // Format Fiber v3: galat: [{ field: "Nim", pesan: "..." }]
  if (Array.isArray(resp.galat)) {
    resp.galat.forEach((item) => {
      perField[item.field.toLowerCase()] = item.pesan
    })
  }
  // Format Laravel 13: errors: { nim: ["..."] }
  if (resp.errors && typeof resp.errors === 'object') {
    Object.entries(resp.errors).forEach(([kunci, daftarPesan]) => {
      perField[kunci.toLowerCase()] = Array.isArray(daftarPesan) ? daftarPesan[0] : daftarPesan
    })
  }

  return {
    umum: resp.pesan || resp.message || 'Data yang dikirim tidak valid',
    perField,
  }
}

export default klien