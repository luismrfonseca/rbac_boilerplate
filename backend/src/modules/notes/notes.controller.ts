import { Controller, Get, Post, Body, Patch, Param, Delete, Request } from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) { }

    @Post()
    @RequirePermissions('notes:create')
    create(@Request() req: any, @Body() createNoteDto: CreateNoteDto) {
        return this.notesService.create(req.user.userId, req.organizationId, createNoteDto);
    }

    @Get()
    @RequirePermissions('notes:read')
    findAll(@Request() req: any) {
        return this.notesService.findAll(req.organizationId);
    }

    @Get(':id')
    @RequirePermissions('notes:read')
    findOne(@Request() req: any, @Param('id') id: string) {
        return this.notesService.findOne(id, req.organizationId);
    }

    @Patch(':id')
    @RequirePermissions('notes:update')
    update(@Request() req: any, @Param('id') id: string, @Body() updateNoteDto: UpdateNoteDto) {
        return this.notesService.update(id, req.user.userId, req.organizationId, updateNoteDto);
    }

    @Delete(':id')
    @RequirePermissions('notes:delete')
    remove(@Request() req: any, @Param('id') id: string) {
        return this.notesService.remove(id, req.user.userId, req.organizationId);
    }
}
