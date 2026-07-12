import { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Modal from '../components/common/Modal';
import FormField, { inputClass } from '../components/common/FormField';
import { useToast } from '../components/common/Toast';
import { DollarSign, Plus, Fuel, Receipt, Search, Loader2, TrendingUp, TrendingDown } from 'lucide-react';

const EXPENSE_TYPES = ['TOLL', 'MAINTENANCE', 'PARKING', 'PERMIT', 'OTHER'];
const MOCK_EXPENSES = [
  { id: 1, type: 'TOLL', vehicle: 'Volvo FH16 (KA-01-F-1234)', amount: 1200, description: 'NH48 Toll – Pune', date: '2026-01-10' },
  { id: 2, type: 'PARKING', vehicle: 'Scania R500 (KA-01-G-5678)', amount: 500, description: 'Overnight parking – Nagpur', date: '2026-01-09' },
  { id: 3, type: 'PERMIT', vehicle: 'MAN TGX (KA-01-H-9012)', amount: 8000, description: 'Annual state permit renewal', date: '2025-12-30' },
  { id: 4, type: 'OTHER', vehicle: 'Mercedes Actros (KA-01-J-3456)', amount: 3500, description: 'Driver food allowance – 7 days', date: '2026-01-05' },
];

const MOCK_FUEL = [
  { id: 1, vehicle: 'Volvo FH16 (KA-01-F-1234)', liters: 120, cost: 10800, odometerReading: 47200, date: '2026-01-11' },
  { id: 2, vehicle: 'Scania R500 (KA-01-G-5678)', liters: 90, cost: 8100, odometerReading: 33500, date: '2026-01-09' },
  { id: 3, vehicle: 'MAN TGX (KA-01-H-9012)', liters: 150, cost: 13500, odometerReading: 62000, date: '2026-01-07' },
];

const EXPENSE_COLORS = {
  TOLL: 'bg-blue-50 text-blue-700',
  MAINTENANCE: 'bg-amber-50 text-amber-700',
  PARKING: 'bg-purple-50 text-purple-700',
  PERMIT: 'bg-green-50 text-green-700',
  OTHER: 'bg-slate-100 text-slate-600',
};

export default function ExpensesPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('expenses');
  const [expenses, setExpenses] = useState(MOCK_EXPENSES);
  const [fuel, setFuel] = useState(MOCK_FUEL);
  const [search, setSearch] = useState('');
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [fuelModalOpen, setFuelModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [expenseForm, setExpenseForm] = useState({ type: '', vehicle: '', amount: '', description: '', date: '' });
  const [fuelForm, setFuelForm] = useState({ vehicle: '', liters: '', cost: '', odometerReading: '', date: '' });

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalFuel = fuel.reduce((sum, f) => sum + f.cost, 0);

  const filteredExpenses = expenses.filter((e) =>
    !search || e.vehicle.toLowerCase().includes(search.toLowerCase()) || e.type.toLowerCase().includes(search.toLowerCase())
  );
  const filteredFuel = fuel.filter((f) =>
    !search || f.vehicle.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddExpense = async () => {
    if (!expenseForm.type || !expenseForm.vehicle || !expenseForm.amount) {
      toast.error('Type, vehicle, and amount are required.');
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    setExpenses((p) => [{
      id: Date.now(),
      type: expenseForm.type,
      vehicle: expenseForm.vehicle,
      amount: Number(expenseForm.amount),
      description: expenseForm.description,
      date: expenseForm.date || new Date().toISOString().split('T')[0],
    }, ...p]);
    toast.success('Expense logged successfully.');
    setExpenseModalOpen(false);
    setExpenseForm({ type: '', vehicle: '', amount: '', description: '', date: '' });
    setSaving(false);
  };

  const handleAddFuel = async () => {
    if (!fuelForm.vehicle || !fuelForm.liters || !fuelForm.cost) {
      toast.error('Vehicle, liters, and cost are required.');
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    setFuel((p) => [{
      id: Date.now(),
      vehicle: fuelForm.vehicle,
      liters: Number(fuelForm.liters),
      cost: Number(fuelForm.cost),
      odometerReading: fuelForm.odometerReading ? Number(fuelForm.odometerReading) : null,
      date: fuelForm.date || new Date().toISOString().split('T')[0],
    }, ...p]);
    toast.success('Fuel log added successfully.');
    setFuelModalOpen(false);
    setFuelForm({ vehicle: '', liters: '', cost: '', odometerReading: '', date: '' });
    setSaving(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-purple-200">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Fuel & Expense Logs</h1>
              <p className="text-sm text-slate-500 mt-0.5">Track all vehicle-related operational costs</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFuelModalOpen(true)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-4 py-2.5 rounded-lg shadow-sm hover:scale-[1.01] active:scale-95 transition-all"
            >
              <Fuel className="h-4 w-4" />
              Log Fuel
            </button>
            <button
              onClick={() => setExpenseModalOpen(true)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-4 py-2.5 rounded-lg shadow-sm hover:scale-[1.01] active:scale-95 transition-all"
            >
              <Plus className="h-4 w-4" />
              Add Expense
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Total Expenses</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">₹{totalExpenses.toLocaleString()}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-300" />
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Total Fuel Cost</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">₹{totalFuel.toLocaleString()}</p>
              </div>
              <Fuel className="h-8 w-8 text-blue-300" />
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Total Operational Cost</p>
                <p className="text-2xl font-bold text-rose-600 mt-1">₹{(totalExpenses + totalFuel).toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-rose-300" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-slate-200/80 shadow-xs p-1.5 w-fit">
          {[['expenses', Receipt, 'Expenses'], ['fuel', Fuel, 'Fuel Logs']].map(([id, Icon, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === id ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by vehicle or type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all shadow-xs"
          />
        </div>

        {/* Expenses Table */}
        {activeTab === 'expenses' && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Type</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Vehicle</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Description</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Amount</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((e) => (
                    <tr key={e.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${EXPENSE_COLORS[e.type] || 'bg-slate-100 text-slate-600'}`}>{e.type}</span>
                      </td>
                      <td className="px-4 py-4 text-slate-600 text-xs">{e.vehicle}</td>
                      <td className="px-4 py-4 text-slate-500 text-xs">{e.description || '—'}</td>
                      <td className="px-4 py-4 font-semibold text-slate-800">₹{e.amount.toLocaleString()}</td>
                      <td className="px-4 py-4 text-slate-500 text-xs">{e.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Fuel Table */}
        {activeTab === 'fuel' && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Vehicle</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Liters</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Cost</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Rate/Liter</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Odometer</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFuel.map((f) => (
                    <tr key={f.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4 text-slate-700 text-xs font-medium">{f.vehicle}</td>
                      <td className="px-4 py-4 text-slate-700">{f.liters} L</td>
                      <td className="px-4 py-4 font-semibold text-slate-800">₹{f.cost.toLocaleString()}</td>
                      <td className="px-4 py-4 text-slate-500">₹{(f.cost / f.liters).toFixed(2)}</td>
                      <td className="px-4 py-4 text-slate-500">{f.odometerReading ? `${f.odometerReading.toLocaleString()} km` : '—'}</td>
                      <td className="px-4 py-4 text-slate-500 text-xs">{f.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Expense Modal */}
      <Modal isOpen={expenseModalOpen} onClose={() => !saving && setExpenseModalOpen(false)} title="Log Expense" size="sm"
        footer={
          <>
            <button onClick={() => setExpenseModalOpen(false)} disabled={saving} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50">Cancel</button>
            <button onClick={handleAddExpense} disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Expense Type" id="etype" required>
            <select id="etype" value={expenseForm.type} onChange={(e) => setExpenseForm((p) => ({ ...p, type: e.target.value }))} className={inputClass}>
              <option value="">Select type</option>
              {EXPENSE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Vehicle" id="evehicle" required>
            <input id="evehicle" value={expenseForm.vehicle} onChange={(e) => setExpenseForm((p) => ({ ...p, vehicle: e.target.value }))} placeholder="Vehicle name" className={inputClass} />
          </FormField>
          <FormField label="Amount (₹)" id="eamount" required>
            <input id="eamount" type="number" min="0" value={expenseForm.amount} onChange={(e) => setExpenseForm((p) => ({ ...p, amount: e.target.value }))} placeholder="e.g. 1500" className={inputClass} />
          </FormField>
          <FormField label="Description" id="edesc">
            <input id="edesc" value={expenseForm.description} onChange={(e) => setExpenseForm((p) => ({ ...p, description: e.target.value }))} placeholder="Optional description" className={inputClass} />
          </FormField>
          <FormField label="Date" id="edate">
            <input id="edate" type="date" value={expenseForm.date} onChange={(e) => setExpenseForm((p) => ({ ...p, date: e.target.value }))} className={inputClass} />
          </FormField>
        </div>
      </Modal>

      {/* Fuel Modal */}
      <Modal isOpen={fuelModalOpen} onClose={() => !saving && setFuelModalOpen(false)} title="Log Fuel Fill-Up" size="sm"
        footer={
          <>
            <button onClick={() => setFuelModalOpen(false)} disabled={saving} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50">Cancel</button>
            <button onClick={handleAddFuel} disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Vehicle" id="fvehicle" required>
            <input id="fvehicle" value={fuelForm.vehicle} onChange={(e) => setFuelForm((p) => ({ ...p, vehicle: e.target.value }))} placeholder="e.g. Volvo FH16 (KA-01-F-1234)" className={inputClass} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Liters" id="fliters" required>
              <input id="fliters" type="number" min="0" value={fuelForm.liters} onChange={(e) => setFuelForm((p) => ({ ...p, liters: e.target.value }))} placeholder="e.g. 120" className={inputClass} />
            </FormField>
            <FormField label="Total Cost (₹)" id="fcost" required>
              <input id="fcost" type="number" min="0" value={fuelForm.cost} onChange={(e) => setFuelForm((p) => ({ ...p, cost: e.target.value }))} placeholder="e.g. 10800" className={inputClass} />
            </FormField>
          </div>
          <FormField label="Odometer Reading (km)" id="fodo">
            <input id="fodo" type="number" min="0" value={fuelForm.odometerReading} onChange={(e) => setFuelForm((p) => ({ ...p, odometerReading: e.target.value }))} placeholder="e.g. 47200" className={inputClass} />
          </FormField>
          <FormField label="Date" id="fdate">
            <input id="fdate" type="date" value={fuelForm.date} onChange={(e) => setFuelForm((p) => ({ ...p, date: e.target.value }))} className={inputClass} />
          </FormField>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
