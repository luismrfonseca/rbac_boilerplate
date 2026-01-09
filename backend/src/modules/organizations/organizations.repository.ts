import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './organization.entity';

@Injectable()
export class OrganizationsRepository {
    constructor(
        @InjectRepository(Organization)
        private repo: Repository<Organization>,
    ) { }

    async create(name: string, slug: string) {
        const org = this.repo.create({ name, slug });
        return this.repo.save(org);
    }

    async findById(id: string) {
        return this.repo.findOneBy({ id });
    }
}
