import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { LoginRequest } from './iam.schemas';

@Injectable()
export class IamService {
  async login(input: LoginRequest): Promise<{ accessToken: string; userId: string; email: string }> {
    return {
      accessToken: `dev-token-${randomUUID()}`,
      userId: randomUUID(),
      email: input.email,
    };
  }
}
