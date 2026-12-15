import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, senha: string) {
    const administrador = await this.prisma.administrador.findUnique({
      where: { email },
    });

    if (!administrador || !administrador.ativo) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const senhaValida = await compare(senha, administrador.senhaHash);

    if (!senhaValida) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: administrador.id,
      email: administrador.email,
      nome: administrador.nome,
      role: 'admin',
    });

    return {
      accessToken,
      administrador: {
        id: administrador.id,
        nome: administrador.nome,
        email: administrador.email,
      },
    };
  }
}
