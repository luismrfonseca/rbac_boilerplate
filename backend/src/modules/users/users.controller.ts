import { Controller, Get, Post, Patch, Delete, Body, Param, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import * as bcrypt from 'bcrypt';

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) { }

    @Get()
    @RequirePermissions('users:read')
    findAll(@Request() req: any) {
        return this.usersService.findAll(req.organizationId);
    }

    @Post()
    @RequirePermissions('users:create')
    async create(@Request() req: any, @Body() body: { email: string; password: string }) {
        const salt = await bcrypt.genSalt();
        const hash = await bcrypt.hash(body.password, salt);
        return this.usersService.createUser(req.organizationId, body.email, hash);
    }

    @Patch(':id')
    @RequirePermissions('users:update')
    async update(@Request() req: any, @Param('id') id: string, @Body() body: { email: string; is_active: boolean; roles?: string[] }) {
        return this.usersService.updateUser(id, req.organizationId, body.email, body.is_active, body.roles);
    }

    @Delete(':id')
    @RequirePermissions('users:delete')
    async delete(@Request() req: any, @Param('id') id: string) {
        return this.usersService.deleteUser(id, req.organizationId);
    }
}
