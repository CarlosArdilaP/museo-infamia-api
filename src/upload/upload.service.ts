import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseService } from '../firebase/firebase.service';
import { SignedUrlDto } from './dto/signed-url.dto';

const BUCKET = process.env.STORAGE_BUCKET ?? 'museo-infamia-vzla.firebasestorage.app';
const SIGNED_URL_TTL_MS = 15 * 60 * 1000;

@Injectable()
export class UploadService {
  constructor(private readonly firebase: FirebaseService) {}

  async getSignedUrl(dto: SignedUrlDto): Promise<{ signedUrl: string; publicUrl: string; fileName: string }> {
    try {
      const ext = dto.contentType.split('/')[1];
      const fileName = `denuncias/${dto.denunciaId}/${uuidv4()}.${ext}`;

      const bucket = this.firebase.storage.bucket(BUCKET);
      const file = bucket.file(fileName);

      const [signedUrl] = await file.getSignedUrl({
        version: 'v4',
        action: 'write',
        expires: Date.now() + SIGNED_URL_TTL_MS,
        contentType: dto.contentType,
      });

      const publicUrl = `https://storage.googleapis.com/${BUCKET}/${fileName}`;
      return { signedUrl, publicUrl, fileName };
    } catch {
      throw new InternalServerErrorException('Error generando URL de subida');
    }
  }
}
