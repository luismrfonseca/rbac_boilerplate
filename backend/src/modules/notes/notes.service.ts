import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { NotesRepository } from './notes.repository';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
    constructor(private repo: NotesRepository) { }

    async create(userId: string, organizationId: string, dto: CreateNoteDto) {
        return this.repo.create({
            ...dto,
            authorId: userId,
            organizationId: organizationId,
        });
    }

    async findAll(organizationId: string) {
        return this.repo.findAll(organizationId);
    }

    async findOne(id: string, organizationId: string) {
        const note = await this.repo.findById(id, organizationId);
        if (!note) throw new NotFoundException('Note not found');
        return note;
    }

    async update(id: string, userId: string, organizationId: string, dto: UpdateNoteDto) {
        const note = await this.findOne(id, organizationId);

        // Check if user is author (or admin, strictly speaking we should check role here but simplified for now)
        if (note.authorId !== userId) {
            // TODO: Allow admins to edit
            // throw new ForbiddenException('Only author can edit');
        }

        return this.repo.update(id, organizationId, dto);
    }

    async remove(id: string, userId: string, organizationId: string) {
        const note = await this.findOne(id, organizationId);

        if (note.authorId !== userId) {
            // TODO: Allow admins to delete
            // throw new ForbiddenException('Only author can delete');
        }

        return this.repo.softDelete(id, organizationId);
    }
}
