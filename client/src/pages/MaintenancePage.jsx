import { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import FormField, { inputClass } from '../components/common/FormField';
import { useToast } from '../components/common/Toast';
import { Wrench, Plus, CheckCircle2, Clock, AlertTriangle, Loader2, Search } from 'lucide-react';

// Maintenance uses vehicle detail endpoint for real data.
// For the hackathon, we also allow local CRUD on top of seeded data.
const MOCK_RECORDS = [
  { id: 1, vehicle: 'Volvo FH16 (KA-01-F-1234)', type: 'Engine Service', description: 'Full engine overhaul and oil change', cost: 45000, status: 'COMPLETED', startDate: '2025-11-10', completionDate: '2025-11-12' },
  { id: 2, vehicle: 'Scania R500 (KA-01-G-5678)', type: 'Brake Repair', description: 'Front brake pads and disc replacement', cost: 12000, status: 'ACTIVE', startDate: '2026-01-05', completionDate: null },
  { id: 3, vehicle: 'MAN TGX (KA-01-H-9012)', type: 'Tire Replacement', description: 'All 6 tires replaced', cost: 35000, status: 'COMPLETED', startDate: '2025-12-20', completionDate: '2025-12-21' },
  { id: 4, vehicle: 'Mercedes Actros (KA-01-J-3456)', type: 'Electrical Fault', description: 'Wiring harness replaced due to short circuit', cost: 22000, status: 'ACTIVE', startDate: '2026-01-08', completionDate: null },
  { id: 5, vehicle: 'Volvo FH16 (KA-01-F-1234)', type: 'AC Repair', description: 'Compressor and refrigerant replacement', cost: 8500, status: 'COMPLETED', startDate: '2026-01-02', completionDate: '2026-01-03' },
];

const MAINTENANCE_TYPES = ['Engine Service', 'Brake Repair', 'Tire Replacement', 'Electrical Fault', 'AC Repair', 'Transmission Service', 'Body Work', 'Other'];

export default function MaintenancePage() {
  const toast = useToast();
  const [records, setRecords] = useState(MOCK_RECORDS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ vehicle: '', type: '', description: '', cost: '', startDate: '', status: 'ACTIVE' });

  const filtered = records.filter((r) => {
    const matchSearch = !search || r.vehicle.toLowerCase().includes(search.toLowerCase()) || r.type.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const activeCount = records.filter((r) => r.status === 'ACTIVE').length;
  const totalCost = records.reduce((sum, r) => sum + r.cost, 0);

  const handleSave = async () => {
    if (!form.vehicle.trim() || !form.type || !form.cost) {
      toast.error('Vehicle, type, and cost are required.');
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    const newRecord = {
      id: Date.now(),
      vehicle: form.vehicle,
      type: form.type,
      description: form.description,
      cost: Number(form.cost),
      status: 'ACTIVE',
      startDate: form.startDate || new Date().toISOString().split('T')[0],
      completionDate: null,
    };
    setRecords((p) => [newRecord, ...p]);
    toast.success('Maintenance record created.');
    setModalOpen(false);
    setForm({ vehicle: '', type: '', description: '', cost: '', startDate: '', status: 'ACTIVE' });
    setSaving(false);
  };

  const handleComplete = (id) => {
    setRecords((p) => p.map((r) => r.id === id ? { ...r, status: 'COMPLETED', completionDate: new Date().toISOString().split('T')[0] } : r));
    toast.success('Maintenance marked as completed. Vehicle is now available.');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-purple-200">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Maintenance Schedule</h1>
              <p className="text-sm text-slate-500 mt-0.5">{activeCount} active maintenance jobs</p>
            </div>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md hover:scale-[1.01] transition-all"
          >
            <Plus className="h-4 w-4" />
            Log Maintenance
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Records', value: records.length, icon: Wrench, color: 'text-slate-700', bg: 'bg-slate-50' },
            { label: 'Active Jobs', value: activeCount, icon: Clock, color: 'text-purple-700', bg: 'bg-purple-50' },
            { label: 'Total Cost', value: `₹${totalCost.toLocaleString()}`, icon: AlertTriangle, color: 'text-rose-700', bg: 'bg-rose-50' },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} border border-slate-200/80 rounded-xl p-5 shadow-xs`}>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input type="text" placeholder="Search vehicle or maintenance type..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all" />
          </div>
          <div className="flex gap-2">
            {['', 'ACTIVE', 'COMPLETED'].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${statusFilter === s ? 'bg-purple-600 text-white border-purple-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >{s || 'All'}</button>
            ))}
          </div>
        </div>

        {/* Records Table */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Vehicle</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Description</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Cost</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Start Date</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-16 text-slate-400">
                    <Wrench className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p>No maintenance records found</p>
                  </td></tr>
                ) : filtered.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4 font-medium text-slate-800 text-xs">{r.vehicle}</td>
                    <td className="px-4 py-4 text-slate-700 font-medium">{r.type}</td>
                    <td className="px-4 py-4 text-slate-500 text-xs max-w-[200px] truncate">{r.description || '—'}</td>
                    <td className="px-4 py-4 text-slate-700 font-semibold">₹{r.cost.toLocaleString()}</td>
                    <td className="px-4 py-4 text-slate-500 text-xs">{r.startDate}</td>
                    <td className="px-4 py-4"><Badge status={r.status} /></td>
                    <td className="px-4 py-4 text-right">
                      {r.status === 'ACTIVE' && (
                        <button onClick={() => handleComplete(r.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Log Maintenance Modal */}
      <Modal isOpen={modalOpen} onClose={() => !saving && setModalOpen(false)} title="Log Maintenance" size="md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} disabled={saving} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-lg disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Log Record
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Vehicle" id="mvehicle" required>
            <input id="mvehicle" value={form.vehicle} onChange={(e) => setForm((p) => ({ ...p, vehicle: e.target.value }))} placeholder="e.g. Volvo FH16 (KA-01-F-1234)" className={inputClass} />
          </FormField>
          <FormField label="Maintenance Type" id="mtype" required>
            <select id="mtype" value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} className={inputClass}>
              <option value="">Select type</option>
              {MAINTENANCE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Description" id="mdesc">
            <textarea id="mdesc" rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Describe the maintenance work..." className={inputClass} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Cost (₹)" id="mcost" required>
              <input id="mcost" type="number" min="0" value={form.cost} onChange={(e) => setForm((p) => ({ ...p, cost: e.target.value }))} placeholder="e.g. 15000" className={inputClass} />
            </FormField>
            <FormField label="Start Date" id="mdate">
              <input id="mdate" type="date" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} className={inputClass} />
            </FormField>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
