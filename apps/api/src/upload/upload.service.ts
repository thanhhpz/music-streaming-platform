import { BadGatewayException, BadRequestException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { v2 as cloudinary,UploadApiOptions,UploadApiResponse } from 'cloudinary';
import { MAX_AUDIO_BYTES, MAX_IMAGE_BYTES } from "./upload.constants";
import { detectKind } from "./file-signature";

@Injectable()
export class UploadService {
  private logger = new Logger(UploadService.name);

  constructor(config: ConfigService) {
    cloudinary.config({
      cloud_name: config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
  }

  // Kiểm tra (không tốn tiền, gọi TRƯỚC khi upload)
  assertAudio(file: Express.Multer.File) {
    if (file.size > MAX_AUDIO_BYTES) {
      throw new BadRequestException('File audio tối đa 20MB');
    }
    // Không tin file.mimetype / đuôi file: đọc nội dung thật
    if (detectKind(file.buffer) !== 'audio') {
      throw new BadRequestException('File không phải audio hợp lệ (mp3, m4a, ogg, wav)');
    }
  }

  assertImage(file: Express.Multer.File) {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new BadRequestException('Ảnh tối đa 5MB');
    }
    if (detectKind(file.buffer) !== 'image') {
      throw new BadRequestException('File không phải ảnh hợp lệ (png, jpg, webp)');
    }
  }

  // Upload
  async uploadAudio(file: Express.Multer.File) {
    // Âm thanh dùng resource_type "video" của Cloudinary
    const res = await this.stream(file.buffer, {
      resource_type: 'video',
      folder: 'music-app/audio',
    });
    const duration = Math.round(Number(res.duration ?? 0));
    if (!duration) {
      throw new BadRequestException('Không đọc được thời lượng của file audio');
    }
    return { url: res.secure_url, duration };
  }

  async uploadImage(file: Express.Multer.File, folder: string) {
    const res = await this.stream(file.buffer, {
      resource_type: 'image',
      folder,
    });
    return res.secure_url;
  }

  // upload_stream dùng callback, bọc lại thành Promise để dùng await
  private stream(buffer: Buffer, options: UploadApiOptions) {
    return new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(options, (error, result) => {
          if (error || !result) return reject(error ?? new Error('Không có kết quả'));
          resolve(result);
        })
        .end(buffer);
    }).catch((err) => {
      this.logger.error('Upload Cloudinary thất bại', err);
      throw new BadGatewayException('Không upload được file, thử lại sau');
    });
  }
}