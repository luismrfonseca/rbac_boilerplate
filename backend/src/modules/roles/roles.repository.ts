import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from './role.entity';
import { Permission } from '../permissions/permission.entity';

@Injectable()
export class RolesRepository {
    constructor(
        @InjectRepository(Role)
        private repo: Repository<Role>,
        @InjectRepository(Permission)
        private permRepo: Repository<Permission>,
    ) { }

    async findAll(organizationId: string) {
        return this.repo.find({
            where: { organizationId },
            order: { name: 'ASC' },
        });
    }

    async update(id: string, organizationId: string, name: string, description: string) {
        await this.repo.update({ id, organizationId }, { name, description });
        return this.repo.findOneBy({ id });
    }

    async softDelete(id: string, organizationId: string) {
        await this.repo.softDelete({ id, organizationId });
    }

    async findById(id: string, organizationId: string) {
        return this.repo.findOne({
            where: { id, organizationId },
            relations: ['permissions'],
        });
    }

    async create(organizationId: string, name: string, description?: string) {
        const role = this.repo.create({ organizationId, name, description });
        return this.repo.save(role);
    }

    async assignPermissions(roleId: string, permissionKeys: string[]) {
        if (permissionKeys.length === 0) return;

        // Find role with permissions relation
        const role = await this.repo.findOne({
            where: { id: roleId },
            relations: ['permissions'],
        });

        if (!role) return;

        // Find permissions by keys
        const permissions = await this.permRepo.find({
            where: { key: In(permissionKeys) },
        });

        if (permissions.length === 0) return;

        // Assign permissions to role
        role.permissions = [...(role.permissions || []), ...permissions];
        await this.repo.save(role);
    }

    async getRolePermissions(roleId: string) {
        const role = await this.repo.findOne({
            where: { id: roleId },
            relations: ['permissions'],
        });

        return role?.permissions?.map(p => p.key) || [];
    }

    async clearRolePermissions(roleId: string) {
        const role = await this.repo.findOne({
            where: { id: roleId },
            relations: ['permissions'],
        });

        if (role) {
            role.permissions = [];
            await this.repo.save(role);
        }
    }
}
