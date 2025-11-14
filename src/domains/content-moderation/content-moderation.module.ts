import { Module } from "@nestjs/common";
import { ModerationController } from "./controllers/moderation.controller";
import { ModerationService } from "./services/moderation.service";
import { AiModerationService } from "./services/ai-moderation.service";
import { ModerationRepository } from "./repositories/moderation.repository";
import { PrismaModule } from "../../prisma/prisma.module";

@Module({
    imports: [PrismaModule],
    controllers: [ModerationController],
    providers: [
        ModerationService,
        AiModerationService,
        ModerationRepository,
      ]
})
export class ContentModerationModule {}