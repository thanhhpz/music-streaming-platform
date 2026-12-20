import { Module } from "@nestjs/common";
import { SongsController } from "./songs.controller";
import { SongsService } from "./songs.service";
import { UploadModule } from "../upload/upload.module";

@Module({
    imports: [
        UploadModule,
    ],
    controllers: [SongsController],
    providers: [SongsService],
})
export class SongsModule{}