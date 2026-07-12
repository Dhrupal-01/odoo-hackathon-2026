import React, { useState, useEffect } from 'react';
import { fetchFuelLogs, createFuelLog, fetchExpenses, createExpense } from '../services/fuelExpenseService';
import { fetchVehicles } from '../services/vehicleService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import { Plus, Fuel, Receipt } from 'lucide-react';

export default function FuelExpenses() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('fuel');
  const [fuelModal, setFuelModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fuelForm, setFuelForm] = useState({ vehicleId: '', liters: '', cost: '', odometerReading: '', date: new Date().toISOString().slice(0, 10) });
  const [expenseForm, setExpenseForm] = useState({ vehicleId: '', type: 'TOLL', amount: '', description: '', date: new Date().toISOString().slice(0, 10) });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [fRes, eRes, vRes] = await Promise.all([
      fetchFuelLogs(),
      fetchExpenses(),
      fetchVehicles()
    ]);
    if (fRes.success) setFuelLogs(fRes.data);
    if (eRes.success) setExpenses(eRes.data);
    if (vRes.success) setVehicles(vRes.data);
    setLoading(false);
  }

  async function handleAddFuel(e) {
    e.preventDefault();
    setSubmitting(true);
    const res = await createFuelLog({
      vehicleId: Number(fuelForm.vehicleId),
      liters: Number(fuelForm.liters),
      cost: Number(fuelForm.cost),
      odometerReading: fuelForm.odometerReading ? Number(fuelForm.odometerReading) : undefined,
      date: fuelForm.date
    });
    if (res.success) {
      toast.success('Fuel log added');
      setFuelModal(false);
      loadData();
    } else {
      toast.error(res.message);
    }
    setSubmitting(false);
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    setSubmitting(true);
    const res = await createExpense({
      vehicleId: Number(expenseForm.vehicleId),
      type: expenseForm.type,
      amount: Number(expenseForm.amount),
      description: expenseForm.description,
      date: expenseForm.date
    });
    if (res.success) {
      toast.success('Expense added');
      setExpenseModal(false);
      loadData();
    } else {
      toast.error(res.message);
    }
    setSubmitting(false);
  }

  const totalFuelCost = fuelLogs.reduce((s, f) => s + Number(f.cost), 0);
  const totalExpenseAmount = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalLiters = fuelLogs.reduce((s, f) => s + Number(f.liters), 0);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Fuel & Expenses</h1>
          <p className="text-sm text-text-secondary mt-0.5">Track fuel consumption and operational expenses</p>
        </div>
        <div className="flex gap-2">
          {hasRole('FLEET_MANAGER', 'DISPATCHER') && (
            <button onClick={() => { setFuelForm({ vehicleId: '', liters: '', cost: '', odometerReading: '', date: new Date().toISOString().slice(0, 10) }); setFuelModal(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors">
              <Fuel className="w-4 h-4" /> Log Fuel
            </button>
          )}
          {hasRole('FLEET_MANAGER', 'FINANCIAL_ANALYST') && (
            <button onClick={() => { setExpenseForm({ vehicleId: '', type: 'TOLL', amount: '', description: '', date: new Date().toISOString().slice(0, 10) }); setExpenseModal(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-surface border border-border text-text-primary rounded-lg text-sm font-semibold hover:bg-surface-secondary transition-colors">
              <Receipt className="w-4 h-4" /> Add Expense
            </button>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Total Fuel Cost</p>
          <p className="text-xl font-bold text-text-primary mt-1">₹{totalFuelCost.toLocaleString()}</p>
          <p className="text-xs text-text-muted mt-0.5">{totalLiters.toLocaleString()} liters</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Total Other Expenses</p>
          <p className="text-xl font-bold text-text-primary mt-1">₹{totalExpenseAmount.toLocaleString()}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Total Operational Cost</p>
          <p className="text-xl font-bold text-primary mt-1">₹{(totalFuelCost + totalExpenseAmount).toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-secondary rounded-lg p-1 w-fit">
        <button onClick={() => setTab('fuel')}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${tab === 'fuel' ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}>
          Fuel Logs ({fuelLogs.length})
        </button>
        <button onClick={() => setTab('expenses')}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${tab === 'expenses' ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}>
          Expenses ({expenses.length})
        </button>
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tab === 'fuel' ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Liters</th>
                  <th>Cost (₹)</th>
                  <th>Odometer</th>
                  <th>Date</th>
                  <th>Trip</th>
                </tr>
              </thead>
              <tbody>
                {fuelLogs.map(f => (
                  <tr key={f.id}>
                    <td className="font-medium">{f.vehicle?.name || '—'}</td>
                    <td>{Number(f.liters)}</td>
                    <td>₹{Number(f.cost).toLocaleString()}</td>
                    <td className="text-text-secondary">{f.odometerReading ? Number(f.odometerReading).toLocaleString() : '—'}</td>
                    <td className="text-xs text-text-secondary">{new Date(f.date).toLocaleDateString()}</td>
                    <td className="font-mono text-xs">{f.trip?.tripNumber || '—'}</td>
                  </tr>
                ))}
                {fuelLogs.length === 0 && (
                  <tr><td colSpan="6" className="text-center text-text-muted py-12">No fuel logs</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>Amount (₹)</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Trip</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map(e => (
                  <tr key={e.id}>
                    <td className="font-medium">{e.vehicle?.name || '—'}</td>
                    <td><span className="px-2 py-0.5 rounded text-xs font-semibold bg-surface-secondary text-text-secondary">{e.type}</span></td>
                    <td>₹{Number(e.amount).toLocaleString()}</td>
                    <td className="text-text-secondary text-xs">{e.description || '—'}</td>
                    <td className="text-xs text-text-secondary">{new Date(e.date).toLocaleDateString()}</td>
                    <td className="font-mono text-xs">{e.trip?.tripNumber || '—'}</td>
                  </tr>
                ))}
                {expenses.length === 0 && (
                  <tr><td colSpan="6" className="text-center text-text-muted py-12">No expenses</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Fuel Log Modal */}
      <Modal isOpen={fuelModal} onClose={() => setFuelModal(false)} title="Log Fuel">
        <form onSubmit={handleAddFuel} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Vehicle</label>
              <select value={fuelForm.vehicleId} onChange={e => setFuelForm(f => ({ ...f, vehicleId: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="">Select vehicle...</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name} ({v.registrationNumber})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Liters</label>
              <input type="number" step="0.01" value={fuelForm.liters} onChange={e => setFuelForm(f => ({ ...f, liters: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Cost (₹)</label>
              <input type="number" step="0.01" value={fuelForm.cost} onChange={e => setFuelForm(f => ({ ...f, cost: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Odometer Reading</label>
              <input type="number" value={fuelForm.odometerReading} onChange={e => setFuelForm(f => ({ ...f, odometerReading: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Date</label>
              <input type="date" value={fuelForm.date} onChange={e => setFuelForm(f => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setFuelModal(false)} className="px-4 py-2 text-sm font-medium text-text-secondary border border-border rounded-lg hover:bg-surface-secondary transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-6 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Expense Modal */}
      <Modal isOpen={expenseModal} onClose={() => setExpenseModal(false)} title="Add Expense">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Vehicle</label>
              <select value={expenseForm.vehicleId} onChange={e => setExpenseForm(f => ({ ...f, vehicleId: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="">Select vehicle...</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name} ({v.registrationNumber})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Type</label>
              <select value={expenseForm.type} onChange={e => setExpenseForm(f => ({ ...f, type: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="TOLL">Toll</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="PARKING">Parking</option>
                <option value="PERMIT">Permit</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Amount (₹)</label>
              <input type="number" step="0.01" value={expenseForm.amount} onChange={e => setExpenseForm(f => ({ ...f, amount: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Description</label>
              <input value={expenseForm.description} onChange={e => setExpenseForm(f => ({ ...f, description: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Date</label>
              <input type="date" value={expenseForm.date} onChange={e => setExpenseForm(f => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setExpenseModal(false)} className="px-4 py-2 text-sm font-medium text-text-secondary border border-border rounded-lg hover:bg-surface-secondary transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-6 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
