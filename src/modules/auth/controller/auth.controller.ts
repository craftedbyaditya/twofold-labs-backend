import { Controller, Post, Body } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  @Post('login')
  login(@Body() payload: any) {
    // placeholder
    return { access_token: 'token' };
  }
}
