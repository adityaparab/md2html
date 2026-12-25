import {
  Controller,
  Get,
  Inject,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { MarkdownService } from './markdown.service.js';

@Controller('api')
export class AppController {
  constructor(
    @Inject(MarkdownService) private readonly markdown: MarkdownService,
  ) {}

  @Get('tree')
  tree() {
    return this.markdown.getTree();
  }

  @Get('document')
  document(@Query('path') file: string) {
    return this.markdown.getDocument(file);
  }

  @Get('search')
  search(@Query('q') query = '') {
    return this.markdown.search(query);
  }

  @Get('asset')
  async asset(
    @Query('path') file: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { buffer, contentType } = await this.markdown.getAsset(file);
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; sandbox",
    );
    return new StreamableFile(buffer, {
      type: contentType,
      disposition: 'inline',
    });
  }
}
