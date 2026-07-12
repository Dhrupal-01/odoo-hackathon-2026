import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import KPIGrid from '../components/dashboard/KPIGrid';
import RecentTripsTable from '../components/dashboard/RecentTripsTable';
import VehicleStatusCard from '../components/dashboard/VehicleStatusCard';
import NotificationPanel from '../components/dashboard/NotificationPanel';
import { getDashboardStats, getRecentTrips, getNotifications } from '../services/dashboardService';
import { Plus, RefreshCw, Calendar } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [trips, setTrips] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [statsRes, tripsRes, notificationsRes] = await Promise.all([
        getDashboardStats(),
        getRecentTrips(),
        getNotifications()
      ]);

      if (statsRes.success && tripsRes.success && notificationsRes.success) {
        setStats(statsRes.data);
        setTrips(tripsRes.data);
        setNotifications(notificationsRes.data);
      } else {
        setError('Failed to fetch dashboard data. Please try again.');
      }
    } catch {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    const initialLoad = async () => {
      await Promise.resolve();
      if (active) {
        fetchDashboardData();
      }
    };
    initialLoad();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header / Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Operational Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">
              Monitor, dispatch, and track your fleet performance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Refresh Button */}
            <button
              onClick={() => fetchDashboardData(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center p-2.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 active:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`h-4.5 w-4.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            {/* Date Range Picker (Static Showcase) */}
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-slate-600 bg-white text-sm font-medium hover:bg-slate-50 cursor-pointer hidden md:flex">
              <Calendar className="h-4 w-4" />
              <span>Today: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>

            {/* Purple Gradient Primary Action Button */}
            <button onClick={() => navigate('/trips')} className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 active:from-purple-800 active:to-indigo-800 px-4 py-2.5 rounded-lg shadow-sm shadow-purple-100 hover:shadow-md hover:scale-[1.01] active:scale-95 transition-all duration-200 cursor-pointer">
              <Plus className="h-4 w-4" />
              <span>Dispatch Trip</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        {/* KPIs Grid */}
        <section aria-label="Key Performance Indicators">
          <KPIGrid stats={stats} loading={loading} />
        </section>

        {/* Multi-Column Main Dashboard Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Trips Table (2 Columns wide on large screens) */}
          <div className="lg:col-span-2">
            <RecentTripsTable trips={trips} loading={loading} />
          </div>

          {/* Right Column: Vehicle Status + Alerts */}
          <div className="space-y-6 lg:col-span-1">
            <VehicleStatusCard stats={stats} loading={loading} />
            <NotificationPanel notifications={notifications} loading={loading} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
