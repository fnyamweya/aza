import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { SendNotificationSchema } from './notification.schemas';
import { NotificationService } from './notification.service';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  async send(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = SendNotificationSchema.parse(body);
    const data = await this.notificationService.send(input);
    return { success: true, data };
  }

  @Post(':id/read')
  async markRead(@Param('id') id: string): Promise<{ success: true }> {
    await this.notificationService.markRead(id);
    return { success: true };
  }

  @Get('user/:userId')
  async getForUser(@Param('userId') userId: string): Promise<{ success: true; data: unknown }> {
    const data = await this.notificationService.getForUser(userId);
    return { success: true, data };
  }
}
