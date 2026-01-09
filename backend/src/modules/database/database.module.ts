import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pool } from 'pg';

@Global()
@Module({
    imports: [
        ConfigModule,
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                url: configService.get<string>('DATABASE_URL') || 'postgres://postgres:postgres@localhost:5432/rbac_db',
                autoLoadEntities: true,
                synchronize: false, // We use migrations manually for now
            }),
        }),
    ],
    providers: [
        {
            provide: 'DATABASE_POOL',
            useFactory: (configService: ConfigService) => {
                return new Pool({
                    connectionString: configService.get<string>('DATABASE_URL') || 'postgres://postgres:postgres@localhost:5432/rbac_db',
                });
            },
            inject: [ConfigService],
        },
    ],
    exports: ['DATABASE_POOL', TypeOrmModule],
})
export class DatabaseModule { }
