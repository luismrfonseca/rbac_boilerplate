import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { RolesService } from '../roles/roles.service';
import { PermissionsService } from '../permissions/permissions.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private organizationsService: OrganizationsService,
        private rolesService: RolesService,
        private permissionsService: PermissionsService,
        private jwtService: JwtService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findByEmail(email);

        if (user && (await bcrypt.compare(pass, user.passwordHash))) {
            const { passwordHash, ...result } = user;
            return result;
        }
        return null;
    }

    async login(user: any) {
        const permissions = await this.usersService.getUserPermissions(user.id);
        const roles = await this.usersService.getUserRoles(user.id);


        const payload = {
            sub: user.id,
            org: user.organizationId,
            email: user.email,
            roles: roles,
            permissions: permissions,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: payload
        };
    }

    async register(registerDto: RegisterDto) {
        // 1. Create Organization
        const organization = await this.organizationsService.create(
            registerDto.organizationName,
            registerDto.organizationSlug,
        );

        // 2. Hash Password
        const salt = await bcrypt.genSalt();
        const hash = await bcrypt.hash(registerDto.password, salt);

        // 3. Create User (Owner)
        const user = await this.usersService.createUser(
            organization.id,
            registerDto.email,
            hash,
        );

        // 4. Create 'Owner' Role for this Organization
        // Fetch all available system permissions to assign to Owner
        const allPermissions = await this.permissionsService.findAll();
        const allPermissionKeys = allPermissions.map(p => p.key);

        const ownerRole = await this.rolesService.create(organization.id, {
            name: 'Owner',
            description: 'Organization Owner with full access',
            permissions: allPermissionKeys
        });

        // 5. Assign 'Owner' Role to User
        await this.usersService.assignRole(user.id, ownerRole.id);

        return this.login(user);
    }
}
