import { useState, useEffect } from 'react'
import { adminAPI } from '../../api/services'
import { toast } from 'react-toastify'
import { getErrorMessage } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { Plus } from 'lucide-react'

const INIT = { name: '', code: '', address: '', contactEmail: '', contactPhone: '' }

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(INIT)
  const [submitting, setSubmitting] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = () => {
    setLoading(true)
    adminAPI.getCompanies().then(r => setCompanies(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(INIT); setEditId(null); setModalOpen(true) }
  const openEdit = (c) => { setForm({ name: c.companyName, code: c.companyCode, address: c.address || '', contactEmail: c.contactEmail || '', contactPhone: c.contactPhone || '' }); setEditId(c.id); setModalOpen(true) }

  const submit = async () => {
    if (!form.name || !form.code) { toast.error('Name and Code are required'); return }
    setSubmitting(true)
    try {
      const payload = { companyName: form.name, companyCode: form.code, address: form.address, contactEmail: form.contactEmail, contactPhone: form.contactPhone }
      if (editId) await adminAPI.updateCompany(editId, payload)
      else await adminAPI.createCompany(payload)
      toast.success(editId ? 'Company updated!' : 'Company created!')
      setModalOpen(false)
      load()
    } catch (err) { toast.error(getErrorMessage(err)) }
    finally { setSubmitting(false) }
  }

  const columns = [
    { key: 'companyName', label: 'Company Name' },
    { key: 'companyCode', label: 'Code', render: v => <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">{v}</span> },
    { key: 'contactEmail', label: 'Email' },
    { key: 'contactPhone', label: 'Phone' },
    { key: 'isActive', label: 'Status', render: v => <span className={v ? 'badge-green' : 'badge-gray'}>{v ? 'Active' : 'Inactive'}</span> },
    { key: '_edit', label: '', render: (_, row) => <button onClick={(e) => { e.stopPropagation(); openEdit(row) }} className="btn-ghost py-1 px-2 text-xs">Edit</button> }
  ]

  return (
    <div className="animate-fade-in">
      <PageHeader title="Companies" subtitle="Manage dairy companies"
        action={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Company</button>} />
      <div className="card p-5">
        <DataTable columns={columns} data={companies} loading={loading} emptyText="No companies yet" />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Company' : 'Add Company'}>
        <div className="space-y-3">
          {[
            { key: 'name', label: 'Company Name', req: true, placeholder: 'e.g. Amul Dairy' },
            { key: 'code', label: 'Company Code', req: true, placeholder: 'e.g. AMUL' },
            { key: 'contactEmail', label: 'Contact Email', placeholder: 'admin@company.com' },
            { key: 'contactPhone', label: 'Contact Phone', placeholder: '10-digit phone' },
            { key: 'address', label: 'Address', placeholder: 'Company address' },
          ].map(({ key, label, req, placeholder }) => (
            <div key={key}>
              <label className="label">{label}{req && <span className="text-red-500 ml-1">*</span>}</label>
              <input type="text" className="input-field" placeholder={placeholder}
                value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={submit} disabled={submitting} className="btn-primary flex-1">{submitting ? 'Saving...' : 'Save'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
