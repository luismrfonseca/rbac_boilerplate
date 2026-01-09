import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './permission.entity';

@Injectable()
export class PermissionsRepository {
    constructor(
        @InjectRepository(Permission)
        private repo: Repository<Permission>,
    ) { }

    async findAll() {
        return this.repo.find({ order: { key: 'ASC' } });
    }
}
