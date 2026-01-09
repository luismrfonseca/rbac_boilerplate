export class CreateRoleDto {
    name!: string;
    description?: string;
    permissions!: string[]; // Array of permission keys
}
