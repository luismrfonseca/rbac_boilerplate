import { Injectable, Inject, OnModuleInit, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedingService implements OnModuleInit {
    private readonly logger = new Logger(SeedingService.name);

    constructor(@Inject('DATABASE_POOL') private pool: Pool) { }

    async onModuleInit() {
        this.logger.log('Checking for initial seeds...');
        await this.seedPermissions();
        await this.seedAdmin();
    }

    private async seedPermissions() {
        const permissions = [
            { key: 'organizations:read', description: 'Read organization' },
            { key: 'users:create', description: 'Create users' },
            { key: 'users:read', description: 'Read users' },
            { key: 'users:update', description: 'Update users' },
            { key: 'users:delete', description: 'Delete users' },
            { key: 'roles:manage', description: 'Manage roles' },
            { key: 'permissions:read', description: 'Read permissions' },
            { key: 'notes:create', description: 'Create notes' },
            { key: 'notes:read', description: 'Read notes' },
            { key: 'notes:update', description: 'Update notes' },
            { key: 'notes:delete', description: 'Delete notes' },
        ];

        for (const perm of permissions) {
            // Check if exists
            const res = await this.pool.query(
                `SELECT id FROM permissions WHERE key = $1`,
                [perm.key],
            );

            if (res.rowCount === 0) {
                await this.pool.query(
                    `INSERT INTO permissions (key, description) VALUES ($1, $2)`,
                    [perm.key, perm.description],
                );
                this.logger.log(`Seeded permission: ${perm.key}`);
            }
        }
    }

    private async seedAdmin() {
        // 1. Check if admin organization exists
        const orgRes = await this.pool.query(`SELECT id FROM organizations WHERE slug = 'admin-org'`);
        let orgId = '';

        if (orgRes.rowCount === 0) {
            const newOrg = await this.pool.query(
                `INSERT INTO organizations (name, slug, plan, status) VALUES ('Admin Corp', 'admin-org', 'enterprise', 'active') RETURNING id`
            );
            orgId = newOrg.rows[0].id;
            this.logger.log('Seeded Admin Organization');
        } else {
            orgId = orgRes.rows[0].id;
        }

        // 2. Check if admin user exists
        const userRes = await this.pool.query(`SELECT id FROM users WHERE email = 'admin@admin.com'`);
        let userId = '';

        if (userRes.rowCount === 0) {
            const salt = await bcrypt.genSalt();
            const hash = await bcrypt.hash('admin', salt);

            const newUser = await this.pool.query(
                `INSERT INTO users (organization_id, email, password_hash, is_active) VALUES ($1, 'admin@admin.com', $2, true) RETURNING id`,
                [orgId, hash]
            );
            userId = newUser.rows[0].id;
            this.logger.log('Seeded Admin User (admin@admin.com / admin)');
        } else {
            userId = userRes.rows[0].id;
        }

        // 3. Create Admin Role for this Org if not exists
        const roleRes = await this.pool.query(`SELECT id FROM roles WHERE organization_id = $1 AND name = 'Admin'`, [orgId]);
        let roleId = '';

        if (roleRes.rowCount === 0) {
            const newRole = await this.pool.query(
                `INSERT INTO roles (organization_id, name, description) VALUES ($1, 'Admin', 'System Administrator') RETURNING id`,
                [orgId]
            );
            roleId = newRole.rows[0].id;

            // Give all permissions
            const allPerms = await this.pool.query('SELECT id FROM permissions');
            const values: any[] = [];
            const valueStrings: string[] = [];
            let idx = 1;

            allPerms.rows.forEach(perm => {
                valueStrings.push(`($${idx++}, $${idx++})`);
                values.push(roleId, perm.id);
            });

            if (values.length > 0) {
                await this.pool.query(
                    `INSERT INTO role_permissions (role_id, permission_id) VALUES ${valueStrings.join(',')}`,
                    values
                );
            }
            this.logger.log('Seeded Admin Role for Admin Org');
        } else {
            roleId = roleRes.rows[0].id;
        }

        // 4. Assign Role to User
        await this.pool.query(
            `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [userId, roleId]
        );
    }
}
