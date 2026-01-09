import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationsService } from './organizations.service';
import { OrganizationsRepository } from './organizations.repository';
import { Organization } from './organization.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Organization])],
    providers: [OrganizationsService, OrganizationsRepository],
    exports: [OrganizationsService],
})
export class OrganizationsModule { }
