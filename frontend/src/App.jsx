
import { useState, useEffect } from 'react'
import './App.css'

// ======================================
// DATA AWAL
// ======================================

const menuItems = [
  'Dashboard',
  'Data Pupuk',
  'Data Gudang',
  'Penerimaan Pupuk',
  'Pemindahan Stok',
  'Data Kios',
  'Alokasi Pupuk',
  'Transaksi Penjualan',
  'Laporan Distribusi',
]

const initialFertilizers = [
  { id: 1, name: 'Urea', type: 'Nitrogen', stock: 500, unit: 'kg' },
  { id: 2, name: 'NPK', type: 'Majemuk', stock: 350, unit: 'kg' },
  { id: 3, name: 'SP-36', type: 'Fosfat', stock: 250, unit: 'kg' },
  { id: 4, name: 'ZA', type: 'Nitrogen', stock: 150, unit: 'kg' },
]

const initialWarehouses = [
  {
    id: 1,
    name: 'Gudang Jember Kota',
    address: 'Jl. Kalimantan, Jember',
    manager: 'Budi Santoso',
  },
  {
    id: 2,
    name: 'Gudang Patrang',
    address: 'Jl. PB Sudirman, Patrang',
    manager: 'Andi Wijaya',
  },
  {
    id: 3,
    name: 'Gudang Sumbersari',
    address: 'Jl. Mastrip, Sumbersari',
    manager: 'Dewi Lestari',
  },
]

const initialKios = [
  {
    id: 1,
    name: 'Kios Tani Makmur',
    address: 'Jl. Jawa, Jember',
    manager: 'Slamet Riyadi',
    phone: '081234567801',
  },
  {
    id: 2,
    name: 'Kios Tani Sejahtera',
    address: 'Jl. Sultan Agung, Jember',
    manager: 'Ahmad Fauzi',
    phone: '081234567802',
  },
  {
    id: 3,
    name: 'Kios Tani Bersama',
    address: 'Jl. Mastrip, Sumbersari',
    manager: 'Siti Aminah',
    phone: '081234567803',
  },
]

const initialAllocations = [
  {
    id: 1,
    farmer: 'Petani 1',
    kiosk: 'Kios Tani Makmur',
    fertilizer: 'Urea',
    allocated: 100,
    used: 50,
  },
  {
    id: 2,
    farmer: 'Petani 1',
    kiosk: 'Kios Tani Makmur',
    fertilizer: 'NPK',
    allocated: 100,
    used: 0,
  },
  {
    id: 3,
    farmer: 'Petani 2',
    kiosk: 'Kios Tani Makmur',
    fertilizer: 'Urea',
    allocated: 80,
    used: 20,
  },
  {
    id: 4,
    farmer: 'Petani 2',
    kiosk: 'Kios Tani Makmur',
    fertilizer: 'NPK',
    allocated: 80,
    used: 0,
  },
  {
    id: 5,
    farmer: 'Petani 3',
    kiosk: 'Kios Tani Sejahtera',
    fertilizer: 'Urea',
    allocated: 120,
    used: 0,
  },
]

// ======================================
// FORMAT RUPIAH
// ======================================

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

// ======================================
// DASHBOARD
// ======================================


