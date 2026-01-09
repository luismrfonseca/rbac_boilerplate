import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersRepository {
    constructor(
        @InjectRepository(User)
        private repo: Repository<User>,
    ) { }

    async findByEmail(email: string) {
        // Can use findOne
        return this.repo.findOneBy({ email });
    }

    async findById(id: string) {
        // Includes organization name. TypeORM relation organization
        const user = await this.repo.findOne({
            where: { id },
            relations: ['organization'],
        });
        if (!user) return null;
        return {
            ...user,
            organization_name: user.organization?.name,
        };
    }

    async findAll(organizationId: string) {
        // Use QueryBuilder for complex aggregation with string_agg and array_agg
        const users = await this.repo
            .createQueryBuilder('u')
            .leftJoin('user_roles', 'ur', 'ur.user_id = u.id')
            .leftJoin('roles', 'r', 'ur.role_id = r.id')
            .select('u.id', 'id')
            .addSelect('u.email', 'email')
            .addSelect('u.is_active', 'is_active')
            .addSelect('u.created_at', 'created_at')
            .addSelect(
                `STRING_AGG(r.name, ', ')`,
                'roles_list'
            )
            .addSelect(
                `ARRAY_AGG(ur.role_id)`,
                'role_ids'
            )
            .where('u.organization_id = :organizationId', { organizationId })
            .andWhere('u.deleted_at IS NULL')
            .groupBy('u.id')
            .addGroupBy('u.email')
            .addGroupBy('u.is_active')
            .addGroupBy('u.created_at')
            .orderBy('u.created_at', 'DESC')
            .getRawMany();

        return users;
    }

    async update(id: string, organizationId: string, email: string, isActive: boolean) {
        // Using built-in update
        // We need to return the updated record.
        await this.repo.update({ id, organizationId }, { email, isActive });
        // Fetch to return
        const user = await this.repo.findOneBy({ id });
        // NOTE: Previous raw implementation returned snake_case properties (password_hash, organization_id).
        // If we return Entity, we return camelCase (passwordHash, organizationId).
        // We might need to transform or the service will break if it expects snake_case.
        // Let's assume for this "try TypeORM" step, we return the Entity, 
        // AND we might need to fix Service/Controller types.
        // Or we can just manual query to be safe for now.
        // Refactoring entirely to TypeORM means mostly using camelCase throughout the app.
        // Let's stick to returning entities and see if it breaks.
        return user;
    }

    async softDelete(id: string, organizationId: string) {
        await this.repo.softDelete({ id, organizationId });
    }

    async create(organizationId: string, email: string, passwordHash: string) {
        const user = this.repo.create({
            organizationId,
            email,
            passwordHash,
        });
        return this.repo.save(user);
    }

    async assignRole(userId: string, roleId: string) {
        await this.repo
            .createQueryBuilder()
            .insert()
            .into('user_roles')
            .values({ user_id: userId, role_id: roleId })
            .orIgnore()
            .execute();
    }

    async unassignRoles(userId: string) {
        await this.repo
            .createQueryBuilder()
            .delete()
            .from('user_roles')
            .where('user_id = :userId', { userId })
            .execute();
    }

    async getUserPermissions(userId: string) {
        const results = await this.repo
            .createQueryBuilder('u')
            .select('DISTINCT p.key', 'key')
            .innerJoin('user_roles', 'ur', 'ur.user_id = u.id')
            .innerJoin('role_permissions', 'rp', 'rp.role_id = ur.role_id')
            .innerJoin('permissions', 'p', 'p.id = rp.permission_id')
            .where('u.id = :userId', { userId })
            .getRawMany();

        return results.map((row: any) => row.key);
    }

    async getUserRoles(userId: string) {
        const results = await this.repo
            .createQueryBuilder('u')
            .select('r.name', 'name')
            .innerJoin('user_roles', 'ur', 'ur.user_id = u.id')
            .innerJoin('roles', 'r', 'r.id = ur.role_id')
            .where('u.id = :userId', { userId })
            .getRawMany();

        return results.map((row: any) => row.name);
    }
}
