import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { Request } from 'express';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { AdminService } from './admin.service';
import { ModerarDenunciaDto } from './dto/moderar-denuncia.dto';
import { DenunciaAdminResponseDto, EstadoAdmin } from './dto/denuncia-admin-response.dto';

@ApiTags('admin')
@ApiBearerAuth('firebase-jwt')
@UseGuards(FirebaseAuthGuard)
@Controller('admin/denuncias')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get()
  @ApiOperation({ summary: 'Listar denuncias por estado' })
  @ApiQuery({ name: 'estado', enum: ['pendiente', 'aprobada', 'rechazada'], required: false })
  @ApiResponse({ status: 200, type: [DenunciaAdminResponseDto] })
  findAll(@Query('estado') estado: EstadoAdmin = 'pendiente'): Promise<DenunciaAdminResponseDto[]> {
    return this.service.findByEstado(estado);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Aprobar o rechazar una denuncia' })
  @ApiParam({ name: 'id', description: 'ID de la denuncia en Firestore' })
  @ApiResponse({ status: 200, schema: { example: { id: 'abc123', estado: 'aprobada' } } })
  @ApiResponse({ status: 404, description: 'Denuncia no encontrada' })
  moderar(
    @Param('id') id: string,
    @Body() dto: ModerarDenunciaDto,
    @Req() req: Request & { adminUid: string },
  ) {
    return this.service.moderar(id, dto, req.adminUid);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar denuncia permanentemente' })
  @ApiParam({ name: 'id', description: 'ID de la denuncia en Firestore' })
  @ApiResponse({ status: 200, schema: { example: { id: 'abc123' } } })
  @ApiResponse({ status: 404, description: 'Denuncia no encontrada' })
  eliminar(@Param('id') id: string) {
    return this.service.eliminar(id);
  }
}
