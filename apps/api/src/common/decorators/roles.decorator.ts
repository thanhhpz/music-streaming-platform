import { SetMetadata } from '@nestjs/common';

export type RoleName = 'USER' | 'ADMIN';
export const ROLES_KEY = 'roles';

// Chỉ "dán nhãn": route này cần những role nào
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);