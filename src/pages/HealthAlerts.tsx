import React, { useState } from 'react';
import { mockCycleData, generateHealthAlerts } from '../data/mockData';
import { HealthAlert } from '../types';
import {
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';

const HealthAlerts: React.FC = () => {
  const [alerts] = useState<HealthAlert[]>(generateHealthAlerts(mockCycleData));
  const [expandedAlert, setExpandedAlert] = useState<number | null>(null);

  const getAlertColor = (type: HealthAlert['type']) => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: 'text-red-600',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: 'text-yellow-600',
        };
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-800',
          icon: 'text-blue-600',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: 'text-gray-600',
        };
    }
  };

  const getAlertIcon = (type: HealthAlert['type']) => {
    switch (type) {
      case 'danger':
      case 'warning':
        return ExclamationTriangleIcon;
      case 'info':
        return InformationCircleIcon;
      default:
        return InformationCircleIcon;
    }
  };

  const medicalDefinitions = {
    oligomenorrhea: {
      definition: "Oligomenorrhea is a condition where menstrual cycles are longer than 35 days apart.",
      causes: "Common causes include PCOS, thyroid disorders, stress, excessive exercise, or hormonal imbalances.",
      treatment: "Treatment depends on the underlying cause and may include lifestyle changes, hormonal therapy, or addressing underlying conditions.",
    },
    polymenorrhea: {
      definition: "Polymenorrhea refers to menstrual cycles that are shorter than 21 days.",
      causes: "May be caused by hormonal imbalances, thyroid issues, perimenopause, or certain medications.",
      treatment: "Treatment may involve hormonal regulation, addressing underlying conditions, or lifestyle modifications.",
    },
    menorrhagia: {
      definition: "Menorrhagia is abnormally heavy or prolonged menstrual bleeding.",
      causes: "Can be caused by fibroids, polyps, hormonal imbalances, bleeding disorders, or certain medications.",
      treatment: "Treatment options include hormonal therapy, medications to reduce bleeding, or surgical interventions in severe cases.",
    },
    amenorrhea: {
      definition: "Amenorrhea is the absence of menstrual periods.",
      causes: "Primary causes include pregnancy, breastfeeding, menopause, PCOS, thyroid disorders, or excessive stress/exercise.",
      treatment: "Treatment depends on the cause and may include hormonal therapy, lifestyle changes, or addressing underlying conditions.",
    },
    intermenstrual: {
      definition: "Intermenstrual bleeding refers to bleeding that occurs between regular menstrual periods.",
      causes: "Can be caused by hormonal fluctuations, ovulation, contraceptives, infections, or structural abnormalities.",
      treatment: "Treatment depends on the cause and may include hormonal regulation or addressing underlying conditions.",
    },
  };

  const toggleExpanded = (index: number) => {
    setExpandedAlert(expandedAlert === index ? null : index);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Health Alerts & Flags</h1>
        <p className="text-gray-600">
          Monitor important health indicators and get personalized recommendations.
        </p>
      </div>

      {/* Active Alerts */}
      {alerts.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Active Alerts</h2>
          {alerts.map((alert, index) => {
            const colors = getAlertColor(alert.type);
            const IconComponent = getAlertIcon(alert.type);
            const isExpanded = expandedAlert === index;

            return (
              <div
                key={index}
                className={`${colors.bg} ${colors.border} border rounded-lg p-6 transition-all duration-200`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <IconComponent className={`h-6 w-6 ${colors.icon} flex-shrink-0 mt-0.5`} />
                    <div className="flex-1">
                      <h3 className={`text-lg font-semibold ${colors.text}`}>
                        {alert.title}
                      </h3>
                      <p className={`mt-2 ${colors.text} opacity-90`}>
                        {alert.description}
                      </p>
                      <div className="mt-3 p-3 bg-white bg-opacity-50 rounded-md">
                        <p className={`text-sm font-medium ${colors.text}`}>
                          <strong>Recommendation:</strong> {alert.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleExpanded(index)}
                    className={`ml-4 p-2 rounded-full hover:bg-white hover:bg-opacity-50 transition-colors ${colors.text}`}
                  >
                    {isExpanded ? (
                      <ChevronUpIcon className="h-5 w-5" />
                    ) : (
                      <ChevronDownIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>

                {/* Expanded Medical Information */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-white border-opacity-50">
                    <div className="bg-white bg-opacity-70 rounded-lg p-4">
                      <h4 className={`font-semibold ${colors.text} mb-3`}>Medical Information</h4>
                      {alert.title.toLowerCase().includes('oligomenorrhea') && (
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-medium text-gray-900">Definition:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.oligomenorrhea.definition}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Common Causes:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.oligomenorrhea.causes}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Treatment Options:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.oligomenorrhea.treatment}</p>
                          </div>
                        </div>
                      )}
                      {alert.title.toLowerCase().includes('polymenorrhea') && (
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-medium text-gray-900">Definition:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.polymenorrhea.definition}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Common Causes:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.polymenorrhea.causes}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Treatment Options:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.polymenorrhea.treatment}</p>
                          </div>
                        </div>
                      )}
                      {alert.title.toLowerCase().includes('menorrhagia') && (
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-medium text-gray-900">Definition:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.menorrhagia.definition}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Common Causes:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.menorrhagia.causes}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Treatment Options:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.menorrhagia.treatment}</p>
                          </div>
                        </div>
                      )}
                      {alert.title.toLowerCase().includes('amenorrhea') && (
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-medium text-gray-900">Definition:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.amenorrhea.definition}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Common Causes:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.amenorrhea.causes}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Treatment Options:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.amenorrhea.treatment}</p>
                          </div>
                        </div>
                      )}
                      {alert.title.toLowerCase().includes('intermenstrual') && (
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-medium text-gray-900">Definition:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.intermenstrual.definition}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Common Causes:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.intermenstrual.causes}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Treatment Options:</h5>
                            <p className="text-sm text-gray-700">{medicalDefinitions.intermenstrual.treatment}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-semibold text-green-800">All Clear!</h3>
              <p className="text-green-700">
                No active health alerts detected. Your cycle patterns appear to be within normal ranges.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Health Monitoring Summary */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Health Monitoring Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Cycle Regularity</h3>
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${
                mockCycleData.cycle_variation_coeff < 0.15 ? 'bg-green-500' : 
                mockCycleData.cycle_variation_coeff < 0.25 ? 'bg-yellow-500' : 'bg-red-500'
              }`}></div>
              <span className="text-sm text-gray-700">
                {mockCycleData.cycle_variation_coeff < 0.15 ? 'Regular' : 
                 mockCycleData.cycle_variation_coeff < 0.25 ? 'Irregular' : 'Very Irregular'}
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Bleeding Pattern</h3>
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${
                !mockCycleData.menorrhagia && !mockCycleData.amenorrhea ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
              <span className="text-sm text-gray-700">
                {!mockCycleData.menorrhagia && !mockCycleData.amenorrhea ? 'Normal' : 'Abnormal'}
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Cycle Length</h3>
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${
                !mockCycleData.oligomenorrhea && !mockCycleData.polymenorrhea ? 'bg-green-500' : 'bg-yellow-500'
              }`}></div>
              <span className="text-sm text-gray-700">
                {!mockCycleData.oligomenorrhea && !mockCycleData.polymenorrhea ? 'Normal' : 'Irregular'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* When to Seek Medical Attention */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-4">When to Seek Medical Attention</h2>
        <div className="space-y-3 text-sm text-blue-800">
          <p>• Sudden changes in your menstrual cycle pattern</p>
          <p>• Severe pain that interferes with daily activities</p>
          <p>• Heavy bleeding that requires changing protection every hour</p>
          <p>• Bleeding that lasts longer than 7 days</p>
          <p>• Missing periods for more than 3 months (if not pregnant)</p>
          <p>• Bleeding between periods that persists for multiple cycles</p>
        </div>
        <div className="mt-4 p-3 bg-blue-100 rounded-md">
          <p className="text-sm text-blue-900 font-medium">
            Remember: This app is for tracking purposes only and should not replace professional medical advice.
            Always consult with a healthcare provider for proper diagnosis and treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HealthAlerts;