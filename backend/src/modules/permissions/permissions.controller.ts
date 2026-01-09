import { Controller, Get, UseGuards } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('permissions')
export class PermissionsController {
    constructor(private service: PermissionsService) { }

    @Get()
    @RequirePermissions('permissions:read')
    findAll() {
        return this.service.findAll();
    }
}
