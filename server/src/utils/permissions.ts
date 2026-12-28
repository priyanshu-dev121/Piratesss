export const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'EDITOR',
  'APPLICATION_MANAGER',
  'PLAYER',
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export type Permission =
  | 'overview:read'
  | 'content:read'
  | 'content:write'
  | 'content:delete'
  | 'applications:read'
  | 'applications:write'
  | 'applications:delete'
  | 'messages:read'
  | 'messages:write'
  | 'settings:write'
  | 'users:manage'
  | 'logs:read'
  | 'uploads:write'
  | 'self:profile';

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  SUPER_ADMIN: [
    'overview:read',
    'content:read',
    'content:write',
    'content:delete',
    'applications:read',
    'applications:write',
    'applications:delete',
    'messages:read',
    'messages:write',
    'settings:write',
    'users:manage',
    'logs:read',
    'uploads:write',
  ],
  ADMIN: [
    'overview:read',
    'content:read',
    'content:write',
    'content:delete',
    'applications:read',
    'applications:write',
    'applications:delete',
    'messages:read',
    'messages:write',
    'settings:write',
    'logs:read',
    'uploads:write',
  ],
  EDITOR: [
    'overview:read',
    'content:read',
    'content:write',
    'uploads:write',
  ],
  APPLICATION_MANAGER: [
    'overview:read',
    'applications:read',
    'applications:write',
    'messages:read',
    'messages:write',
  ],
  PLAYER: [
    'self:profile',
    'uploads:write',
  ],
};

export function hasPermission(role: AdminRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
