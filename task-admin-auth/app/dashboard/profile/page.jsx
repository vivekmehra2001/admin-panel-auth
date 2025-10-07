  "use client";

  import React, { useState, useEffect } from 'react';
  import { useRouter } from 'next/navigation';
  import DashboardLayout from '@/components/dashboard/DashboardLayout';

  const ProfilePage = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    const router = useRouter();

    useEffect(() => {
      const checkAuth = async () => {
        try {
          const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            credentials: 'include'
          });
          
          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
            setFormData({
              name: data.user.name || '',
              email: data.user.email || '',
              currentPassword: '',
              newPassword: '',
              confirmPassword: ''
            });
          } else {
            router.push('/auth/login');
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          router.push('/auth/login');
        } finally {
          setLoading(false);
        }
      };

      checkAuth();
    }, [router]);

    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    };

    const handleProfileUpdate = async (e) => {
      e.preventDefault();
      setSaving(true);
      setError('');
      setMessage('');

      try {
        const response = await fetch('/api/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            name: formData.name,
            email: formData.email
          })
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          setMessage('Profile updated successfully');
          setTimeout(() => setMessage(''), 3000);
        } else {
          const errorData = await response.json();
          setError(errorData.message || 'Failed to update profile');
        }
      } catch (error) {
        console.error('Profile update error:', error);
        setError('An error occurred while updating profile');
      } finally {
        setSaving(false);
      }
    };

const handlePasswordChange = async (e) => {
  e.preventDefault();
  setSaving(true);
  setError('');
  setMessage('');

  if (formData.newPassword !== formData.confirmPassword) {
    setError('New passwords do not match');
    setSaving(false);
    return;
  }

  if (formData.newPassword.length < 6) {
    setError('New password must be at least 6 characters long');
    setSaving(false);
    return;
  }

  try {
    const response = await fetch('/api/profile/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      })
    });

    const data = await response.json();

    if (response.ok) {
      setMessage(data.message || 'Password updated successfully');
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
      setTimeout(() => setMessage(''), 3000);
    } else {
      setError(data.error || 'Failed to update password'); // ✅ fixed
    }
  } catch (error) {
    console.error('Password update error:', error);
    setError('An error occurred while updating password');
  } finally {
    setSaving(false);
  }
};


    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
        </div>
      );
    }

    return (
      <DashboardLayout user={user}>
        <div className="py-6">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
              <p className="mt-2 text-gray-600">Manage your account information and security settings</p>
            </div>

            {/* Messages */}
            {message && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
                <p className="text-sm text-green-700">{message}</p>
              </div>
            )}

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Profile Information */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Profile Information</h2>
                  <p className="mt-1 text-sm text-gray-500">Update your personal information</p>
                </div>
                <form onSubmit={handleProfileUpdate} className="px-6 py-4 space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="mt-1 text-gray-500 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      disabled
                      value={formData.email}
                      onChange={handleInputChange}
                      className="mt-1 text-gray-500 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="bg-gray-50 p-4 rounded-md">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center">
                          <span className="text-sm font-medium text-white">
                            {(user?.name || user?.email)?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-900">
                          Role: <span className="capitalize">{user?.role?.toLowerCase()}</span>
                        </p>
                        {/* <p className="text-sm text-gray-500">
                          Member since {new Date(user?.createdAt).toLocaleDateString()}
                        </p> */}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Update Profile'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Password Change */}
           
<div className="bg-white shadow rounded-lg">
  <div className="px-6 py-4 border-b border-gray-200">
    <h2 className="text-lg font-medium text-gray-900">Change Password</h2>
    <p className="mt-1 text-sm text-gray-500">Update your password for security</p>
  </div>
  <form onSubmit={handlePasswordChange} className="px-6 py-4 space-y-4">
    <div>
      <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
        Current Password
      </label>
      <input
        type="password"
        name="currentPassword"
        id="currentPassword"
        value={formData.currentPassword}
        onChange={handleInputChange}
        className="mt-1 text-gray-500 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 
                   focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        placeholder="Enter current password"
      />
    </div>

    <div>
      <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
        New Password
      </label>
      <input
        type="password"
        name="newPassword"
        id="newPassword"
        value={formData.newPassword}
        onChange={handleInputChange}
        className="mt-1 text-gray-500 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 
                   focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        placeholder="Enter new password"
      />
    </div>

    <div>
      <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
        Confirm New Password
      </label>
      <input
        type="password"
        name="confirmPassword"
        id="confirmPassword"
        value={formData.confirmPassword}
        onChange={handleInputChange}
        className="mt-1 text-gray-500 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 
                   focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        placeholder="Confirm new password"
      />
    </div>

    <div className="flex justify-end">
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm 
                   text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 
                   focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 
                   disabled:opacity-50"
      >
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </div>
  </form>
</div>

            </div>

            {/* Account Actions */}
            {/* <div className="mt-8 bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Account Actions</h2>
                <p className="mt-1 text-sm text-gray-500">Manage your account security and data</p>
              </div>
              <div className="px-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-gray-900">Export Data</h3>
                    <p className="mt-1 text-sm text-gray-500">Download your account data</p>
                    <button className="mt-3 text-sm text-indigo-600 hover:text-indigo-500">
                      Request Data Export
                    </button>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-gray-900">Delete Account</h3>
                    <p className="mt-1 text-sm text-gray-500">Permanently delete your account</p>
                    <button className="mt-3 text-sm text-red-600 hover:text-red-500">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </DashboardLayout>
    );
  };

  export default ProfilePage;
