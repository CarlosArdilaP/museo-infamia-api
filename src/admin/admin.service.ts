import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import * as admin from 'firebase-admin';
import { FirebaseService } from '../firebase/firebase.service';
import { ModerarDenunciaDto } from './dto/moderar-denuncia.dto';
import { DenunciaAdminResponseDto, EstadoAdmin } from './dto/denuncia-admin-response.dto';

@Injectable()
export class AdminService {
  constructor(private readonly firebase: FirebaseService) {}

  async findByEstado(estado: EstadoAdmin): Promise<DenunciaAdminResponseDto[]> {
    try {
      const snap = await this.firebase.firestore
        .collection('denuncias')
        .where('estado', '==', estado)
        .orderBy('creado_en', 'desc')
        .limit(200)
        .get();

      return snap.docs.map((doc) => this.toAdminResponse(doc));
    } catch {
      throw new InternalServerErrorException('Error al obtener denuncias');
    }
  }

  async moderar(id: string, dto: ModerarDenunciaDto, adminUid: string): Promise<{ id: string; estado: string }> {
    const ref = this.firebase.firestore.collection('denuncias').doc(id);
    const doc = await ref.get();

    if (!doc.exists) throw new NotFoundException(`Denuncia ${id} no encontrada`);

    try {
      await ref.update({
        estado: dto.estado,
        nota_moderacion: dto.nota?.trim() ?? '',
        moderado_en: admin.firestore.FieldValue.serverTimestamp(),
        moderado_por: adminUid,
      });

      return { id, estado: dto.estado };
    } catch {
      throw new InternalServerErrorException('Error al actualizar la denuncia');
    }
  }

  async eliminar(id: string): Promise<{ id: string }> {
    const ref = this.firebase.firestore.collection('denuncias').doc(id);
    const doc = await ref.get();

    if (!doc.exists) throw new NotFoundException(`Denuncia ${id} no encontrada`);

    try {
      await ref.delete();
      return { id };
    } catch {
      throw new InternalServerErrorException('Error al eliminar la denuncia');
    }
  }

  private toAdminResponse(doc: admin.firestore.QueryDocumentSnapshot): DenunciaAdminResponseDto {
    const d = doc.data();
    return {
      id: doc.id,
      titulo: d['titulo'],
      descripcion: d['descripcion'],
      ubicacion: d['ubicacion'] ?? '',
      fecha_incidente: d['fecha_incidente'] ?? null,
      nombre: d['nombre'] ?? 'Anónimo',
      links: d['links'] ?? [],
      imagenes: d['imagenes'] ?? [],
      estado: d['estado'],
      nota_moderacion: d['nota_moderacion'],
      moderado_en: d['moderado_en'] instanceof admin.firestore.Timestamp ? d['moderado_en'].toDate() : null,
      moderado_por: d['moderado_por'],
      creado_en: d['creado_en'] instanceof admin.firestore.Timestamp ? d['creado_en'].toDate() : null,
    };
  }
}
