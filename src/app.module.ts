import { Module, type DynamicModule } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { MarkdownService } from './markdown.service.js';
import { SERVER_OPTIONS, type ResolvedOptions } from './options.js';

@Module({})
export class AppModule {
  static register(options: ResolvedOptions): DynamicModule {
    return {
      module: AppModule,
      controllers: [AppController],
      providers: [
        MarkdownService,
        { provide: SERVER_OPTIONS, useValue: options },
      ],
    };
  }
}
