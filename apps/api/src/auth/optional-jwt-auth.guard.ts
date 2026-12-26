import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Có token hợp lệ: gắn req.user. Không có token: req.user = null (khách).
// Có token nhưng sai/hết hạn: 401 để frontend biết đường refresh.
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleRequest(err: any, user: any, info: any) {
    if (err) throw err;
    if (user) return user;
    // passport-jwt báo "No auth token" khi request không gửi token
    if (info && info.message !== 'No auth token') throw new UnauthorizedException();
    return null;
  }
}