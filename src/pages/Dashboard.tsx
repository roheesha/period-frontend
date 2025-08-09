import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchCycles } from '../api/api';
import AddCycleForm from '../components/AddCycleForm';
import {
  CalendarDaysIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';

// ---- Types: adjust to match your serializer fields ----
interface CycleData {
  id: number;
  start_date: string;              // e.g. "2025-08-01"
  end_date: string | null;
  predicted_period_date: string | null;
  avg_cycle_length: number;
  cycle_variation_coeff: number;
  avg_bleeding_days: number;
  pattern_disruption_score: number;
  pain_score: number;
  bleeding_volume_score: number;
}

interface HealthAlert {
  type: 'danger' | 'warning' | 'info' | string;
  title: string;
  description: string;
  recommendation: string;
}

interface FertileWindow {
  start_day: number;
  end_day: number;
  probability: number;
}
interface HealthTip { title: string; content: string; category: string; }

// TODO: replace these with your real logic
const generateHealthAlerts = (_: CycleData): HealthAlert[] => [];
const calculateFertileWindow = (_: CycleData): FertileWindow | null => null;
const generateHealthTips = (_: CycleData): HealthTip[] => [];

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const [cycleData, setCycleData] = useState<CycleData | null>(null);
  const [healthAlerts, setHealthAlerts] = useState<HealthAlert[]>([]);
  const [fertileWindow, setFertileWindow] = useState<FertileWindow | null>(null);
  const [healthTips, setHealthTips] = useState<HealthTip[]>([]);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLatestCycle = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data: CycleData[] = await fetchCycles();
      if (!data || data.length === 0) {
        setCycleData(null);
        setError('No cycles yet.');
        return;
      }
      // pick the most recent by start_date (fallback to last item)
      const latest =
        data.slice().sort((a, b) => (a.start_date > b.start_date ? -1 : 1))[0] ??
        data[data.length - 1];

      setCycleData(latest);
      setHealthAlerts(generateHealthAlerts(latest));
      setFertileWindow(calculateFertileWindow(latest));
      setHealthTips(generateHealthTips(latest));
    } catch (e) {
      console.error('Failed to fetch cycles:', e);
      setError('Failed to load cycle data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLatestCycle();
  }, [loadLatestCycle]);

  // rotate tips
  useEffect(() => {
    if (healthTips.length > 1) {
      const id = setInterval(
        () => setCurrentTipIndex((p) => (p + 1) % healthTips.length),
        5000
      );
      return () => clearInterval(id);
    }
  }, [healthTips.length]);

  const getAlertColor = (type: HealthAlert['type']) => {
    switch (type) {
      case 'danger': return 'bg-red-50 border-red-200 text-red-800';
      case 'warning': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info': return 'bg-blue-50 border-blue-200 text-blue-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };
  const getAlertIcon = (type: HealthAlert['type']) => {
    switch (type) {
      case 'danger':
      case 'warning': return <ExclamationTriangleIcon className="h-5 w-5" />;
      case 'info':
      default: return <InformationCircleIcon className="h-5 w-5" />;
    }
  };
  const getCycleRegularityText = (c: number) =>
    c < 0.1 ? 'Very Regular' : c < 0.15 ? 'Regular' : c < 0.25 ? 'Somewhat Irregular' : 'Irregular';
  const getCycleRegularityColor = (c: number) =>
    c < 0.15 ? 'text-green-600' : c < 0.25 ? 'text-yellow-600' : 'text-red-600';

  if (loading) return <div className="p-6">Loading your cycle data...</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.email?.split('@')[0]}!
        </h1>
        <p className="text-gray-600">Here's your fertility and cycle overview for today.</p>
      </div>

      {/* If there are no cycles yet, show AddCycleForm inline */}
      {(!cycleData || error === 'No cycles yet.') && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <p className="text-red-600 mb-4">No cycles yet. Add one below.</p>
          <AddCycleForm onSuccess={loadLatestCycle} />
        </div>
      )}

      {/* If an error OTHER than "no cycles" happened */}
      {error && error !== 'No cycles yet.' && (
        <div className="p-6 text-red-600">{error}</div>
      )}

      {/* If we do have data, show the dashboard */}
      {cycleData && (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center">
                <CalendarDaysIcon className="h-8 w-8 text-pink-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Avg Cycle Length</p>
                  <p className="text-2xl font-semibold text-gray-900">{cycleData.avg_cycle_length} days</p>
                  <p className={`text-sm ${getCycleRegularityColor(cycleData.cycle_variation_coeff)}`}>
                    {getCycleRegularityText(cycleData.cycle_variation_coeff)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                  <div className="h-4 w-4 bg-red-500 rounded-full" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Avg Bleeding Days</p>
                  <p className="text-2xl font-semibold text-gray-900">{cycleData.avg_bleeding_days} days</p>
                  <p className="text-sm text-gray-600">
                    {cycleData.avg_bleeding_days <= 3 ? 'Light'
                      : cycleData.avg_bleeding_days <= 7 ? 'Normal'
                        : 'Extended'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center">
                <HeartIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Fertile Window</p>
                  {fertileWindow && (
                    <>
                      <p className="text-2xl font-semibold text-gray-900">
                        Days {fertileWindow.start_day}-{fertileWindow.end_day}
                      </p>
                      <p className="text-sm text-green-600">
                        {Math.round(fertileWindow.probability * 100)}% confidence
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <p className="text-sm font-medium text-gray-500">Pattern Disruption</p>
              <p className="text-2xl font-semibold text-gray-900">{cycleData.pattern_disruption_score}/100</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div
                  className={`h-2 rounded-full ${cycleData.pattern_disruption_score < 30 ? 'bg-green-500'
                    : cycleData.pattern_disruption_score < 60 ? 'bg-yellow-500'
                      : 'bg-red-500'
                    }`}
                  style={{ width: `${cycleData.pattern_disruption_score}%` }}
                />
              </div>
            </div>
          </div>

          {/* Alerts */}
          {healthAlerts.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Health Alerts</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {healthAlerts.map((alert, i) => (
                  <div key={i} className={`p-4 rounded-lg border ${getAlertColor(alert.type)}`}>
                    <div className="flex items-start">
                      <div className="flex-shrink-0">{getAlertIcon(alert.type)}</div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium">{alert.title}</h3>
                        <p className="text-sm mt-1 opacity-90">{alert.description}</p>
                        <p className="text-xs mt-2 font-medium">Recommendation: {alert.recommendation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          {healthTips.length > 0 && (
            <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Personalized Health Tips</h2>
                <div className="flex items-center space-x-2">
                  <button onClick={() => setCurrentTipIndex((p) => (p - 1 + healthTips.length) % healthTips.length)}
                    className="p-1 rounded-full hover:bg-white hover:shadow-sm">
                    <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
                  </button>
                  <span className="text-sm text-gray-500">{currentTipIndex + 1} of {healthTips.length}</span>
                  <button onClick={() => setCurrentTipIndex((p) => (p + 1) % healthTips.length)}
                    className="p-1 rounded-full hover:bg-white hover:shadow-sm">
                    <ChevronRightIcon className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">{healthTips[currentTipIndex]?.title}</h3>
                <p className="text-gray-700">{healthTips[currentTipIndex]?.content}</p>
                <span className="inline-block mt-2 px-2 py-1 bg-pink-100 text-pink-800 text-xs rounded-full">
                  {healthTips[currentTipIndex]?.category}
                </span>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Pain Score</h3>
              <div className="flex items-center">
                <span className="text-2xl font-semibold text-gray-900">{cycleData.pain_score}/10</span>
                <div className="ml-4 flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${cycleData.pain_score <= 3 ? 'bg-green-500'
                        : cycleData.pain_score <= 6 ? 'bg-yellow-500'
                          : 'bg-red-500'
                        }`}
                      style={{ width: `${(cycleData.pain_score / 10) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Bleeding Volume</h3>
              <div className="flex items-center">
                <span className="text-2xl font-semibold text-gray-900">{cycleData.bleeding_volume_score}/5</span>
                <div className="ml-4 flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="h-2 rounded-full bg-red-500"
                      style={{ width: `${(cycleData.bleeding_volume_score / 5) * 100}%` }} />
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {cycleData.bleeding_volume_score <= 2 ? 'Light'
                  : cycleData.bleeding_volume_score <= 3 ? 'Normal'
                    : 'Heavy'}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Tracking Duration</h3>
              <span className="text-2xl font-semibold text-gray-900">{user?.tracking_duration_months || 0} months</span>
              <p className="text-xs text-gray-600 mt-1">
                {(user?.tracking_duration_months || 0) >= 6 ? 'Excellent data history' : 'Building data history'}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
