export class CreateNoteDto {
    title?: string;
    content!: string;
    entity_type!: string;
    entity_id!: string;
    is_private?: boolean;
}
