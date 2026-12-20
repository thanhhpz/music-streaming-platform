import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

export const  REFRESH_TTL_MS = 7*24*60*60*1000; //7 day

// refresh token la chuoi ngau nhien dai nen bam nhanh bang SHA-256 la ok
// (mk do nguoi dung tu dat, de doan nen can argon2 cham)
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

//chi tra ve nhung cot an toan, tuyet doi khong co passwordHash
const publicUser ={
    id: true,
    email: true,
    username: true,
    role: true,
    avatarUrl: true,
    createdAt: true,
} as const;

@Injectable()
export class AuthService{
    constructor(
        private prisma: PrismaService,
        private jwt: JwtService,
    ){}

    async register(dto: RegisterDto){
        const exits = await this.prisma.user.findFirst({
            where: {
                OR: [
                    {
                        email: dto.email
                    },
                    {
                        username: dto.username
                    }
                ]
            },
        });
        if(exits){
            throw new ConflictException('Email hoac username da duoc su dung');
        }

        const passwordHash = await argon2.hash(dto.password);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                username: dto.username,
                passwordHash
            },
            select: publicUser,
        });
        return {
            user, ...(await this.issueTokens(user))
        };
    }

    async login(dto: LoginDto){
        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            },
        });

        // dung mot thong bao chung cho sai email va sai mat khau
        if(!user || !(await argon2.verify(user.passwordHash, dto.password))){
            throw new UnauthorizedException('Email hoac mat khau khong dung');
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const {passwordHash, ...safeUser} =user;
        return {user: safeUser, ...(await this.issueTokens(user))};
    }
    
    ///  // Đổi refresh token cũ lấy cặp token mới (rotation)
    async refresh(token: string){
        const stored = await this.prisma.refreshToken.findUnique({
            where: {
                tokenHash: hashToken(token)
            },
            include: {
                user: true
            },
        });
        if(!stored) throw new UnauthorizedException('Phien dang nhap khong hop le');

        //Token da bi thu hoi ma van co nguoi dung lai : nghi van bi danh cap
        // thu hoi toan bo phien cua nguoi nay
        if(stored.revokedAt){
            await this.prisma.refreshToken.updateMany({
                where: {
                    userId: stored.userId,
                    revokedAt: null
                },
                data: {
                    revokedAt: new Date()
                },
            });
            throw new UnauthorizedException('Phien dang nhap khong hop le');
        }

        if(stored.expiresAt < new Date()){
            throw new UnauthorizedException('phien dang nhap da het han');
        }

        // thu hoi token cu cap cap token moi
        await this.prisma.refreshToken.update({
            where:{
                id: stored.id
            },
            data:{
                revokedAt: new Date()
            },
        });
        return this.issueTokens(stored.user);
    }

    async logout(token: string){
        await this.prisma.refreshToken.updateMany({
            where: {
                tokenHash: hashToken(token),
                revokedAt: null
            },
            data:{
                revokedAt: new Date()
            },
        });
    }

    getMe(userId: string){
        return this.prisma.user.findUnique({
            where: {
                id: userId
            },
            select: publicUser,
        });
    }

    private async issueTokens(user: {id: string; role: string}){
        //Access token: JWT, 15phut cau hinh trong AuthModule
        const accessToken = await this.jwt.signAsync({
            sub: user.id, //"sub" (subject) là quy ước chung cho id người dùng
            role: user.role,
        });

        const refreshToken = randomBytes(48).toString('hex');
        await this.prisma.refreshToken.create({
            data:{
                userId: user.id,
                tokenHash: hashToken(refreshToken),
                expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
            },
        });
        
        return {
            accessToken,
            refreshToken
        };
    }
}