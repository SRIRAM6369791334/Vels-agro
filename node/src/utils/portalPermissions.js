const all = [
  'dashboard:read',
  'customers:read',
  'customers:write',
  'customers:export',
  'orders:read',
  'orders:write',
  'orders:status',
  'orders:export',
  'products:read',
  'products:write',
  'referrals:read',
  'referrals:write',
  'reports:read',
  'reports:export',
  'settings:read',
  'settings:write',
  'payouts:approve',
  'notifications:logs',
];

const permissionsByRole = {
  super_admin: all,
  dealer: [
    'dashboard:read',
    'customers:read',
    'customers:write',
    'customers:export',
    'orders:read',
    'orders:write',
    'orders:status',
    'orders:export',
    'products:read',
    'referrals:read',
    'referrals:write',
    'reports:read',
    'reports:export',
    'settings:read',
    'settings:write',
  ],
  mechanic: [
    'dashboard:read',
    'orders:read',
    'products:read',
    'referrals:read',
    'settings:read',
    'settings:write',
  ],
};

export function permissionsForRole(role) {
  return permissionsByRole[role] ?? [];
}
