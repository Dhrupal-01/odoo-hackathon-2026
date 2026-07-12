import { useState, useEffect } from 'react';
import { RefreshCw, Activity, Globe, Server, Database } from 'lucide-react';
import { getApiHealth, getDatabaseHealth } from '../services/healthService';
import StatusBadge from '../components/common/StatusBadge';
import ErrorState from '../components/common/ErrorState';
import Button from '../components/common/Button';

export default function SystemStatus() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const frontendStatus = 'Connected';
  const [apiStatus, setApiStatus] = useState('Checking');
  const [dbStatus, setDbStatus] = useState('Checking');
  
  const [systemInfo, setSystemInfo] = useState({
    environment: 'Checking',
    timestamp: 'Checking',
    checksCount: 0
  });

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    setApiStatus('Checking');
    setDbStatus('Checking');

    try {
      // 1. Check API Health
      const apiRes = await getApiHealth();
      if (apiRes.success && apiRes.data) {
        setApiStatus('Connected');
        setSystemInfo(prev => ({
          ...prev,
          environment: apiRes.data.environment || 'development',
          timestamp: apiRes.data.timestamp || new Date().toISOString()
        }));
      } else {
        setApiStatus('Unavailable');
      }

      // 2. Check Database Health
      try {
        const dbRes = await getDatabaseHealth();
        if (dbRes.success && dbRes.data) {
          setDbStatus('Connected');
          setSystemInfo(prev => ({
            ...prev,
            checksCount: dbRes.data.checksCount || 0
          }));
        } else {
          setDbStatus('Unavailable');
        }
      } catch {
        setDbStatus('Unavailable');
      }

    } catch {
      setApiStatus('Unavailable');
      setDbStatus('Unavailable');
      setError('Could not establish connection to the backend Express server. Please verify the server is running on port 5000 and CORS is configured.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const initialLoad = async () => {
      await Promise.resolve();
      if (active) {
        checkHealth();
      }
    };
    initialLoad();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            System Connectivity Status
          </h1>
          <p className="text-sm text-text-secondary">
            Real-time diagnostics verifying active integration channels across frontend, server, and database layers.
          </p>
        </div>
        <Button
          onClick={checkHealth}
          variant="secondary"
          disabled={loading}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Checks
        </Button>
      </div>

      {error && (
        <ErrorState
          title="Connection Refused"
          message={error}
          onRetry={checkHealth}
        />
      )}

      {/* Main Status Panel */}
      <div className="bg-surface border border-border rounded-custom overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-border bg-stone-50/50">
          <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" /> Active Connection Mapping
          </h2>
        </div>

        <div className="divide-y divide-border">
          {/* Frontend Check */}
          <div className="px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-custom bg-emerald-50 text-emerald-700">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-text-primary">React Frontend Client</h3>
                <p className="text-xs text-text-secondary">Browser environment and routing setup</p>
              </div>
            </div>
            <StatusBadge status={frontendStatus} />
          </div>

          {/* API Check */}
          <div className="px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-custom ${apiStatus === 'Connected' ? 'bg-emerald-50 text-emerald-700' : apiStatus === 'Checking' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                <Server className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-text-primary">Node.js Express Server</h3>
                <p className="text-xs text-text-secondary">REST health check running on port 5000</p>
              </div>
            </div>
            <StatusBadge status={loading && apiStatus === 'Checking' ? 'Checking' : apiStatus} />
          </div>

          {/* DB Check */}
          <div className="px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-custom ${dbStatus === 'Connected' ? 'bg-emerald-50 text-emerald-700' : dbStatus === 'Checking' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-text-primary">MySQL Local Database</h3>
                <p className="text-xs text-text-secondary">Active connection pooling verification via Prisma query</p>
              </div>
            </div>
            <StatusBadge status={loading && dbStatus === 'Checking' ? 'Checking' : dbStatus} />
          </div>
        </div>
      </div>

      {/* Meta/diagnostic cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface border border-border rounded-custom p-4 shadow-xs">
          <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Environment</h4>
          <span className="text-sm font-mono text-text-primary bg-bg px-2 py-1 rounded-custom border border-border inline-block">
            {systemInfo.environment}
          </span>
        </div>
        <div className="bg-surface border border-border rounded-custom p-4 shadow-xs">
          <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Prisma System Check Records</h4>
          <span className="text-sm font-mono text-text-primary bg-bg px-2 py-1 rounded-custom border border-border inline-block">
            {systemInfo.checksCount} record(s) seeded
          </span>
        </div>
        <div className="bg-surface border border-border rounded-custom p-4 shadow-xs">
          <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Server Timestamp</h4>
          <span className="text-xs font-mono text-text-primary bg-bg px-2 py-1 rounded-custom border border-border inline-block truncate max-w-full">
            {systemInfo.timestamp}
          </span>
        </div>
      </div>
    </div>
  );
}
