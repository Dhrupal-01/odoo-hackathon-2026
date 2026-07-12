import { Activity, Truck, MapPin, Users, BarChart3, Shield, Zap } from 'lucide-react';

const features = [
  { icon: Truck,     label: 'Fleet Management',     desc: 'Real-time vehicle tracking and status' },
  { icon: Users,     label: 'Driver Operations',     desc: 'Manage drivers, schedules & performance' },
  { icon: MapPin,    label: 'Live Dispatch',          desc: 'Smart trip routing and live monitoring' },
  { icon: BarChart3, label: 'Analytics & Reports',    desc: 'Operational insights at a glance' },
  { icon: Shield,    label: 'Maintenance Alerts',     desc: 'Preventive maintenance scheduling' },
  { icon: Zap,       label: 'Fuel & Expense Logs',   desc: 'Track and optimise operational costs' },
];

const DEMO_ACCOUNTS = [
  { name: 'Fleet Manager', email: 'fleet.manager@example.com' },
  { name: 'Dispatcher', email: 'dispatcher@example.com' },
  { name: 'Safety Officer', email: 'safety.officer@example.com' },
  { name: 'Financial Analyst', email: 'financial.analyst@example.com' },
];

export default function BrandingPanel({ onSelectAccount }) {
  return (
    <div className="flex flex-col h-full w-full max-w-lg mx-auto py-12 px-4 select-none">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-200">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <div>
          <span className="text-2xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">TransitOps</span>
          <p className="text-xs text-slate-500 font-medium -mt-0.5">Smart Transport Operations Platform</p>
        </div>
      </div>

      {/* Tagline */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
          Manage your fleet<br />
          <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">from one place.</span>
        </h1>
        <p className="text-slate-500 text-sm leading-relaxed">
          A modern enterprise platform for vehicles, drivers, dispatch, maintenance, expenses and analytics — all in one powerful hub.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-8">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => onSelectAccount?.({ ...account, password: 'Hackathon123!' })}
            className="text-left p-4 rounded-xl border border-slate-200 bg-white/70 hover:bg-white hover:border-purple-300 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
          >
            <p className="text-sm font-bold text-slate-800">{account.name}</p>
            <p className="mt-1 text-xs text-slate-500 truncate">{account.email}</p>
          </button>
        ))}
      </div>

      {/* Feature list */}
      <div className="grid grid-cols-1 gap-3 hidden xl:grid">
        {features.map(({ icon: Icon, label, desc }) => (
          <div key={label} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 mt-0.5">
              <Icon className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{label}</p>
              <p className="text-xs text-slate-500">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer trust line */}
      <div className="mt-auto pt-10 flex items-center gap-2 text-xs text-slate-400">
        <Shield className="w-3.5 h-3.5" />
        <span>Enterprise-grade security · Role-based access · Audit logs</span>
      </div>
    </div>
  );
}
