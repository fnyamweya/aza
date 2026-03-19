import { Body, Controller, Post } from '@nestjs/common';
import { IamService } from './iam.service';
import { LoginRequestSchema } from './iam.schemas';

@Controller('auth')
export class IamController {
  constructor(private readonly iamService: IamService) {}

  @Post('login')
  async login(@Body() body: unknown): Promise<{ success: true; data: { accessToken: string; userId: string; email: string } }> {
    const input = LoginRequestSchema.parse(body);
    const data = await this.iamService.login(input);
    return { success: true, data };
  }
}
