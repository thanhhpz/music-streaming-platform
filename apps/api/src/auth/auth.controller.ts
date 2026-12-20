import { Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException, UseGuards } from "@nestjs/common";
import type { Request, Response } from 'express';
import { AuthService, REFRESH_TTL_MS } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { JwtAuthGuard } from "./jwt-auth.guard";

const REFRESH_COOKIE = 'refresh_token';
const isProd = process.env.NODE_ENV === 'production';

const cookieOptions = {
    httpOnly: true, //JavaScript ko doc duoc
    secure: isProd, //production: chi gui qua HTTPS
    //khi frontend va backend khac domain (luc deploy) can 'none' kem secure
    sameSite: (isProd ? 'none' : 'lax') as 'none' | 'lax',
    path: '/api/v1/auth', // chi gui cookie toi cac endpoint auth
};

@Controller('auth')
export class AuthController {
    constructor(
        private auth: AuthService
    ) { }

    @Post('register')
    async register(
        @Body() dto: RegisterDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const { user, accessToken, refreshToken } = await this.auth.register(dto);
        this.setRefreshCookie(res, refreshToken);
        return { user, accessToken }; //refreshToken ko nam trong body
    }

    @Post('login')
    @HttpCode(200)
    async login(
        @Body() dto: LoginDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const { user, accessToken, refreshToken } = await this.auth.login(dto);
        this.setRefreshCookie(res, refreshToken);
        return { user, accessToken };
    }

    @Post('refresh')
    @HttpCode(200)
    async refresh(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const token = req.cookies?.[REFRESH_COOKIE];
        if (!token) throw new UnauthorizedException('Chưa đăng nhập');

        const { accessToken, refreshToken } = await this.auth.refresh(token);
        this.setRefreshCookie(res, refreshToken);
        return { accessToken };
    }

    @Post('logout')
    @HttpCode(200)
    async logout(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const token = req.cookies?.[REFRESH_COOKIE];
        if (token) await this.auth.logout(token);
        res.clearCookie(REFRESH_COOKIE, cookieOptions);
        return { success: true };
    }

    // Tạm đặt ở đây để test; sau này chuyển sang UsersModule (/users/me)
    @UseGuards(JwtAuthGuard)
    @Get('me')
    me(@Req() req: Request & { user: { id: string } }) {
        return this.auth.getMe(req.user.id);
    }

    private setRefreshCookie(res: Response, token: string) {
        res.cookie(REFRESH_COOKIE, token, {
            ...cookieOptions,
            maxAge: REFRESH_TTL_MS,
        });
    }
}