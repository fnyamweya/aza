import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { RequestUploadSchema } from './media.schemas';
import { MediaService } from './media.service';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  async requestUpload(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = RequestUploadSchema.parse(body);
    const data = await this.mediaService.requestUpload(input);
    return { success: true, data };
  }

  @Post(':id/confirm')
  async confirmUpload(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.mediaService.confirmUpload(id);
    return { success: true, data };
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.mediaService.getById(id);
    if (!data) {
      throw new NotFoundException('File not found');
    }

    return { success: true, data };
  }
}
