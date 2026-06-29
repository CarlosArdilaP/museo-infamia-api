import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DenunciaResponseDto } from '../../denuncias/dto/denuncia-response.dto';

export type EstadoAdmin = 'pendiente' | 'aprobada' | 'rechazada';

export class DenunciaAdminResponseDto extends DenunciaResponseDto {
  @ApiProperty({ enum: ['pendiente', 'aprobada', 'rechazada'], example: 'pendiente' })
  estado: EstadoAdmin;

  @ApiPropertyOptional()
  nota_moderacion?: string;

  @ApiPropertyOptional()
  moderado_en?: Date | null;

  @ApiPropertyOptional()
  moderado_por?: string;
}
