import { useState } from 'react';
import {
  Link2,
  Check,
  ChevronRight,
  RefreshCw,
  ExternalLink,
  Moon,
  Zap,
  Battery,
  AlertCircle,
  Footprints,
  Flame,
  Timer,
  Heart,
} from 'lucide-react';
import TopNav from '../components/layout/TopNav';
import {
  useWhoop,
  formatSleepDuration,
  getRecoveryStatus,
  getRecoveryColor,
  getStrainColor,
} from '../hooks/useWhoop';
import {
  useAppleHealth,
  formatSteps,
} from '../hooks/useAppleHealth';

// App connection info
interface AppInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  available: boolean;
}

const availableApps: AppInfo[] = [
  {
    id: 'whoop',
    name: 'WHOOP',
    description: 'Sync recovery, strain, and sleep data',
    icon: '/whoop-icon.png',
    color: '#F5A623',
    available: true,
  },
  {
    id: 'apple-health',
    name: 'Apple Health',
    description: 'Sync steps, calories, and activity data',
    icon: '/apple-health-icon.png',
    color: '#FF2D55',
    available: true,
  },
  {
    id: 'garmin',
    name: 'Garmin Connect',
    description: 'Sync training load and recovery',
    icon: '/garmin-icon.png',
    color: '#007DC3',
    available: false,
  },
  {
    id: 'strava',
    name: 'Strava',
    description: 'Share workouts with your network',
    icon: '/strava-icon.png',
    color: '#FC4C02',
    available: false,
  },
];