function Dashboard() {
  const [dashboard, setDashboard] = useState({
    total_stok: 0,
    total_produk: 0,
    total_gudang: 0,
    total_kios: 0,
    stok: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

useEffect(() => {
  const fetchDashboard = async () => {
    try {
      const response = await fetch('/api/dashboard');
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error('Gagal mengambil data dashboard');
      }

      setDashboard(result.data);
      setLoading(false);
      setError('');
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  fetchDashboard();

  const interval = setInterval(fetchDashboard, 5000);

  return () => clearInterval(interval);
}, []);

  return (
    <>
      <section className="welcome">
        <h2 className="welcome-title">
  Selamat Datang di PupukTani
  <span className="wave-hand">👋</span>
</h2>
        <p>Pantau stok dan distribusi pupuk dalam satu sistem.</p>
      </section>

      {loading ? (
        <section className="table-section">
          Memuat data dashboard...
        </section>
      ) : error ? (
        <section className="table-section">
          <p>Gagal memuat dashboard: {error}</p>
        </section>
      ) : (
        <>
          <section className="stats">
            <div className="stat-card">
              <span>Total Stok Pupuk</span>
              <h2>{dashboard.total_stok.toLocaleString('id-ID')} <small>kg</small></h2>
              <p>Seluruh gudang dan kios</p>
            </div>

            <div className="stat-card">
              <span>Jenis Pupuk</span>
              <h2>{dashboard.total_produk}</h2>
              <p>Produk terdaftar</p>
            </div>

            <div className="stat-card">
              <span>Total Gudang</span>
              <h2>{dashboard.total_gudang}</h2>
              <p>Gudang terdaftar</p>
            </div>

            <div className="stat-card">
              <span>Total Kios</span>
              <h2>{dashboard.total_kios}</h2>
              <p>Kios terdaftar</p>
            </div>
          </section>

          <section className="table-section">
            <h2>Stok Pupuk</h2>
            <p>Ringkasan persediaan pupuk dari PostgreSQL.</p>

            <table>
              <thead>
                <tr>
                  <th>Nama Pupuk</th>
                  <th>Gudang / Kios</th>
                  <th>Stok</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.stok.length > 0 ? (
                  dashboard.stok.map((item, index) => (
                    <tr key={index}>
                      <td><strong>{item.nama_produk}</strong></td>
                      <td>{item.lokasi}</td>
                      <td>{item.jumlah_stok} kg</td>
                      <td>
                        <span className={`status ${
                          item.status === 'Terbatas' ? 'warning' : 'safe'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="empty-row">
                      Belum ada data stok pupuk.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  )
}


// ======================================
// DATA PUPUK
// ======================================


function FertilizerPage() {
  const [fertilizers, setFertilizers] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    type: '',
    unit: 'kg',
  })

  // MENGAMBIL DATA PUPUK DARI POSTGRESQL
  async function fetchFertilizers() {
    try {
      const response = await fetch('/api/produk')
      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal mengambil data pupuk.')
      }

      setFertilizers(result.data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFertilizers()
  }, [])

  const filteredData = fertilizers.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  )

  function resetForm() {
    setForm({
      name: '',
      type: '',
      unit: 'kg',
    })
    setEditId(null)
    setShowForm(false)
  }

  // TAMBAH DAN EDIT DATA PUPUK
  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)

    try {
      const url = editId !== null
        ? `/api/produk/${editId}`
        : '/api/produk'

      const response = await fetch(url, {
        method: editId !== null ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal menyimpan data pupuk.')
      }

      alert(result.message)
      resetForm()
      await fetchFertilizers()

    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  // MENGISI FORM EDIT
  function handleEdit(item) {
    setForm({
      name: item.name,
      type: item.type,
      unit: item.unit,
    })

    setEditId(item.id)
    setShowForm(true)
  }

  // HAPUS DATA PUPUK
  async function handleDelete(id) {
    if (!window.confirm('Yakin ingin menghapus data pupuk ini?')) {
      return
    }

    try {
      const response = await fetch(`/api/produk/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal menghapus data pupuk.')
      }

      alert(result.message)
      await fetchFertilizers()

    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Daftar Pupuk</h2>
          <p>Kelola informasi dan persediaan produk pupuk.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Tambah Pupuk
        </button>
      </section>

      <section className="table-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Cari nama pupuk..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <p>Memuat data pupuk...</p>
        ) : error ? (
          <p>Gagal memuat data pupuk: {error}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Pupuk</th>
                <th>Jenis</th>
                <th>Jumlah Stok</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.type}</td>
                    <td>{item.stock} {item.unit}</td>
                    <td>
                      <span className={`status ${
                        item.stock <= 150 ? 'warning' : 'safe'
                      }`}>
                        {item.stock <= 150 ? 'Terbatas' : 'Tersedia'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(item.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-row">
                    Data pupuk tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal-form" onSubmit={handleSubmit}>
            <h2>
              {editId !== null
                ? 'Edit Data Pupuk'
                : 'Tambah Data Pupuk'}
            </h2>

            <label>Nama Pupuk</label>
            <input
              type="text"
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              placeholder="Contoh: Urea"
              required
            />

            <label>Jenis Pupuk</label>
            <input
              type="text"
              value={form.type}
              onChange={(event) =>
                setForm({ ...form, type: event.target.value })
              }
              placeholder="Contoh: Nitrogen"
              required
            />

            <label>Satuan</label>
            <select
              value={form.unit}
              onChange={(event) =>
                setForm({ ...form, unit: event.target.value })
              }
            >
              <option value="kg">Kilogram (kg)</option>
              <option value="ton">Ton</option>
              <option value="sak">Sak</option>
            </select>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}


// ======================================
// DATA GUDANG
// ======================================


function WarehousePage() {
  const [warehouses, setWarehouses] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    name: '',
    address: '',
  })

  // Mengambil data gudang dari PostgreSQL
  async function fetchWarehouses() {
    try {
      setLoading(true)

      const response = await fetch('/api/gudang')
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data gudang.')
      }

      setWarehouses(result.data || [])
    } catch (error) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWarehouses()
  }, [])

  const filteredData = warehouses.filter((item) =>
    `${item.name} ${item.address}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function resetForm() {
    setForm({
      name: '',
      address: '',
    })
    setEditId(null)
    setShowForm(false)
  }

  // Tambah dan edit gudang
  async function handleSubmit(event) {
    event.preventDefault()

    try {
      const url =
        editId !== null
          ? `/api/gudang/${editId}`
          : '/api/gudang'

      const method = editId !== null ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menyimpan data gudang.')
      }

      alert(
        editId !== null
          ? 'Data gudang berhasil diperbarui!'
          : 'Data gudang berhasil ditambahkan!'
      )

      resetForm()
      fetchWarehouses()
    } catch (error) {
      alert(error.message)
    }
  }

  // Mengisi form edit
  function handleEdit(item) {
    setForm({
      name: item.name,
      address: item.address || '',
    })

    setEditId(item.id)
    setShowForm(true)
  }

  // Menghapus gudang
  async function handleDelete(id) {
    if (!window.confirm('Yakin ingin menghapus data gudang ini?')) {
      return
    }

    try {
      const response = await fetch(`/api/gudang/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus data gudang.')
      }

      alert('Data gudang berhasil dihapus!')
      fetchWarehouses()
    } catch (error) {
      alert(error.message)
    }
  }

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Daftar Gudang</h2>
          <p>Kelola informasi gudang penyimpanan pupuk.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Tambah Gudang
        </button>
      </section>

      <section className="table-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Cari nama atau alamat gudang..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Gudang</th>
              <th>Alamat</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="empty-row">
                  Memuat data gudang...
                </td>
              </tr>
            ) : filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.address || '-'}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(item.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-row">
                  Data gudang tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal-form" onSubmit={handleSubmit}>
            <h2>
              {editId !== null
                ? 'Edit Data Gudang'
                : 'Tambah Data Gudang'}
            </h2>

            <label>Nama Gudang</label>
            <input
              type="text"
              placeholder="Contoh: Gudang Jember"
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              required
            />

            <label>Alamat Gudang</label>
            <input
              type="text"
              placeholder="Masukkan alamat gudang"
              value={form.address}
              onChange={(event) =>
                setForm({ ...form, address: event.target.value })
              }
              required
            />

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Batal
              </button>

              <button type="submit" className="primary-button">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}



 // ======================================
 // DATA KIOS
 // ======================================

function KioskPage() {
  const [kios, setKios] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
  })

  // Mengambil data kios dari PostgreSQL
  async function fetchKios() {
    try {
      setLoading(true)

      const response = await fetch('/api/kios')
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data kios.')
      }

      setKios(result.data || [])
    } catch (error) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchKios()
  }, [])

  const filteredData = kios.filter((item) =>
    `${item.name} ${item.address} ${item.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function resetForm() {
    setForm({
      name: '',
      address: '',
      phone: '',
    })
    setEditId(null)
    setShowForm(false)
  }

  // Tambah dan edit kios
  async function handleSubmit(event) {
    event.preventDefault()

    try {
      const url =
        editId !== null
          ? `/api/kios/${editId}`
          : '/api/kios'

      const method = editId !== null ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menyimpan data kios.')
      }

      alert(
        editId !== null
          ? 'Data kios berhasil diperbarui!'
          : 'Data kios berhasil ditambahkan!'
      )

      resetForm()
      fetchKios()
    } catch (error) {
      alert(error.message)
    }
  }

  // Mengisi form edit
  function handleEdit(item) {
    setForm({
      name: item.name,
      address: item.address || '',
      phone: item.phone || '',
    })

    setEditId(item.id)
    setShowForm(true)
  }

  // Menghapus kios
  async function handleDelete(id) {
    if (!window.confirm('Yakin ingin menghapus data kios ini?')) {
      return
    }

    try {
      const response = await fetch(`/api/kios/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus data kios.')
      }

      alert('Data kios berhasil dihapus!')
      fetchKios()
    } catch (error) {
      alert(error.message)
    }
  }

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Daftar Kios</h2>
          <p>Kelola informasi kios penyalur pupuk.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Tambah Kios
        </button>
      </section>

      <section className="table-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Cari nama, alamat, atau nomor telepon kios..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Kios</th>
              <th>Alamat</th>
              <th>Nomor Telepon</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="empty-row">
                  Memuat data kios...
                </td>
              </tr>
            ) : filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.address || '-'}</td>
                  <td>{item.phone || '-'}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(item.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="empty-row">
                  Data kios tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal-form" onSubmit={handleSubmit}>
            <h2>
              {editId !== null ? 'Edit Data Kios' : 'Tambah Data Kios'}
            </h2>

            <label>Nama Kios</label>
            <input
              type="text"
              placeholder="Contoh: Kios Tani Makmur"
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              required
            />

            <label>Alamat Kios</label>
            <input
              type="text"
              placeholder="Masukkan alamat kios"
              value={form.address}
              onChange={(event) =>
                setForm({ ...form, address: event.target.value })
              }
              required
            />

            <label>Nomor Telepon</label>
            <input
              type="tel"
              placeholder="Contoh: 081234567890"
              value={form.phone}
              onChange={(event) =>
                setForm({ ...form, phone: event.target.value })
              }
              required
            />

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Batal
              </button>

              <button type="submit" className="primary-button">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}



 // ======================================
 // ALOKASI PUPUK
 // ======================================

