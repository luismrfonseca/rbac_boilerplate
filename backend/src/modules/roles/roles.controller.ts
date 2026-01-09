import { Controller, Get, Post, Patch, Delete, Body, Param, Request } from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('roles')
export class RolesController {
    constructor(private service: RolesService) { }

    @Get()
    @RequirePermissions('roles:manage')
    findAll(@Request() req: any) {
        return this.service.findAll(req.organizationId);
    }

    @Post()
    @RequirePermissions('roles:manage')
    create(@Request() req: any, @Body() dto: CreateRoleDto) {
        return this.service.create(req.organizationId, dto);
    }

    @Patch(':id')
    @RequirePermissions('roles:manage')
    update(@Request() req: any, @Param('id') id: string, @Body() dto: CreateRoleDto) {
        return this.service.update(id, req.organizationId, { ...dto, description: dto.description || '' });
    }

    @Delete(':id')
    @RequirePermissions('roles:manage')
    delete(@Request() req: any, @Param('id') id: string) {
        return this.service.delete(id, req.organizationId);
    }
}
