import { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import FormField, { inputClass } from '../components/common/FormField';
import { useToast } from '../components/common/Toast';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../services/authService';
import { Settings, User, Lock, Shield, LogOut, Copy, CheckCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DEMO_ACCOUNTS = [
  { email: 'fleet.manager@example.com', password: 'Hackathon123!', role: 'Fleet Manager', color: 'text-purple-700 bg-purple-50' },
  { email: 'dispatcher@example.com', password: 'Hackathon123!', role: 'Dispatcher', color: 'text-indigo-700 bg-indigo-50' },
  { email: 'safety.officer@example.com', password: 'Hackathon123!', role: 'Safety Officer', color: 'text-blue-700 bg-blue-50' },
  { email: 'financial.analyst@example.com', password: 'Hackathon123!', role: 'Financial Analyst', color: 'text-green-700 bg-green-50' },
];

const RBAC = [
  { role: 'Fleet Manager', permissions: ['View/Add/Edit/Delete Vehicles', 'View Trips', 'View Reports', 'View Vehicle Costs'] },
  { role: 'Dispatcher', permissions: ['View Vehicles', 'Create/Dispatch/Complete/Cancel Trips', 'View Dispatch-Eligible Resources'] },
  { role: 'Safety Officer', permissions: ['View Vehicles', 'View Drivers', 'Add/Edit/Archive Drivers'] },
  { role: 'Financial Analyst', permissions: ['View Vehicles', 'View Vehicle Cost Summaries', 'View Reports'] },
];

export default function SettingsPage() {
  const toast = useToast();
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');

  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(null);

  const handleChangePw = async () => {
    if (!pwForm.current || !pwForm.newPw || !pwForm.confirm) {
      toast.error('All password fields are required.');
      return;
    }
    if (pwForm.newPw !== pwForm.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    if (pwForm.newPw.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    toast.success('Password updated successfully.');
    setPwForm({ current: '', newPw: '', confirm: '' });
    setSaving(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const copyToClipboard = async (text, key) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Lock },
    { id: 'rbac', label: 'Permissions', icon: Shield },
    { id: 'accounts', label: 'Demo Accounts', icon: Settings },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        {/* Header */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-slate-700 to-slate-900 rounded-xl flex items-center justify-center text-white shadow-md">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Settings</h1>
              <p className="text-sm text-slate-500 mt-0.5">Manage your profile and preferences</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1 bg-white rounded-xl border border-slate-200/80 shadow-xs p-1.5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-purple-200">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{user?.name || 'TransitOps User'}</h2>
                <p className="text-sm text-slate-500">{user?.email}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-semibold">
                  {user?.role || 'Employee'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Full Name</p>
                <p className="text-sm font-semibold text-slate-800">{user?.name || '—'}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Email</p>
                <p className="text-sm font-semibold text-slate-800">{user?.email || '—'}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Role</p>
                <p className="text-sm font-semibold text-slate-800">{user?.role || '—'}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">System Role</p>
                <p className="text-sm font-semibold text-slate-800">{role || '—'}</p>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Password Tab */}
        {activeTab === 'password' && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Change Password</h2>
            <FormField label="Current Password" id="pwcurrent">
              <div className="relative">
                <input id="pwcurrent" type={showPw ? 'text' : 'password'} value={pwForm.current}
                  onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
                  placeholder="Your current password" className={inputClass} />
                <button type="button" onClick={() => setShowPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>
            <FormField label="New Password" id="pwnew">
              <input id="pwnew" type="password" value={pwForm.newPw}
                onChange={(e) => setPwForm((p) => ({ ...p, newPw: e.target.value }))}
                placeholder="Minimum 8 characters" className={inputClass} />
            </FormField>
            <FormField label="Confirm New Password" id="pwconfirm">
              <input id="pwconfirm" type="password" value={pwForm.confirm}
                onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
                placeholder="Repeat new password" className={inputClass} />
            </FormField>
            <button onClick={handleChangePw} disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-slate-700 to-slate-900 hover:from-slate-800 hover:to-black rounded-xl shadow-sm disabled:opacity-60 transition-all">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <Lock className="h-4 w-4" />
              Update Password
            </button>
          </div>
        )}

        {/* RBAC Tab */}
        {activeTab === 'rbac' && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Role-Based Permissions</h2>
            <div className="space-y-3">
              {RBAC.map((r) => (
                <div key={r.role} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-sm font-bold text-slate-800 mb-2">{r.role}</p>
                  <div className="flex flex-wrap gap-2">
                    {r.permissions.map((p) => (
                      <span key={p} className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-slate-200 text-slate-600">{p}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Demo Accounts Tab */}
        {activeTab === 'accounts' && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <div>
              <h2 className="font-bold text-slate-900">Demo Accounts</h2>
              <p className="text-sm text-slate-500 mt-0.5">These accounts are pre-configured for hackathon demonstration.</p>
            </div>
            <div className="space-y-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <div key={acc.email} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${acc.color}`}>{acc.role}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800">{acc.email}</p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">{acc.password}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(acc.email, acc.email)}
                      className="p-2 rounded-lg text-slate-400 hover:text-purple-700 hover:bg-purple-50 transition-colors shrink-0"
                      title="Copy email"
                    >
                      {copied === acc.email ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
