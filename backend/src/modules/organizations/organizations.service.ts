import { Injectable } from '@nestjs/common';
import { OrganizationsRepository } from './organizations.repository';

@Injectable()
export class OrganizationsService {
    constructor(private repo: OrganizationsRepository) { }

    async create(name: string, slug: string) {
        return this.repo.create(name, slug);
    }
}
