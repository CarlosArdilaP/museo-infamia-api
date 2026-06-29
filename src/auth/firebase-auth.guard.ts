import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(private readonly firebase: FirebaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { adminUid?: string }>();
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token de autenticación requerido');
    }

    const token = authHeader.split('Bearer ')[1];

    let decoded: import('firebase-admin').auth.DecodedIdToken;
    try {
      decoded = await this.firebase.auth.verifyIdToken(token);
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }

    const adminDoc = await this.firebase.firestore
      .collection('admins')
      .doc(decoded.uid)
      .get();

    if (!adminDoc.exists) {
      throw new ForbiddenException('No tienes permisos de administrador');
    }

    req.adminUid = decoded.uid;
    return true;
  }
}
