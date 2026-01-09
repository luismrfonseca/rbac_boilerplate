import { Injectable } from '@nestjs/common';
import { PermissionsRepository } from './permissions.repository';

@Injectable()
export class PermissionsService {
    constructor(private repo: PermissionsRepository) { }

    async findAll() {
        return this.repo.findAll();
    }
}
