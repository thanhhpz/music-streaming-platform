import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { Role } from "../generated/prisma/enums";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(
        config: ConfigService
    ){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false, //token het han thi tu choi
            secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        });
    }

    // Chạy sau khi chữ ký và hạn đã hợp lệ; giá trị trả về được gắn vào req.user
    validate(payload: {sub: string; role: string}) {
        return {
            id: payload.sub,
            role: payload.role
        };
    }
}