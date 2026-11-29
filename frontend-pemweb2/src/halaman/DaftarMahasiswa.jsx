import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ambilDaftarMahasiswa, hapusMahasiswa } from '../api/layananMahasiswa'
import { logout } from '../api/layananAuth'
import { infoBackend } from '../api/klien'

export default function DaftarMahasiswa() {
  const [daftar, setDaftar] = useState([])
  const [meta, setMeta] = useState(null)
  const [halaman, setHalaman] = useState(1)
  const [cari, setCari] = useState('')
  const [sedangMemuat, setSedangMemuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')
  const navigasi = useNavigate()

  useEffect(() => {
    let dibatalkan = false

    async function muatData() {
      setSedangMemuat(true)
      setPesanGalat('')
      try {
        const hasil = await ambilDaftarMahasiswa({
          halaman,
          perHalaman: 10,
          cari,
        })
        if (!dibatalkan) {
          setDaftar(hasil.data)
          setMeta(hasil.meta)
        }
      } catch {
        if (!dibatalkan) {
          setPesanGalat('Gagal memuat data mahasiswa')
        }
      } finally {
        if (!dibatalkan) {
          setSedangMemuat(false)
        }
      }
    }

    const penunda = setTimeout(muatData, 400)
    return () => {
      dibatalkan = true
      clearTimeout(penunda)
    }
  }, [halaman, cari])

  async function tanganiHapus(mahasiswa) {
    const konfirmasi = window.confirm(`Yakin ingin menghapus ${mahasiswa.nama} (${mahasiswa.nim})?`)
    if (!konfirmasi) return

    try {
      await hapusMahasiswa(mahasiswa.id)
      setDaftar((prev) => prev.filter((item) => item.id !== mahasiswa.id))
    } catch (galat) {
      alert(galat.response?.data?.pesan || galat.response?.data?.message || 'Gagal menghapus data')
    }
  }

  async function tanganiLogout() {
    try {
      await logout()
    } catch {
      // Abaikan galat server saat logout, tetap bersihkan token lokal
    } finally {
      sessionStorage.removeItem('token')
      navigasi('/login')
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1>Daftar Mahasiswa ({infoBackend.mode.toUpperCase()})</h1>
        <div>
          <Link to="/mahasiswa/tambah">
            <button>+ Tambah Mahasiswa</button>
          </Link>{' '}
          <button onClick={tanganiLogout}>Keluar</button>
        </div>
      </div>

      <input
        type="search"
        placeholder="Cari nama atau NIM"
        value={cari}
        onChange={(peristiwa) => {
          setHalaman(1)
          setCari(peristiwa.target.value)
        }}
        style={{ padding: 6, width: 260 }}
      />

      {sedangMemuat && <p>Memuat data...</p>}
      {pesanGalat && <p style={{ color: 'crimson' }}>{pesanGalat}</p>}
      {!sedangMemuat && daftar.length === 0 && <p>Data tidak ditemukan</p>}

      <table border="1" cellPadding="8" style={{ width: '100%', marginTop: 16, borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>NIM</th>
            <th>Nama</th>
            <th>Angkatan</th>
            <th>IPK</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((mahasiswa) => (
            <tr key={mahasiswa.id}>
              <td>{mahasiswa.nim}</td>
              <td>{mahasiswa.nama}</td>
              <td>{mahasiswa.angkatan}</td>
              <td>{mahasiswa.ipk}</td>
              <td>
                <button onClick={() => tanganiHapus(mahasiswa)} style={{ color: 'crimson' }}>
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {meta && (
        <div style={{ marginTop: 16 }}>
          <button onClick={() => setHalaman(halaman - 1)} disabled={halaman <= 1}>
            Sebelumnya
          </button>
          <span style={{ margin: '0 12px' }}>
            Halaman {meta.halamanSaatIni} dari {meta.totalHalaman}
          </span>
          <button
            onClick={() => setHalaman(halaman + 1)}
            disabled={meta.halamanSaatIni >= meta.totalHalaman}
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  )
}