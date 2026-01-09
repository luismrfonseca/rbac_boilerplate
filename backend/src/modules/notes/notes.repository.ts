import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity';

@Injectable()
export class NotesRepository {
    constructor(
        @InjectRepository(Note)
        private repo: Repository<Note>,
    ) { }

    async create(note: Partial<Note>): Promise<Note> {
        const newNote = this.repo.create(note);
        return this.repo.save(newNote);
    }

    async findAll(organizationId: string): Promise<Note[]> {
        return this.repo.find({
            where: { organizationId },
            order: { createdAt: 'DESC' },
        });
    }

    async findById(id: string, organizationId: string): Promise<Note | null> {
        return this.repo.findOneBy({ id, organizationId });
    }

    async update(id: string, organizationId: string, updates: Partial<Note>): Promise<Note | null> {
        await this.repo.update({ id, organizationId }, updates);
        return this.findById(id, organizationId);
    }

    async softDelete(id: string, organizationId: string): Promise<boolean> {
        const result = await this.repo.softDelete({ id, organizationId });
        return (result.affected ?? 0) > 0;
    }
}
