import klien, { adalahFiber } from './klien'

export async function ambilDaftarMahasiswa({ halaman = 1, perHalaman = 10, cari = '' }) {
  const params = adalahFiber
    ? { halaman, per_halaman: perHalaman, cari }
    : { page: halaman, per_page: perHalaman, cari }

  const respons = await klien.get('/mahasiswa', { params })
  const body = respons.data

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

  return {
    data: body.data || [],
    meta,
  }
}

export async function ambilDetailMahasiswa(id) {
  const respons = await klien.get(`/mahasiswa/${id}`)
  return respons.data
}

export async function simpanMahasiswa(data) {
  const respons = await klien.post('/mahasiswa', data)
  return respons.data
}

export async function hapusMahasiswa(id) {
  const respons = await klien.delete(`/mahasiswa/${id}`)
  return respons.data
}