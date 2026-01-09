import { Injectable } from '@nestjs/common';
import { RolesRepository } from './roles.repository';
import { CreateRoleDto } from './dto/create-role.dto';

@Injectable()
export class RolesService {
    constructor(private repo: RolesRepository) { }

    async findAll(organizationId: string) {
        // TypeORM will handle permission relations if we load them
        return this.repo.findAll(organizationId);
    }

    async create(organizationId: string, dto: CreateRoleDto) {
        const role = await this.repo.create(organizationId, dto.name, dto.description);

        if (dto.permissions && dto.permissions.length > 0) {
            await this.repo.assignPermissions(role.id, dto.permissions);
        }

        return {
            ...role,
            permissions: dto.permissions || []
        };
    }

    async update(id: string, organizationId: string, dto: { name: string, description: string, permissions?: string[] }) {
        const role = await this.repo.update(id, organizationId, dto.name, dto.description);

        if (dto.permissions) {
            await this.repo.clearRolePermissions(id);
            if (dto.permissions.length > 0) {
                await this.repo.assignPermissions(id, dto.permissions);
            }
        }

        return {
            ...role,
            permissions: dto.permissions || []
        };
    }

    async delete(id: string, organizationId: string) {
        return this.repo.softDelete(id, organizationId);
    }
}