export default function ConnectedApps() {
  const {
    sleep,
    strain,
    recovery,
    isConnected: whoopConnected,
    isLoading: whoopLoading,
    lastSynced: whoopLastSynced,
    connect: connectWhoop,
    disconnect: disconnectWhoop,
    refresh: refreshWhoop,
  } = useWhoop();

  const {
    data: appleHealthData,
    isConnected: appleHealthConnected,
    isLoading: appleHealthLoading,
    lastSynced: appleHealthLastSynced,
    connect: connectAppleHealth,
    disconnect: disconnectAppleHealth,
    refresh: refreshAppleHealth,
  } = useAppleHealth();

  const [connectingApp, setConnectingApp] = useState<string | null>(null);

  const handleConnectWhoop = async () => {
    setConnectingApp('whoop');
    await connectWhoop();
    setConnectingApp(null);
  };

  const handleDisconnectWhoop = () => {
    if (confirm('Are you sure you want to disconnect WHOOP? Your data will no longer sync.')) {
      disconnectWhoop();
    }
  };

  const handleRefreshWhoop = async () => {
    setConnectingApp('whoop-refresh');
    await refreshWhoop();
    setConnectingApp(null);
  };

  const handleConnectAppleHealth = async () => {
    setConnectingApp('apple-health');
    await connectAppleHealth();
    setConnectingApp(null);
  };

  const handleDisconnectAppleHealth = () => {
    if (confirm('Are you sure you want to disconnect Apple Health? Your data will no longer sync.')) {
      disconnectAppleHealth();
    }
  };

  const handleRefreshAppleHealth = async () => {
    setConnectingApp('apple-health-refresh');
    await refreshAppleHealth();
    setConnectingApp(null);
  };

  return (
    <div className="min-h-screen">
      <TopNav showSearch={false} title="CONNECTED APPS" />

      <div className="px-4 py-6 space-y-6">
        {/* Header */}
        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Link2 size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-white">Connected Apps</h2>
              <p className="text-sm text-dark-500">Sync data from your favorite apps</p>
            </div>
          </div>
        </div>

        {/* WHOOP Section - Connected */}
        {whoopConnected && !whoopLoading && (
          <div className="card border border-[#F5A623]/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#F5A623]/20 flex items-center justify-center">
                  <span className="text-[#F5A623] font-bold text-lg">W</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white">WHOOP</h3>
                    <span className="px-2 py-0.5 bg-green-500/20 text-green-500 text-xs rounded-full flex items-center gap-1">
                      <Check size={10} />
                      Connected
                    </span>
                  </div>
                  <p className="text-xs text-dark-500">
                    Last synced: {whoopLastSynced ? whoopLastSynced.toLocaleTimeString() : 'Never'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleRefreshWhoop}
                disabled={connectingApp === 'whoop-refresh'}
                className="btn-icon-ghost"
              >
                <RefreshCw
                  size={18}
                  className={`text-dark-400 ${connectingApp === 'whoop-refresh' ? 'animate-spin' : ''}`}
                />
              </button>
            </div>

            {/* Today's Data Preview */}
            <div className="space-y-3 mb-4">
              {/* Recovery */}
              {recovery && (
                <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Battery
                      size={18}
                      style={{ color: getRecoveryColor(getRecoveryStatus(recovery.recoveryScore)) }}
                    />
                    <span className="text-sm text-dark-400">Recovery</span>
                  </div>
                  <span
                    className="font-semibold"
                    style={{ color: getRecoveryColor(getRecoveryStatus(recovery.recoveryScore)) }}
                  >
                    {recovery.recoveryScore}%
                  </span>
                </div>
              )}

              {/* Sleep */}
              {sleep && (
                <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Moon size={18} className="text-blue-500" />
                    <span className="text-sm text-dark-400">Sleep</span>
                  </div>
                  <span className="font-semibold text-white">
                    {formatSleepDuration(sleep.totalSleepMs)}
                  </span>
                </div>
              )}

              {/* Strain */}
              {strain && (
                <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Zap size={18} style={{ color: getStrainColor(strain.strain) }} />
                    <span className="text-sm text-dark-400">Strain</span>
                  </div>
                  <span
                    className="font-semibold"
                    style={{ color: getStrainColor(strain.strain) }}
                  >
                    {strain.strain.toFixed(1)}
                  </span>
                </div>
              )}
            </div>

            {/* Data synced info */}
            <div className="p-3 bg-dark-100 rounded-xl mb-4">
              <p className="text-xs text-dark-500 mb-2">Data synced from WHOOP:</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Recovery Score</span>
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Sleep Stages</span>
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Strain</span>
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">HRV</span>
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Resting HR</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleDisconnectWhoop}
                className="flex-1 py-3 bg-red-500/10 text-red-400 rounded-xl font-medium border border-red-500/20"
              >
                Disconnect
              </button>
              <a
                href="https://app.whoop.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 bg-dark-100 text-white rounded-xl font-medium flex items-center justify-center gap-2"
              >
                Open WHOOP
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        )}

        {/* Apple Health Section - Connected */}
        {appleHealthConnected && !appleHealthLoading && appleHealthData && (
          <div className="card border border-[#FF2D55]/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#FF2D55]/20 flex items-center justify-center">
                  <Heart size={24} className="text-[#FF2D55]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white">Apple Health</h3>
                    <span className="px-2 py-0.5 bg-green-500/20 text-green-500 text-xs rounded-full flex items-center gap-1">
                      <Check size={10} />
                      Connected
                    </span>
                  </div>
                  <p className="text-xs text-dark-500">
                    Last synced: {appleHealthLastSynced ? appleHealthLastSynced.toLocaleTimeString() : 'Never'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleRefreshAppleHealth}
                disabled={connectingApp === 'apple-health-refresh'}
                className="btn-icon-ghost"
              >
                <RefreshCw
                  size={18}
                  className={`text-dark-400 ${connectingApp === 'apple-health-refresh' ? 'animate-spin' : ''}`}
                />
              </button>
            </div>

            {/* Today's Data Preview */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
                <div className="flex items-center gap-2">
                  <Footprints size={16} className="text-green-500" />
                  <span className="text-sm text-dark-400">Steps</span>
                </div>
                <span className="font-semibold text-white">{formatSteps(appleHealthData.steps)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
                <div className="flex items-center gap-2">
                  <Flame size={16} className="text-orange-500" />
                  <span className="text-sm text-dark-400">Calories</span>
                </div>
                <span className="font-semibold text-white">{appleHealthData.activeCalories}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
                <div className="flex items-center gap-2">
                  <Timer size={16} className="text-green-400" />
                  <span className="text-sm text-dark-400">Exercise</span>
                </div>
                <span className="font-semibold text-white">{appleHealthData.exerciseMinutes}min</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
                <div className="flex items-center gap-2">
                  <Heart size={16} className="text-red-400" />
                  <span className="text-sm text-dark-400">RHR</span>
                </div>
                <span className="font-semibold text-white">{appleHealthData.restingHeartRate}bpm</span>
              </div>
            </div>

            {/* Data synced info */}
            <div className="p-3 bg-dark-100 rounded-xl mb-4">
              <p className="text-xs text-dark-500 mb-2">Data synced from Apple Health:</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Steps</span>
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Active Calories</span>
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Exercise Minutes</span>
                <span className="px-2 py-1 bg-dark-200 text-dark-400 text-xs rounded-md">Resting HR</span>
              </div>
            </div>

            {/* Actions */}
            <button
              onClick={handleDisconnectAppleHealth}
              className="w-full py-3 bg-red-500/10 text-red-400 rounded-xl font-medium border border-red-500/20"
            >
              Disconnect
            </button>
          </div>
        )}

        {/* Available Apps */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">
            {(whoopConnected || appleHealthConnected) ? 'Other Apps' : 'Available Integrations'}
          </h3>

          <div className="space-y-3">
            {availableApps
              .filter(app => !(app.id === 'whoop' && whoopConnected) && !(app.id === 'apple-health' && appleHealthConnected))
              .map((app) => (
                <div
                  key={app.id}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    app.available
                      ? 'bg-dark-100 hover:bg-dark-200 cursor-pointer'
                      : 'bg-dark-100/50 opacity-60'
                  }`}
                  onClick={() => {
                    if (app.id === 'whoop' && app.available) {
                      handleConnectWhoop();
                    } else if (app.id === 'apple-health' && app.available) {
                      handleConnectAppleHealth();
                    }
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${app.color}20` }}
                  >
                    <span style={{ color: app.color }} className="font-bold text-lg">
                      {app.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-white">{app.name}</p>
                      {!app.available && (
                        <span className="px-2 py-0.5 bg-dark-200 text-dark-500 text-xs rounded-full">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-dark-500">{app.description}</p>
                  </div>
                  {app.available ? (
                    connectingApp === app.id ? (
                      <RefreshCw size={18} className="text-dark-400 animate-spin" />
                    ) : (
                      <ChevronRight size={18} className="text-dark-400" />
                    )
                  ) : null}
                </div>
              ))}
          </div>
        </div>

        {/* Info Card */}
        <div className="card bg-dark-100/50">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="text-dark-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-dark-400">
                Connected apps sync data automatically throughout the day. Your data is stored
                securely and only used to enhance your training insights.
              </p>
            </div>
          </div>
        </div>

        {/* WHOOP Benefits - Show when not connected */}
        {!whoopConnected && (
          <div className="card border border-[#F5A623]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#F5A623]/20 flex items-center justify-center">
                <span className="text-[#F5A623] font-bold">W</span>
              </div>
              <div>
                <h3 className="font-semibold text-white">Why connect WHOOP?</h3>
                <p className="text-xs text-dark-500">Optimize your training with recovery data</p>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                  <Check size={12} className="text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-white">Recovery-based training</p>
                  <p className="text-xs text-dark-500">Know when to push hard or take it easy</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                  <Check size={12} className="text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-white">Sleep insights</p>
                  <p className="text-xs text-dark-500">Track sleep quality and its impact on performance</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                  <Check size={12} className="text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-white">Strain tracking</p>
                  <p className="text-xs text-dark-500">Monitor cardiovascular load from all activities</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleConnectWhoop}
              disabled={connectingApp === 'whoop'}
              className="w-full py-3 bg-[#F5A623] text-black rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              {connectingApp === 'whoop' ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Connect WHOOP
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
