import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength } from 'class-validator';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AllowedMime = (typeof ALLOWED)[number];

export class SignedUrlDto {
  @ApiProperty({
    enum: ALLOWED,
    example: 'image/jpeg',
    description: 'Tipo MIME del archivo a subir',
  })
  @IsIn(ALLOWED)
  contentType: AllowedMime;

  @ApiProperty({ example: 'abc123', description: 'ID provisional de la denuncia (uuid v4)' })
  @IsString()
  @MaxLength(50)
  denunciaId: string;
}
