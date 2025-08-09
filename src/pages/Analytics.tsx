import React from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { mockCycleData, mockHistoricalData, populationAverages } from '../data/mockData';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Analytics: React.FC = () => {
  const { user } = useAuth();

  // Chart configurations
  const cycleLengthChartData = {
    labels: mockHistoricalData.months,
    datasets: [
      {
        label: 'Cycle Length (days)',
        data: mockHistoricalData.cycleLengths,
        borderColor: 'rgb(236, 72, 153)',
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const painScoreChartData = {
    labels: mockHistoricalData.months,
    datasets: [
      {
        label: 'Pain Score',
        data: mockHistoricalData.painScores,
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 1,
      },
    ],
  };

  const bleedingVolumeChartData = {
    labels: mockHistoricalData.months,
    datasets: [
      {
        label: 'Bleeding Volume',
        data: mockHistoricalData.bleedingVolumes,
        backgroundColor: 'rgba(168, 85, 247, 0.8)',
        borderColor: 'rgb(168, 85, 247)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  // Get population averages for comparison
  const userLifeStage = user?.life_stage || 'reproductive';
  const averages = populationAverages[userLifeStage];

  // ML Feature Importance (mock data)
  const featureImportanceData = {
    labels: ['Age', 'BMI', 'Cycle Length', 'Pain Score', 'Bleeding Volume', 'Life Stage'],
    datasets: [
      {
        label: 'Feature Importance',
        data: [0.25, 0.15, 0.30, 0.12, 0.10, 0.08],
        backgroundColor: [
          'rgba(236, 72, 153, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Analytics & Reports</h1>
        <p className="text-gray-600">
          Detailed insights into your cycle patterns and health trends.
        </p>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cycle Length Trends */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Cycle Length Trends</h2>
          <div className="h-64">
            <Line data={cycleLengthChartData} options={chartOptions} />
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p>Average: {mockCycleData.avg_cycle_length} days</p>
            <p>Variation: ±{mockCycleData.cycle_length_variation} days</p>
          </div>
        </div>

        {/* Pain Score Trends */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pain Score Trends</h2>
          <div className="h-64">
            <Bar data={painScoreChartData} options={chartOptions} />
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p>Average Pain Score: {mockCycleData.pain_score}/10</p>
            <p>
              {mockCycleData.pain_score <= 3 ? 'Low pain levels' :
               mockCycleData.pain_score <= 6 ? 'Moderate pain levels' : 'High pain levels'}
            </p>
          </div>
        </div>

        {/* Bleeding Volume Trends */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Bleeding Volume Trends</h2>
          <div className="h-64">
            <Bar data={bleedingVolumeChartData} options={chartOptions} />
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p>Average Volume: {mockCycleData.bleeding_volume_score}/5</p>
            <p>
              {mockCycleData.bleeding_volume_score <= 2 ? 'Light flow' :
               mockCycleData.bleeding_volume_score <= 3 ? 'Normal flow' : 'Heavy flow'}
            </p>
          </div>
        </div>

        {/* ML Feature Importance */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Health Prediction Factors</h2>
          <div className="h-64">
            <Bar data={featureImportanceData} options={{
              ...chartOptions,
              indexAxis: 'y' as const,
              plugins: {
                legend: {
                  display: false,
                },
              },
            }} />
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p>Factors most important for predicting your cycle health</p>
          </div>
        </div>
      </div>

      {/* Comparison with Population Averages */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Comparison with {userLifeStage.charAt(0).toUpperCase() + userLifeStage.slice(1)} Age Group
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metric
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Your Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Population Average
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comparison
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  Average Cycle Length
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {mockCycleData.avg_cycle_length} days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {averages.avg_cycle_length} days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    Math.abs(mockCycleData.avg_cycle_length - averages.avg_cycle_length) <= 2
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {Math.abs(mockCycleData.avg_cycle_length - averages.avg_cycle_length) <= 2
                      ? 'Normal'
                      : mockCycleData.avg_cycle_length > averages.avg_cycle_length
                      ? 'Longer'
                      : 'Shorter'}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  Average Bleeding Days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {mockCycleData.avg_bleeding_days} days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {averages.avg_bleeding_days} days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    Math.abs(mockCycleData.avg_bleeding_days - averages.avg_bleeding_days) <= 1
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {Math.abs(mockCycleData.avg_bleeding_days - averages.avg_bleeding_days) <= 1
                      ? 'Normal'
                      : mockCycleData.avg_bleeding_days > averages.avg_bleeding_days
                      ? 'Longer'
                      : 'Shorter'}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  Cycle Regularity
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {(mockCycleData.cycle_variation_coeff * 100).toFixed(1)}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {(averages.cycle_variation_coeff * 100).toFixed(1)}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    mockCycleData.cycle_variation_coeff <= averages.cycle_variation_coeff
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {mockCycleData.cycle_variation_coeff <= averages.cycle_variation_coeff
                      ? 'More Regular'
                      : 'Less Regular'}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  Pain Score
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {mockCycleData.pain_score}/10
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {averages.pain_score}/10
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    mockCycleData.pain_score <= averages.pain_score
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {mockCycleData.pain_score <= averages.pain_score
                      ? 'Lower Pain'
                      : 'Higher Pain'}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Insights */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Cycle Regularity</h3>
            <p className="text-sm text-gray-700">
              Your cycles show {mockCycleData.cycle_variation_coeff < 0.15 ? 'good' : 'moderate'} regularity 
              with a variation coefficient of {(mockCycleData.cycle_variation_coeff * 100).toFixed(1)}%.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Pain Management</h3>
            <p className="text-sm text-gray-700">
              Your average pain score of {mockCycleData.pain_score}/10 is{' '}
              {mockCycleData.pain_score <= averages.pain_score ? 'at or below' : 'above'} the average 
              for your age group.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;