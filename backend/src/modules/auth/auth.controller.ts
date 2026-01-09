import { Controller, Post, Get, Request, Response, Body, UseGuards, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../../common/decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Public()
    @Post('login')
    async login(@Body() loginDto: LoginDto, @Response({ passthrough: true }) res) {
        const user = await this.authService.validateUser(loginDto.email, loginDto.password);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const { access_token, user: userInfo } = await this.authService.login(user); // Modified service to return user too

        res.cookie('Authentication', access_token, {
            httpOnly: true,
            secure: false, // Set to true in production with HTTPS
            sameSite: 'lax', // or 'strict'
            path: '/',
        });

        return userInfo;
    }

    @Public()
    @Post('register')
    async register(@Body() registerDto: RegisterDto, @Response({ passthrough: true }) res) {
        const { access_token, user } = await this.authService.register(registerDto);

        res.cookie('Authentication', access_token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            path: '/',
        });

        return user;
    }

    @Get('me')
    async getProfile(@Request() req) {
        // req.user is populated by JwtStrategy
        return req.user;
    }

    @Post('logout')
    async logout(@Response({ passthrough: true }) res) {
        res.cookie('Authentication', '', { expires: new Date(0) });
        return { message: 'Logged out' };
    }
}
