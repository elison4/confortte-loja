import {
  Body,
  Controller,
  Post,
  Patch,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dados: LoginDto) {
    return this.authService.login(dados.email, dados.senha);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('alterar-senha')
  alterarSenha(
    @Req() request: any,
    @Body() dados: { senhaAtual?: string; novaSenha?: string },
  ) {
    if (
      typeof dados?.senhaAtual !== 'string' ||
      typeof dados?.novaSenha !== 'string'
    ) {
      throw new BadRequestException('Preencha os campos de senha.');
    }

    return this.authService.alterarSenha(
      Number(request.user.sub),
      dados.senhaAtual,
      dados.novaSenha,
    );
  }
}