function AllocationPage() {
  const [allocations, setAllocations] = useState([])
  const [farmers, setFarmers] = useState([])
  const [kios, setKios] = useState([])
  const [fertilizers, setFertilizers] = useState([])

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    farmer: '',
    kiosk: '',
    fertilizer: '',
    allocated: '',
  })

  // Mengambil seluruh data dari backend
  async function fetchData() {
    try {
      setLoading(true)

      const [allocationRes, farmerRes, kioskRes, fertilizerRes] =
        await Promise.all([
          fetch('/api/alokasi'),
          fetch('/api/petani'),
          fetch('/api/kios'),
          fetch('/api/produk'),
        ])

      const [allocationData, farmerData, kioskData, fertilizerData] =
        await Promise.all([
          allocationRes.json(),
          farmerRes.json(),
          kioskRes.json(),
          fertilizerRes.json(),
        ])

      if (
        !allocationRes.ok ||
        !farmerRes.ok ||
        !kioskRes.ok ||
        !fertilizerRes.ok
      ) {
        throw new Error('Gagal mengambil data alokasi atau data pilihan.')
      }

      setAllocations(allocationData.data || [])
      setFarmers(farmerData.data || [])
      setKios(kioskData.data || [])
      setFertilizers(fertilizerData.data || [])
    } catch (error) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredData = allocations.filter((item) =>
    `${item.farmer} ${item.kiosk} ${item.fertilizer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function resetForm() {
    setForm({
      farmer: '',
      kiosk: '',
      fertilizer: '',
      allocated: '',
    })

    setEditId(null)
    setShowForm(false)
  }

  // Tambah dan edit alokasi
  async function handleSubmit(event) {
    event.preventDefault()

    const allocated = Number(form.allocated)

    if (!Number.isInteger(allocated) || allocated <= 0) {
      alert('Jumlah alokasi harus berupa bilangan bulat lebih dari 0.')
      return
    }

    try {
      const url =
        editId !== null
          ? `/api/alokasi/${editId}`
          : '/api/alokasi'

      const method = editId !== null ? 'PUT' : 'POST'

      const payload = {
        id_petani: Number(form.farmer),
        id_kios: Number(form.kiosk),
        id_produk: Number(form.fertilizer),
        jumlah_alokasi: allocated,
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menyimpan alokasi.')
      }

      alert(
        editId !== null
          ? 'Alokasi berhasil diperbarui!'
          : 'Alokasi berhasil ditambahkan!'
      )

      resetForm()
      fetchData()
    } catch (error) {
      alert(error.message)
    }
  }

  // Mengisi form edit
  function handleEdit(item) {
    setForm({
      farmer: String(item.id_petani),
      kiosk: String(item.id_kios),
      fertilizer: String(item.id_produk),
      allocated: String(item.allocated),
    })

    setEditId(item.id)
    setShowForm(true)
  }

  // Menghapus alokasi
  async function handleDelete(id) {
    if (!window.confirm('Yakin ingin menghapus data alokasi ini?')) {
      return
    }

    try {
      const response = await fetch(`/api/alokasi/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus alokasi.')
      }

      alert('Data alokasi berhasil dihapus!')
      fetchData()
    } catch (error) {
      alert(error.message)
    }
  }

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Daftar Alokasi Pupuk</h2>
          <p>Kelola jumlah alokasi pupuk untuk setiap petani berdasarkan kios.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Tambah Alokasi
        </button>
      </section>

      <section className="table-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Cari petani, kios, atau pupuk..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Petani</th>
              <th>Nama Kios</th>
              <th>Jenis Pupuk</th>
              <th>Jumlah Alokasi</th>
              <th>Terpakai</th>
              <th>Sisa Alokasi</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="empty-row">
                  Memuat data alokasi...
                </td>
              </tr>
            ) : filteredData.length > 0 ? (
              filteredData.map((item, index) => {
                const remaining = item.allocated - item.used

                return (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td><strong>{item.farmer}</strong></td>
                    <td>{item.kiosk}</td>
                    <td>{item.fertilizer}</td>
                    <td>{item.allocated} kg</td>
                    <td>{item.used} kg</td>
                    <td>
                      <span className={`status ${remaining === 0 ? 'warning' : 'safe'}`}>
                        {remaining} kg
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(item.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="8" className="empty-row">
                  Data alokasi tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal-form" onSubmit={handleSubmit}>
            <h2>
              {editId !== null ? 'Edit Alokasi Pupuk' : 'Tambah Alokasi Pupuk'}
            </h2>

            <label>Nama Petani</label>
            <select
              value={form.farmer}
              onChange={(event) =>
                setForm({ ...form, farmer: event.target.value })
              }
              required
            >
              <option value="">Pilih Petani</option>
              {farmers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Nama Kios</label>
            <select
              value={form.kiosk}
              onChange={(event) =>
                setForm({ ...form, kiosk: event.target.value })
              }
              required
            >
              <option value="">Pilih Kios</option>
              {kios.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Jenis Pupuk</label>
            <select
              value={form.fertilizer}
              onChange={(event) =>
                setForm({ ...form, fertilizer: event.target.value })
              }
              required
            >
              <option value="">Pilih Pupuk</option>
              {fertilizers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Jumlah Alokasi (kg)</label>
            <input
              type="number"
              min="1"
              step="1"
              value={form.allocated}
              onChange={(event) =>
                setForm({ ...form, allocated: event.target.value })
              }
              placeholder="Masukkan jumlah alokasi"
              required
            />

            {editId !== null && (
              <p>
                Jumlah terpakai tidak dapat diubah manual karena diperbarui
                berdasarkan transaksi penjualan.
              </p>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Batal
              </button>

              <button type="submit" className="primary-button">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}



 // ======================================
 // TRANSAKSI PENJUALAN - TERHUBUNG DATABASE
 // ======================================

function TransactionPage() {
  const [transactions, setTransactions] = useState([])
  const [farmers, setFarmers] = useState([])
  const [kios, setKios] = useState([])
  const [fertilizers, setFertilizers] = useState([])

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  const [form, setForm] = useState({
    farmer: '',
    kiosk: '',
    fertilizer: '',
    quantity: '',
    price: '',
  })

  // Mengambil riwayat transaksi dan data pilihan
  async function fetchData() {
    try {
      setLoadingData(true)

      const [transactionRes, farmerRes, kioskRes, fertilizerRes] =
        await Promise.all([
          fetch('/api/laporan'),
          fetch('/api/petani'),
          fetch('/api/kios'),
          fetch('/api/produk'),
        ])

      const [
        transactionData,
        farmerData,
        kioskData,
        fertilizerData,
      ] = await Promise.all([
        transactionRes.json(),
        farmerRes.json(),
        kioskRes.json(),
        fertilizerRes.json(),
      ])

      if (
        !transactionRes.ok ||
        !farmerRes.ok ||
        !kioskRes.ok ||
        !fertilizerRes.ok
      ) {
        throw new Error('Gagal mengambil data transaksi.')
      }

      setTransactions(
        (transactionData.data || []).map((item) => ({
          id: item.id_transaksi,
          farmer: item.nama_petani,
          kiosk: item.nama_kios,
          fertilizer: item.nama_produk,
          quantity: Number(item.jumlah),
          price: Number(item.harga_satuan),
          total: Number(item.subtotal),
          status: item.status,
        }))
      )

      setFarmers(farmerData.data || [])
      setKios(kioskData.data || [])
      setFertilizers(fertilizerData.data || [])
    } catch (error) {
      alert(error.message)
    } finally {
      setLoadingData(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredData = transactions.filter((item) =>
    `${item.farmer} ${item.kiosk} ${item.fertilizer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const total =
    Number(form.quantity || 0) * Number(form.price || 0)

  function resetForm() {
    setForm({
      farmer: '',
      kiosk: '',
      fertilizer: '',
      quantity: '',
      price: '',
    })

    setShowForm(false)
  }

  // Menyimpan transaksi melalui Sales Service
  async function handleSubmit(event) {
    event.preventDefault()

    const quantity = Number(form.quantity)
    const price = Number(form.price)

    if (
      !form.farmer ||
      !form.kiosk ||
      !form.fertilizer ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      alert('Lengkapi semua data transaksi dengan benar.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/transaksi', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_petani: Number(form.farmer),
          id_kios: Number(form.kiosk),
          id_produk: Number(form.fertilizer),
          jumlah: quantity,
          harga_satuan: price,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Transaksi gagal.')
      }

      resetForm()

      // Memuat ulang riwayat transaksi dari database
      await fetchData()

      alert(
        `Transaksi berhasil disimpan!\n` +
        `ID Transaksi: ${result.data.id_transaksi}\n` +
        `Status Event RabbitMQ: ${
          result.event_published ? 'Terkirim' : 'Belum terkirim'
        }`
      )
    } catch (error) {
      alert(`Transaksi gagal: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Transaksi Penjualan</h2>
          <p>Catat pembelian pupuk oleh petani melalui kios.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Tambah Transaksi
        </button>
      </section>

      <section className="table-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Cari petani, kios, atau jenis pupuk..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Petani</th>
              <th>Nama Kios</th>
              <th>Jenis Pupuk</th>
              <th>Jumlah</th>
              <th>Harga Satuan</th>
              <th>Total Harga</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loadingData ? (
              <tr>
                <td colSpan="8" className="empty-row">
                  Memuat riwayat transaksi...
                </td>
              </tr>
            ) : filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr key={`${item.id}-${index}`}>
                  <td>{index + 1}</td>
                  <td><strong>{item.farmer}</strong></td>
                  <td>{item.kiosk}</td>
                  <td>{item.fertilizer}</td>
                  <td>{item.quantity} kg</td>
                  <td>{formatRupiah(item.price)}</td>
                  <td>{formatRupiah(item.total)}</td>
                  <td>
                    <span className="status safe">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-row">
                  Belum ada transaksi yang ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal-form" onSubmit={handleSubmit}>
            <h2>Tambah Transaksi Penjualan</h2>

            <label>Nama Petani</label>
            <select
              value={form.farmer}
              onChange={(event) =>
                setForm({ ...form, farmer: event.target.value })
              }
              required
            >
              <option value="">Pilih Petani</option>
              {farmers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Nama Kios</label>
            <select
              value={form.kiosk}
              onChange={(event) =>
                setForm({ ...form, kiosk: event.target.value })
              }
              required
            >
              <option value="">Pilih Kios</option>
              {kios.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Jenis Pupuk</label>
            <select
              value={form.fertilizer}
              onChange={(event) =>
                setForm({ ...form, fertilizer: event.target.value })
              }
              required
            >
              <option value="">Pilih Pupuk</option>
              {fertilizers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Jumlah Pembelian (kg)</label>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="Masukkan jumlah pembelian"
              value={form.quantity}
              onChange={(event) =>
                setForm({ ...form, quantity: event.target.value })
              }
              required
            />

            <label>Harga Satuan (Rp)</label>
            <input
              type="number"
              min="1"
              placeholder="Masukkan harga per kg"
              value={form.price}
              onChange={(event) =>
                setForm({ ...form, price: event.target.value })
              }
              required
            />

            <div className="transaction-total">
              <span>Total Pembayaran</span>
              <strong>{formatRupiah(total)}</strong>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
                disabled={loading}
              >
                Batal
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading ? 'Memproses...' : 'Simpan Transaksi'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}


// ======================================
// HALAMAN MENU LAIN
// ======================================


function ReportPage() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchReports() {
      try {
        const response = await fetch('/api/laporan')
        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Gagal mengambil laporan.')
        }

        setReports(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [])

  const totalTransaksi = new Set(
  reports.map((item) => item.id_transaksi)
).size

  const totalPupuk = reports.reduce(
    (sum, item) => sum + Number(item.jumlah), 0
  )
  const totalPenjualan = reports.reduce(
    (sum, item) => sum + Number(item.subtotal), 0
  )

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Laporan Distribusi Pupuk</h2>
          <p>Ringkasan transaksi penjualan pupuk berdasarkan data database.</p>
        </div>
      </section>

      {loading ? (
        <section className="table-section">
          Memuat laporan...
        </section>
      ) : error ? (
        <section className="table-section">
          <p>Gagal memuat laporan: {error}</p>
        </section>
      ) : (
        <>
          <section className="stats">
            <div className="stat-card">
              <span>Total Transaksi</span>
              <h2>{totalTransaksi}</h2>
              <p>Transaksi tercatat</p>
            </div>

            <div className="stat-card">
              <span>Total Pupuk Terjual</span>
              <h2>{totalPupuk} <small>kg</small></h2>
              <p>Akumulasi penjualan</p>
            </div>

            <div className="stat-card">
              <span>Total Penjualan</span>
              <h2>{formatRupiah(totalPenjualan)}</h2>
              <p>Nilai seluruh transaksi</p>
            </div>
          </section>

          <section className="table-section">
            <h2>Riwayat Transaksi</h2>
            <p>Data diambil langsung dari PostgreSQL.</p>

            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>ID Transaksi</th>
                  <th>Nama Petani</th>
                  <th>Nama Kios</th>
                  <th>Jenis Pupuk</th>
                  <th>Jumlah</th>
                  <th>Subtotal</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {reports.length > 0 ? (
                  reports.map((item, index) => (
                    <tr key={`${item.id_transaksi}-${item.id_produk}`}>
                      <td>{index + 1}</td>
                      <td>{item.id_transaksi}</td>
                      <td>{item.nama_petani}</td>
                      <td>{item.nama_kios}</td>
                      <td>{item.nama_produk}</td>
                      <td>{item.jumlah} kg</td>
                      <td>{formatRupiah(item.subtotal)}</td>
                      <td>
                        {item.tanggal_transaksi
                          ? new Date(item.tanggal_transaksi).toLocaleDateString('id-ID')
                          : '-'}
                      </td>
                      <td>
                        <span className="status safe">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="empty-row">
                      Belum ada data transaksi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  )
}


// ======================================
// PENERIMAAN PUPUK
// ======================================

function ReceptionPage() {
  const [distributors, setDistributors] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [products, setProducts] = useState([])
  const [receptions, setReceptions] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [form, setForm] = useState({
    id_distributor: '',
    id_gudang: '',
    id_produk: '',
    jumlah: '',
    keterangan: '',
  })

  // Mengambil data dari PostgreSQL
  async function fetchReceptionData() {
    try {
      setLoading(true)

      const [distributorRes, warehouseRes, productRes, receptionRes] =
        await Promise.all([
          fetch('/api/distributor'),
          fetch('/api/gudang'),
          fetch('/api/produk'),
          fetch('/api/penerimaan'),
        ])

      const results = await Promise.all([
        distributorRes.json(),
        warehouseRes.json(),
        productRes.json(),
        receptionRes.json(),
      ])

      const responses = [
        distributorRes,
        warehouseRes,
        productRes,
        receptionRes,
      ]

      responses.forEach((response, index) => {
        if (!response.ok || !results[index].success) {
          throw new Error(
            results[index].message || 'Gagal mengambil data penerimaan.'
          )
        }
      })

      setDistributors(results[0].data || [])
      setWarehouses(results[1].data || [])
      setProducts(results[2].data || [])
      setReceptions(results[3].data || [])

    } catch (error) {
      console.error('Penerimaan error:', error)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReceptionData()
  }, [])

  // Reset form
  function resetForm() {
    setForm({
      id_distributor: '',
      id_gudang: '',
      id_produk: '',
      jumlah: '',
      keterangan: '',
    })
    setShowForm(false)
  }

  // Simpan penerimaan pupuk
  async function handleSubmit(event) {
    event.preventDefault()

    const jumlah = Number(form.jumlah)

    if (
      !form.id_distributor ||
      !form.id_gudang ||
      !form.id_produk ||
      !Number.isInteger(jumlah) ||
      jumlah <= 0
    ) {
      alert('Lengkapi semua data dengan jumlah pupuk yang valid.')
      return
    }

    try {
      setSaving(true)

      const response = await fetch('/api/penerimaan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_distributor: Number(form.id_distributor),
          id_gudang: Number(form.id_gudang),
          keterangan: form.keterangan,
          items: [
            {
              id_produk: Number(form.id_produk),
              jumlah,
            },
          ],
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal menyimpan penerimaan pupuk.'
        )
      }

      alert(
        'Penerimaan pupuk berhasil disimpan dan stok gudang diperbarui!'
      )

      resetForm()
      await fetchReceptionData()

    } catch (error) {
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  const totalPenerimaan = receptions.reduce(
    (total, item) => total + Number(item.jumlah || 0),
    0
  )

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Penerimaan Pupuk</h2>
          <p>
            Catat penerimaan pupuk dari distributor ke gudang.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Tambah Penerimaan
        </button>
      </section>

      <section className="stats">
        <div className="stat-card">
          <span>Total Penerimaan</span>
          <h2>{totalPenerimaan.toLocaleString('id-ID')} <small>kg</small></h2>
          <p>Akumulasi penerimaan tercatat</p>
        </div>

        <div className="stat-card">
          <span>Jumlah Penerimaan</span>
          <h2>{receptions.length}</h2>
          <p>Detail penerimaan tercatat</p>
        </div>

        <div className="stat-card">
          <span>Distributor</span>
          <h2>{distributors.length}</h2>
          <p>Distributor terdaftar</p>
        </div>
      </section>

      <section className="table-section">
        <h2>Riwayat Penerimaan Pupuk</h2>
        <p>Data penerimaan diambil langsung dari PostgreSQL.</p>

        {loading ? (
          <p>Memuat data penerimaan...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>ID Penerimaan</th>
                <th>Distributor</th>
                <th>Gudang Tujuan</th>
                <th>Nama Pupuk</th>
                <th>Jumlah</th>
                <th>Tanggal</th>
                <th>Keterangan</th>
              </tr>
            </thead>

            <tbody>
              {receptions.length > 0 ? (
                receptions.map((item, index) => (
                  <tr key={`${item.id_penerimaan}-${item.id_produk}`}>
                    <td>{index + 1}</td>
                    <td>{item.id_penerimaan}</td>
                    <td>{item.nama_distributor}</td>
                    <td>{item.nama_gudang}</td>
                    <td>{item.nama_produk}</td>
                    <td>{item.jumlah} kg</td>
                    <td>
                      {item.tanggal_penerimaan
                        ? new Date(
                            item.tanggal_penerimaan
                          ).toLocaleDateString('id-ID')
                        : '-'}
                    </td>
                    <td>{item.keterangan || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-row">
                    Belum ada riwayat penerimaan pupuk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form
            className="modal-form"
            onSubmit={handleSubmit}
          >
            <h2>Tambah Penerimaan Pupuk</h2>

            <label>Nama Distributor</label>
            <select
              value={form.id_distributor}
              onChange={(event) =>
                setForm({
                  ...form,
                  id_distributor: event.target.value,
                })
              }
              required
            >
              <option value="">Pilih Distributor</option>
              {distributors.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Gudang Tujuan</label>
            <select
              value={form.id_gudang}
              onChange={(event) =>
                setForm({
                  ...form,
                  id_gudang: event.target.value,
                })
              }
              required
            >
              <option value="">Pilih Gudang</option>
              {warehouses.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Jenis Pupuk</label>
            <select
              value={form.id_produk}
              onChange={(event) =>
                setForm({
                  ...form,
                  id_produk: event.target.value,
                })
              }
              required
            >
              <option value="">Pilih Produk Pupuk</option>
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Jumlah Pupuk (kg)</label>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="Masukkan jumlah pupuk"
              value={form.jumlah}
              onChange={(event) =>
                setForm({
                  ...form,
                  jumlah: event.target.value,
                })
              }
              required
            />

            <label>Keterangan</label>
            <input
              type="text"
              placeholder="Contoh: Penerimaan pupuk dari distributor"
              value={form.keterangan}
              onChange={(event) =>
                setForm({
                  ...form,
                  keterangan: event.target.value,
                })
              }
            />

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? 'Menyimpan...' : 'Simpan Penerimaan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}


function TransferPage() {
  const [warehouses, setWarehouses] = useState([])
  const [kios, setKios] = useState([])
  const [products, setProducts] = useState([])
  const [transfers, setTransfers] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [form, setForm] = useState({
    id_produk: '',
    id_gudang_asal: '',
    id_kios_tujuan: '',
    jumlah: '',
    keterangan: '',
  })

  async function fetchTransferData() {
    try {
      setLoading(true)

      const [warehouseRes, kioskRes, productRes, transferRes] =
        await Promise.all([
          fetch('/api/gudang'),
          fetch('/api/kios'),
          fetch('/api/produk'),
          fetch('/api/perpindahan'),
        ])

      const results = await Promise.all([
        warehouseRes.json(),
        kioskRes.json(),
        productRes.json(),
        transferRes.json(),
      ])

      const responses = [
        warehouseRes,
        kioskRes,
        productRes,
        transferRes,
      ]

      responses.forEach((response, index) => {
        if (!response.ok || !results[index].success) {
          throw new Error(
            results[index].message || 'Gagal mengambil data pemindahan.'
          )
        }
      })

      setWarehouses(results[0].data || [])
      setKios(results[1].data || [])
      setProducts(results[2].data || [])
      setTransfers(results[3].data || [])

    } catch (error) {
      console.error('Pemindahan stok:', error)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransferData()
  }, [])

  function resetForm() {
    setForm({
      id_produk: '',
      id_gudang_asal: '',
      id_kios_tujuan: '',
      jumlah: '',
      keterangan: '',
    })
    setShowForm(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const jumlah = Number(form.jumlah)

    if (
      !form.id_produk ||
      !form.id_gudang_asal ||
      !form.id_kios_tujuan ||
      !Number.isInteger(jumlah) ||
      jumlah <= 0
    ) {
      alert('Lengkapi data pemindahan dengan benar.')
      return
    }

    try {
      setSaving(true)

      const response = await fetch('/api/perpindahan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_produk: Number(form.id_produk),
          id_gudang_asal: Number(form.id_gudang_asal),
          id_kios_tujuan: Number(form.id_kios_tujuan),
          jumlah,
          keterangan: form.keterangan,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal menyimpan pemindahan stok.'
        )
      }

      alert('Pemindahan stok berhasil!')

      resetForm()
      await fetchTransferData()

    } catch (error) {
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  const totalPemindahan = transfers.reduce(
    (total, item) => total + Number(item.jumlah || 0),
    0
  )

  return (
    <>
      <section className="page-toolbar">
        <div>
          <h2>Pemindahan Stok Pupuk</h2>
          <p>
            Kelola pemindahan persediaan pupuk dari gudang ke kios.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Tambah Pemindahan
        </button>
      </section>

      <section className="stats">
        <div className="stat-card">
          <span>Total Pemindahan</span>
          <h2>{totalPemindahan.toLocaleString('id-ID')} <small>kg</small></h2>
          <p>Akumulasi stok yang dipindahkan</p>
        </div>

        <div className="stat-card">
          <span>Jumlah Pemindahan</span>
          <h2>{transfers.length}</h2>
          <p>Riwayat pemindahan tercatat</p>
        </div>

        <div className="stat-card">
          <span>Gudang Terdaftar</span>
          <h2>{warehouses.length}</h2>
          <p>Lokasi gudang tersedia</p>
        </div>
      </section>

      <section className="table-section">
        <h2>Riwayat Pemindahan Stok</h2>
        <p>Data pemindahan diambil langsung dari PostgreSQL.</p>

        {loading ? (
          <p>Memuat data pemindahan...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>ID Pemindahan</th>
                <th>Nama Pupuk</th>
                <th>Gudang Asal</th>
                <th>Kios Tujuan</th>
                <th>Jumlah</th>
                <th>Tanggal</th>
                <th>Keterangan</th>
              </tr>
            </thead>

            <tbody>
              {transfers.length > 0 ? (
                transfers.map((item, index) => (
                  <tr key={item.id_perpindahan}>
                    <td>{index + 1}</td>
                    <td>{item.id_perpindahan}</td>
                    <td>{item.nama_produk}</td>
                    <td>{item.lokasi_asal || '-'}</td>
                    <td>{item.lokasi_tujuan || '-'}</td>
                    <td>{item.jumlah} kg</td>
                    <td>
                      {item.tanggal_perpindahan
                        ? new Date(
                            item.tanggal_perpindahan
                          ).toLocaleDateString('id-ID')
                        : '-'}
                    </td>
                    <td>{item.keterangan || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-row">
                    Belum ada riwayat pemindahan stok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal-form" onSubmit={handleSubmit}>
            <h2>Tambah Pemindahan Stok</h2>

            <label>Jenis Pupuk</label>
            <select
              value={form.id_produk}
              onChange={(event) =>
                setForm({
                  ...form,
                  id_produk: event.target.value,
                })
              }
              required
            >
              <option value="">Pilih Pupuk</option>
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Gudang Asal</label>
            <select
              value={form.id_gudang_asal}
              onChange={(event) =>
                setForm({
                  ...form,
                  id_gudang_asal: event.target.value,
                })
              }
              required
            >
              <option value="">Pilih Gudang Asal</option>
              {warehouses.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Kios Tujuan</label>
            <select
              value={form.id_kios_tujuan}
              onChange={(event) =>
                setForm({
                  ...form,
                  id_kios_tujuan: event.target.value,
                })
              }
              required
            >
              <option value="">Pilih Kios Tujuan</option>
              {kios.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Jumlah Pemindahan (kg)</label>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="Masukkan jumlah pupuk"
              value={form.jumlah}
              onChange={(event) =>
                setForm({
                  ...form,
                  jumlah: event.target.value,
                })
              }
              required
            />

            <label>Keterangan</label>
            <input
              type="text"
              placeholder="Keterangan pemindahan stok"
              value={form.keterangan}
              onChange={(event) =>
                setForm({
                  ...form,
                  keterangan: event.target.value,
                })
              }
            />

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? 'Memproses...' : 'Simpan Pemindahan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

// ======================================
// APLIKASI UTAMA
// ======================================

function App() {
  const [activeMenu, setActiveMenu] = useState('Dashboard')

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🌱 PupukTani</h2>
        <p className="menu-title">MENU UTAMA</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activeMenu === item ? 'active' : ''}
              onClick={() => setActiveMenu(item)}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="header">
          <div>
            <h1>{activeMenu}</h1>
            <p>Sistem Informasi Manajemen Inventori Pupuk</p>
          </div>

          <div className="profile">Admin Gudang</div>
        </header>

        {activeMenu === 'Dashboard' && <Dashboard />}

        {activeMenu === 'Data Pupuk' && <FertilizerPage />}

        {activeMenu === 'Data Gudang' && <WarehousePage />}
        
        {activeMenu === 'Penerimaan Pupuk' && <ReceptionPage />}

        {activeMenu === 'Pemindahan Stok' && <TransferPage />}

        {activeMenu === 'Data Kios' && <KioskPage />}

        {activeMenu === 'Alokasi Pupuk' && <AllocationPage />}

        {activeMenu === 'Transaksi Penjualan' && <TransactionPage />}
        {activeMenu === 'Laporan Distribusi' && <ReportPage />}
        {![
          'Dashboard',
          'Data Pupuk',
          'Data Gudang',
          'Penerimaan Pupuk',
          'Pemindahan Stok',
          'Data Kios',
          'Alokasi Pupuk',
          'Transaksi Penjualan',
          'Laporan Distribusi',
        ].includes(activeMenu) && ( 
          <EmptyPage title={activeMenu} />
        )}
      </main>
    </div>
  )
}

export default App
