"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

const PermissionsPage = () => {
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState('ADMIN');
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
          
          // Check if user is admin
          if (data.user.role !== 'ADMIN') {
            router.push('/dashboard');
            return;
          }
        } else {
          router.push('/auth/login');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push('/auth/login');
      }
    };

    checkAuth();
    loadPermissions();
    loadRoles();
  }, [router]);

  const loadPermissions = async () => {
    try {
      const response = await fetch('/api/permissions');
      if (response.ok) {
        const data = await response.json();
        setPermissions(data);
      }
    } catch (error) {
      console.error('Failed to load permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await fetch('/api/roles');
      if (response.ok) {
        const data = await response.json();
        setRoles(data);
      }
    } catch (error) {
      console.error('Failed to load roles:', error);
    }
  };

  const handlePermissionToggle = async (permissionId, isGranted) => {
    try {
      const response = await fetch(`/api/permissions/${permissionId}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          role: selectedRole,
          granted: !isGranted
        })
      });

      if (response.ok) {
        setPermissions(permissions.map(p => 
          p.id === permissionId 
            ? { ...p, granted: !isGranted }
            : p
        ));
        setMessage('Permission updated successfully');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setError('Failed to update permission');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      console.error('Permission update error:', error);
      setError('An error occurred while updating permission');
      setTimeout(() => setError(''), 3000);
    }
  };

  const getPermissionIcon = (category) => {
    switch (category) {
      case 'USER_MANAGEMENT': return '👥';
      case 'CONTENT_MANAGEMENT': return '📝';
      case 'SYSTEM_ADMIN': return '⚙️';
      case 'ANALYTICS': return '📊';
      case 'SECURITY': return '🔒';
      default: return '🔑';
    }
  };

  const getPermissionColor = (category) => {
    switch (category) {
      case 'USER_MANAGEMENT': return 'bg-blue-100 text-blue-800';
      case 'CONTENT_MANAGEMENT': return 'bg-green-100 text-green-800';
      case 'SYSTEM_ADMIN': return 'bg-red-100 text-red-800';
      case 'ANALYTICS': return 'bg-purple-100 text-purple-800';
      case 'SECURITY': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (user.role !== 'ADMIN') {
    return (
      <DashboardLayout user={user}>
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
              <p className="mt-2 text-gray-600">You need admin privileges to access this page.</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                Permission Management
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Manage role-based permissions and access controls
              </p>
            </div>
          </div>

          {/* Role Selector */}
          <div className="mt-6 bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Select Role</h3>
                <p className="text-sm text-gray-500">Choose a role to manage its permissions</p>
              </div>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="mt-1 block w-48 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              >
                <option value="ADMIN">Admin</option>
                <option value="MANAGER">Manager</option>
                <option value="USER">User</option>
              </select>
            </div>
          </div>

          {/* Messages */}
          {message && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-md p-4">
              <p className="text-sm text-green-700">{message}</p>
            </div>
          )}

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Permissions by Category */}
          <div className="mt-6 space-y-6">
            {['USER_MANAGEMENT', 'CONTENT_MANAGEMENT', 'SYSTEM_ADMIN', 'ANALYTICS', 'SECURITY'].map(category => {
              const categoryPermissions = permissions.filter(p => p.category === category);
              
              if (categoryPermissions.length === 0) return null;

              return (
                <div key={category} className="bg-white shadow rounded-lg">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{getPermissionIcon(category)}</span>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {category.replace('_', ' ')}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {categoryPermissions.length} permissions available
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="px-6 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {categoryPermissions.map((permission) => (
                        <div
                          key={permission.id}
                          className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="text-sm font-medium text-gray-900">
                                {permission.name}
                              </h4>
                              <p className="text-xs text-gray-500 mt-1">
                                {permission.description}
                              </p>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-2 ${getPermissionColor(category)}`}>
                                {category.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="ml-4">
                              <button
                                onClick={() => handlePermissionToggle(permission.id, permission.granted)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                                  permission.granted ? 'bg-indigo-600' : 'bg-gray-200'
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    permission.granted ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Permission Summary */}
          <div className="mt-8 bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Permission Summary</h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-indigo-600">
                    {permissions.filter(p => p.granted).length}
                  </div>
                  <div className="text-sm text-gray-500">Granted Permissions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">
                    {permissions.filter(p => !p.granted).length}
                  </div>
                  <div className="text-sm text-gray-500">Denied Permissions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {permissions.length}
                  </div>
                  <div className="text-sm text-gray-500">Total Permissions</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PermissionsPage;
