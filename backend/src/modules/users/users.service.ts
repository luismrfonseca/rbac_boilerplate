import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private usersRepository: UsersRepository) { }

    async findByEmail(email: string) {
        return this.usersRepository.findByEmail(email);
    }

    async findById(id: string) {
        return this.usersRepository.findById(id);
    }

    async findAll(organizationId: string) {
        return this.usersRepository.findAll(organizationId);
    }

    async updateUser(id: string, organizationId: string, email: string, isActive: boolean, roleIds?: string[]) {
        const user = await this.usersRepository.update(id, organizationId, email, isActive);

        if (roleIds) {
            await this.usersRepository.unassignRoles(id);
            for (const roleId of roleIds) {
                await this.usersRepository.assignRole(id, roleId);
            }
        }

        return user;
    }

    async deleteUser(id: string, organizationId: string) {
        return this.usersRepository.softDelete(id, organizationId);
    }

    async createUser(organizationId: string, email: string, passwordHash: string) {
        return this.usersRepository.create(organizationId, email, passwordHash);
    }

    async assignRole(userId: string, roleId: string) {
        return this.usersRepository.assignRole(userId, roleId);
    }

    async getUserPermissions(userId: string) {
        return this.usersRepository.getUserPermissions(userId);
    }

    async getUserRoles(userId: string) {
        return this.usersRepository.getUserRoles(userId);
    }
}
