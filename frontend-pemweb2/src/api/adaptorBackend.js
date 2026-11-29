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

export const adaptorApi = {
  mode: MODE,

  async login(email, kataSandi) {
    const payload = adalahFiber
      ? { email, kata_sandi: kataSandi }
      : { email, password: kataSandi }
    const res = await klien.post('/auth/login', payload)
    return res.data
  },

  async ambilMahasiswa({ halaman = 1, perHalaman = 10, cari = '' }) {
    const params = adalahFiber
      ? { halaman, per_halaman: perHalaman, cari }
      : { page: halaman, per_page: perHalaman, cari }

    const res = await klien.get('/mahasiswa', { params })
    const body = res.data

    // Normalisasi meta pagination ke format seragam
    const meta = adalahFiber
      ? {
          halamanSaatIni: body.meta?.halaman || halaman,
          totalHalaman: body.meta?.total_halaman || 1,
          totalData: body.meta?.total || 0,
        }
      : {
          halamanSaatIni: body.meta?.current_page || halaman,
          totalHalaman: body.meta?.last_page || 1,
          totalData: body.meta?.total || 0,
        }

    return { data: body.data || [], meta }
  },

  async simpanMahasiswa(data) {
    const res = await klien.post('/mahasiswa', data)
    return res.data
  },

  async hapusMahasiswa(id) {
    const res = await klien.delete(`/mahasiswa/${id}`)
    return res.data
  },
}

// Normalisasi error validasi dari Fiber (array) maupun Laravel (object)
export function ekstrakGalatValidasi(galat) {
  const resp = galat.response?.data
  if (!resp) return { umum: 'Tidak dapat menghubungi server', perField: {} }

  const perField = {}
  // Format Fiber: galat: [{ field: "Nim", pesan: "..." }]
  if (Array.isArray(resp.galat)) {
    resp.galat.forEach((item) => {
      perField[item.field.toLowerCase()] = item.pesan
    })
  }
  // Format Laravel: errors: { nim: ["..."] }
  if (resp.errors && typeof resp.errors === 'object') {
    Object.entries(resp.errors).forEach(([kunci, daftarPesan]) => {
      perField[kunci.toLowerCase()] = Array.isArray(daftarPesan) ? daftarPesan[0] : daftarPesan
    })
  }

  return {
    umum: resp.pesan || resp.message || 'Terjadi kesalahan validasi',
    perField,
  }
}