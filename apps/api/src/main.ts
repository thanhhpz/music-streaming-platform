import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1'); // mọi route đều bắt đầu bằng /api/v1
  app.use(cookieParser()); // đọc cookie vào req.cookies
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // bo cac fied khong khai bao trong dto
      forbidNonWhitelisted: true, // gui field la thi bao loi 400
      transform: true, // tu ep kieu: "2" chuoi tren URL thanh so 2
    }),
  );
  app.enableCors({ origin: 'http://localhost:3000', credentials: true });
  await app.listen(4000);
}
bootstrap();