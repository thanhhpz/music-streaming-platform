import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, RoleName } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Đọc nhãn @Roles ở route (ưu tiên) hoặc ở controller
    const roles = this.reflector.getAllAndOverride<RoleName[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles || roles.length === 0) return true; // route không yêu cầu role

    const { user } = context.switchToHttp().getRequest();
    // Trả false thì NestJS tự trả 403 Forbidden
    return !!user && roles.includes(user.role);
  }
}