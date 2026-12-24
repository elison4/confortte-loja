import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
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

  async alterarSenha(
    administradorId: number,
    senhaAtual: string,
    novaSenha: string,
  ) {
    if (!Number.isInteger(administradorId) || administradorId <= 0) {
      throw new UnauthorizedException('Sessão administrativa inválida.');
    }

    if (
      typeof senhaAtual !== 'string' ||
      typeof novaSenha !== 'string' ||
      !senhaAtual ||
      novaSenha.length < 8
    ) {
      throw new BadRequestException(
        'A nova senha precisa ter pelo menos 8 caracteres.',
      );
    }

    if (senhaAtual === novaSenha) {
      throw new BadRequestException(
        'A nova senha deve ser diferente da atual.',
      );
    }

    const administrador = await this.prisma.administrador.findUnique({
      where: { id: administradorId },
    });

    if (!administrador || !administrador.ativo) {
      throw new UnauthorizedException('Administrador não autorizado.');
    }

    const senhaValida = await compare(
      senhaAtual,
      administrador.senhaHash,
    );

    if (!senhaValida) {
      throw new UnauthorizedException('A senha atual está incorreta.');
    }

    const senhaHash = await hash(novaSenha, 12);

    await this.prisma.administrador.update({
      where: { id: administradorId },
      data: { senhaHash },
    });

    return { mensagem: 'Senha alterada com sucesso.' };
  }
}
