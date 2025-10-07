// Role-based access control utility

export const ROLES = {
  USER: 'USER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN'
};

export const PERMISSIONS = {
  // User permissions
  VIEW_OWN_PROFILE: 'VIEW_OWN_PROFILE',
  EDIT_OWN_PROFILE: 'EDIT_OWN_PROFILE',
  VIEW_OWN_TASKS: 'VIEW_OWN_TASKS',
  CREATE_OWN_TASKS: 'CREATE_OWN_TASKS',
  EDIT_OWN_TASKS: 'EDIT_OWN_TASKS',
  DELETE_OWN_TASKS: 'DELETE_OWN_TASKS',

  // Manager permissions (includes all user permissions)
  VIEW_TEAM_MEMBERS: 'VIEW_TEAM_MEMBERS',
  MANAGE_TEAM_MEMBERS: 'MANAGE_TEAM_MEMBERS',
  VIEW_TEAM_TASKS: 'VIEW_TEAM_TASKS',
  ASSIGN_TASKS: 'ASSIGN_TASKS',
  VIEW_TEAM_REPORTS: 'VIEW_TEAM_REPORTS',
  MANAGE_TEAM_PROJECTS: 'MANAGE_TEAM_PROJECTS',

  // Admin permissions (includes all permissions)
  MANAGE_ALL_USERS: 'MANAGE_ALL_USERS',
  VIEW_SYSTEM_ANALYTICS: 'VIEW_SYSTEM_ANALYTICS',
  MANAGE_SYSTEM_SETTINGS: 'MANAGE_SYSTEM_SETTINGS',
  MANAGE_ROLES: 'MANAGE_ROLES',
  VIEW_ALL_DATA: 'VIEW_ALL_DATA',
  MANAGE_SECURITY: 'MANAGE_SECURITY'
};

// Define role permissions
export const ROLE_PERMISSIONS = {
  [ROLES.USER]: [
    PERMISSIONS.VIEW_OWN_PROFILE,
    PERMISSIONS.EDIT_OWN_PROFILE,
    PERMISSIONS.VIEW_OWN_TASKS,
    PERMISSIONS.CREATE_OWN_TASKS,
    PERMISSIONS.EDIT_OWN_TASKS,
    PERMISSIONS.DELETE_OWN_TASKS
  ],
  [ROLES.MANAGER]: [
    // All user permissions
    ...ROLE_PERMISSIONS[ROLES.USER],
    // Manager specific permissions
    PERMISSIONS.VIEW_TEAM_MEMBERS,
    PERMISSIONS.MANAGE_TEAM_MEMBERS,
    PERMISSIONS.VIEW_TEAM_TASKS,
    PERMISSIONS.ASSIGN_TASKS,
    PERMISSIONS.VIEW_TEAM_REPORTS,
    PERMISSIONS.MANAGE_TEAM_PROJECTS
  ],
  [ROLES.ADMIN]: [
    // All permissions
    ...Object.values(PERMISSIONS)
  ]
};

/**
 * Check if a user has a specific permission
 * @param {string} userRole - The user's role
 * @param {string} permission - The permission to check
 * @returns {boolean} - Whether the user has the permission
 */
export function hasPermission(userRole, permission) {
  if (!userRole || !permission) return false;
  return ROLE_PERMISSIONS[userRole]?.includes(permission) || false;
}

/**
 * Check if a user has any of the specified permissions
 * @param {string} userRole - The user's role
 * @param {string[]} permissions - Array of permissions to check
 * @returns {boolean} - Whether the user has any of the permissions
 */
export function hasAnyPermission(userRole, permissions) {
  if (!userRole || !permissions || !Array.isArray(permissions)) return false;
  return permissions.some(permission => hasPermission(userRole, permission));
}

/**
 * Check if a user has all of the specified permissions
 * @param {string} userRole - The user's role
 * @param {string[]} permissions - Array of permissions to check
 * @returns {boolean} - Whether the user has all permissions
 */
export function hasAllPermissions(userRole, permissions) {
  if (!userRole || !permissions || !Array.isArray(permissions)) return false;
  return permissions.every(permission => hasPermission(userRole, permission));
}

/**
 * Get all permissions for a role
 * @param {string} userRole - The user's role
 * @returns {string[]} - Array of permissions for the role
 */
export function getRolePermissions(userRole) {
  return ROLE_PERMISSIONS[userRole] || [];
}

/**
 * Check if a user role is higher than or equal to another role
 * @param {string} userRole - The user's role
 * @param {string} requiredRole - The required role
 * @returns {boolean} - Whether the user role meets the requirement
 */
export function hasRoleLevel(userRole, requiredRole) {
  const roleHierarchy = {
    [ROLES.USER]: 1,
    [ROLES.MANAGER]: 2,
    [ROLES.ADMIN]: 3
  };
  
  const userLevel = roleHierarchy[userRole] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 0;
  
  return userLevel >= requiredLevel;
}

/**
 * Get role display information
 * @param {string} role - The role
 * @returns {object} - Role display information
 */
export function getRoleInfo(role) {
  const roleInfo = {
    [ROLES.USER]: {
      name: 'User',
      description: 'Basic access to personal tasks and profile',
      color: 'blue',
      icon: '👤'
    },
    [ROLES.MANAGER]: {
      name: 'Manager',
      description: 'Manage team members and projects',
      color: 'green',
      icon: '👥'
    },
    [ROLES.ADMIN]: {
      name: 'Admin',
      description: 'Full system control and management',
      color: 'red',
      icon: '🔧'
    }
  };
  
  return roleInfo[role] || {
    name: 'Unknown',
    description: 'Unknown role',
    color: 'gray',
    icon: '❓'
  };
}
