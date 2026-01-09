import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class OrganizationGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const isPublic = this.reflector.getAllAndOverride<boolean>(
            IS_PUBLIC_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (isPublic) return true;

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Check if user is present (should be handled by JwtAuthGuard primarily, but good safety)
        if (!user) {
            return false;
        }

        if (!user.organizationId) {
            throw new ForbiddenException('Organization context missing');
        }

        request.organizationId = user.organizationId;
        return true;
    }
}
