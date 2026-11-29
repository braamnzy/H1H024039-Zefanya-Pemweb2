import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { simpanMahasiswa } from '../api/layananMahasiswa'
import { ekstrakGalatValidasi, infoBackend } from '../api/klien'

export default function TambahMahasiswa() {
  const navigasi = useNavigate()
  const [form, setForm] = useState({
    program_studi_id: 1,
    nim: '',
    nama: '',
    email: '',
    angkatan: 2024,
    ipk: 3.5,
  })
  const [galatUmum, setGalatUmum] = useState('')
  const [galatField, setGalatField] = useState({})
  const [sedangMemuat, setSedangMemuat] = useState(false)

  function ubahInput(e) {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }))
  }

  async function tanganiSimpan(e) {
    e.preventDefault()
    setGalatUmum('')
    setGalatField({})
    setSedangMemuat(true)

    try {
      await simpanMahasiswa(form)
      navigasi('/mahasiswa')
    } catch (galat) {
      const hasil = ekstrakGalatValidasi(galat)
      setGalatUmum(hasil.umum)
      setGalatField(hasil.perField)
    } finally {
      setSedangMemuat(false)
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '40px auto' }}>
      <h1>Tambah Mahasiswa ({infoBackend.mode.toUpperCase()})</h1>
      {galatUmum && <p style={{ color: 'crimson', fontWeight: 'bold' }}>{galatUmum}</p>}

      <form onSubmit={tanganiSimpan}>
        <div style={{ marginBottom: 10 }}>
          <label htmlFor="program_studi_id">Program Studi ID</label><br />
          <input id="program_studi_id" name="program_studi_id" type="number" value={form.program_studi_id} onChange={ubahInput} style={{ width: '100%', padding: 6 }} />
          {galatField.programstudiid && <small style={{ color: 'crimson' }}>{galatField.programstudiid}</small>}
          {galatField.program_studi_id && <small style={{ color: 'crimson' }}>{galatField.program_studi_id}</small>}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label htmlFor="nim">NIM</label><br />
          <input id="nim" name="nim" type="text" placeholder="Contoh: H1H024039" value={form.nim} onChange={ubahInput} style={{ width: '100%', padding: 6 }} />
          {galatField.nim && <small style={{ color: 'crimson' }}>{galatField.nim}</small>}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label htmlFor="nama">Nama Lengkap</label><br />
          <input id="nama" name="nama" type="text" value={form.nama} onChange={ubahInput} style={{ width: '100%', padding: 6 }} />
          {galatField.nama && <small style={{ color: 'crimson' }}>{galatField.nama}</small>}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label htmlFor="email">Email</label><br />
          <input id="email" name="email" type="email" value={form.email} onChange={ubahInput} style={{ width: '100%', padding: 6 }} />
          {galatField.email && <small style={{ color: 'crimson' }}>{galatField.email}</small>}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label htmlFor="angkatan">Angkatan</label><br />
          <input id="angkatan" name="angkatan" type="number" value={form.angkatan} onChange={ubahInput} style={{ width: '100%', padding: 6 }} />
          {galatField.angkatan && <small style={{ color: 'crimson' }}>{galatField.angkatan}</small>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label htmlFor="ipk">IPK</label><br />
          <input id="ipk" name="ipk" type="number" step="0.01" value={form.ipk} onChange={ubahInput} style={{ width: '100%', padding: 6 }} />
          {galatField.ipk && <small style={{ color: 'crimson' }}>{galatField.ipk}</small>}
        </div>

        <button type="submit" disabled={sedangMemuat}>
          {sedangMemuat ? 'Menyimpan...' : 'Simpan'}
        </button>{' '}
        <Link to="/mahasiswa">Batal</Link>
      </form>
    </div>
  )
}