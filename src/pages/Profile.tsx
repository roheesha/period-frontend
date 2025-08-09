// src/pages/Profile.tsx
import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  PencilIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const API_BASE = 'http://127.0.0.1:8000/api';

// --- Helper: parse DRF error safely without mixing ?? and || ---
function parseApiError(err: any): string {
  const resp = err && err.response;
  const data = resp && resp.data;

  // 1) plain string
  if (typeof data === 'string') return data;

  // 2) DRF `detail`
  if (data && typeof data.detail === 'string') return data.detail;

  // 3) field errors object -> join nicely
  if (data && typeof data === 'object') {
    try {
      const pairs = Object.entries(data).map(([k, v]: [string, any]) => {
        if (Array.isArray(v)) return `${k}: ${v.join(' ')}`;
        if (typeof v === 'string') return `${k}: ${v}`;
        return `${k}: ${JSON.stringify(v)}`;
      });
      if (pairs.length > 0) return pairs.join(' | ');
    } catch {
      /* ignore */
    }
  }

  // 4) fallback
  if (resp && resp.status) {
    return `Request failed with status ${resp.status}`;
  }
  return err?.message || 'Something went wrong.';
}

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: user?.email || '',
    age: user?.age || 0,
    bmi: user?.bmi || 0,
    life_stage:
      (user?.life_stage as 'reproductive' | 'perimenopause' | 'postmenopause') ||
      'reproductive',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'age' || name === 'bmi' ? Number(value) || 0 : (value as any),
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async () => {
    setErrors('');
    setSuccess('');

    // Basic validation (tweak to your rules)
    if (formData.age < 13 || formData.age > 80) {
      setErrors('Age must be between 13 and 80.');
      return;
    }
    if (formData.bmi && (formData.bmi < 10 || formData.bmi > 70)) {
      setErrors('BMI looks invalid. Enter a value between 10 and 70.');
      return;
    }

    try {
      // PATCH to your profile endpoint
      await axios.patch(`${API_BASE}/auth/me/`, {
        email: formData.email,
        age: formData.age,
        bmi: formData.bmi,
        life_stage: formData.life_stage,
      });

      // Update local store
      updateUser({
        email: formData.email,
        age: formData.age,
        bmi: formData.bmi,
        life_stage: formData.life_stage,
      });

      setIsEditing(false);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 2500);
    } catch (err: any) {
      console.error('Profile update failed:', err?.response?.data || err);
      setErrors(parseApiError(err));
    }
  };

  const handleChangePassword = async () => {
    setErrors('');
    setSuccess('');

    if (passwordData.newPassword.length < 6) {
      setErrors('New password must be at least 6 characters long.');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setErrors('New passwords do not match.');
      return;
    }

    try {
      await axios.post(`${API_BASE}/auth/change-password/`, {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });

      setIsChangingPassword(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setSuccess('Password changed successfully!');
      setTimeout(() => setSuccess(''), 2500);
    } catch (err: any) {
      console.error('Change password failed:', err?.response?.data || err);
      setErrors(parseApiError(err));
    }
  };

  const cancelEdit = () => {
    setFormData({
      email: user?.email || '',
      age: user?.age || 0,
      bmi: user?.bmi || 0,
      life_stage: (user?.life_stage as any) || 'reproductive',
    });
    setIsEditing(false);
    setErrors('');
  };

  const cancelPasswordChange = () => {
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setIsChangingPassword(false);
    setErrors('');
  };

  // Sample: update latest cycle (adjust fields/endpoint to your API)
  const updateCycleData = async () => {
    setErrors('');
    setSuccess('');
    try {
      const { data: cycles } = await axios.get(`${API_BASE}/cycles/`);
      if (!cycles?.length) {
        setErrors('You have no cycles yet. Add one first.');
        return;
      }
      const latest = cycles
        .slice()
        .sort((a: any, b: any) => (a.start_date > b.start_date ? -1 : 1))[0];

      await axios.patch(`${API_BASE}/cycles/${latest.id}/`, {
        // Put real cycle fields here, e.g.:
        // pain_score: 3,
        // bleeding_volume_score: 2,
        // avg_bleeding_days: 5,
      });

      setSuccess('Cycle data updated!');
      setTimeout(() => setSuccess(''), 2500);
    } catch (err: any) {
      console.error('Update cycle data failed:', err?.response?.data || err);
      setErrors(parseApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Profile & Settings
        </h1>
        <p className="text-gray-600">
          Manage your personal information and account settings.
        </p>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckIcon className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-green-800">{success}</span>
          </div>
        </div>
      )}
      {errors && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <XMarkIcon className="h-5 w-5 text-red-600 mr-2" />
            <span className="text-red-800">{errors}</span>
          </div>
        </div>
      )}

      {/* Profile Information */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Personal Information
          </h2>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Edit Profile
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            {isEditing ? (
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
            ) : (
              <p className="text-gray-900">{user?.email}</p>
            )}
          </div>

          {/* Age */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age
            </label>
            {isEditing ? (
              <input
                type="number"
                name="age"
                min={13}
                max={80}
                value={formData.age}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
            ) : (
              <p className="text-gray-900">{user?.age} years</p>
            )}
          </div>

          {/* BMI */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              BMI
            </label>
            {isEditing ? (
              <input
                type="number"
                name="bmi"
                step="0.1"
                min={10}
                max={70}
                value={formData.bmi}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
            ) : (
              <p className="text-gray-900">{user?.bmi}</p>
            )}
          </div>

          {/* Life Stage */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Life Stage
            </label>
            {isEditing ? (
              <select
                name="life_stage"
                value={formData.life_stage}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="reproductive">Reproductive Age</option>
                <option value="perimenopause">Perimenopause</option>
                <option value="postmenopause">Postmenopause</option>
              </select>
            ) : (
              <p className="text-gray-900 capitalize">
                {user?.life_stage?.replace('_', ' ')}
              </p>
            )}
          </div>
        </div>

        {/* Edit Actions */}
        {isEditing && (
          <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={cancelEdit}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveProfile}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Password Change */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Password & Security
          </h2>
          {!isChangingPassword && (
            <button
              onClick={() => setIsChangingPassword(true)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Change Password
            </button>
          )}
        </div>

        {isChangingPassword ? (
          <div className="space-y-4">
            {/* Current Password */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Password
              </label>
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center mt-7"
                onClick={() =>
                  setShowCurrentPassword((s) => !s)
                }
              >
                {showCurrentPassword ? (
                  <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>

            {/* New Password */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <input
                type={showNewPassword ? 'text' : 'password'}
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center mt-7"
                onClick={() =>
                  setShowNewPassword((s) => !s)
                }
              >
                {showNewPassword ? (
                  <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center mt-7"
                onClick={() =>
                  setShowConfirmPassword((s) => !s)
                }
              >
                {showConfirmPassword ? (
                  <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>

            {/* Password Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={cancelPasswordChange}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
              >
                Cancel
              </button>
              <button
                onClick={handleChangePassword}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
              >
                Change Password
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-600">
            Keep your account secure by using a strong password and changing it
            regularly.
          </p>
        )}
      </div>

      {/* Data Entry/Update Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Update Cycle Data
          </h2>
          <button
            onClick={updateCycleData}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
          >
            Update Cycle Data
          </button>
        </div>
        <p className="text-gray-600 text-sm">
          This button demonstrates how to update your latest cycle via the API.
          Edit the payload in <code className="mx-1">updateCycleData()</code> to
          match your serializer fields.
        </p>
      </div>

      {/* Account Statistics */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Account Statistics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-pink-600 mb-2">
              {user?.tracking_duration_months || 0}
            </div>
            <div className="text-sm text-gray-600">Months Tracking</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {Math.floor((user?.tracking_duration_months || 0) * 4.33)}
            </div>
            <div className="text-sm text-gray-600">Cycles Recorded (approx)</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString()
                : 'N/A'}
            </div>
            <div className="text-sm text-gray-600">Member Since</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
