import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { RolesRepository } from './roles.repository';
import { Role } from './role.entity';
import { Permission } from '../permissions/permission.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Role, Permission])],
    controllers: [RolesController],
    providers: [RolesService, RolesRepository],
    exports: [RolesService],
})
export class RolesModule { }
