import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  existsSync,
  mkdirSync,
  writeFileSync,
} from 'fs';
import { join } from 'path';

interface ArquivoImagem {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class UploadsService {
  private readonly pastaUploads = join(
    process.cwd(),
    'uploads',
  );

  constructor() {
    if (!existsSync(this.pastaUploads)) {
      mkdirSync(this.pastaUploads, { recursive: true });
    }
  }

  salvarImagem(arquivo: ArquivoImagem) {
    if (!arquivo) {
      throw new BadRequestException(
        'Nenhuma imagem foi enviada.',
      );
    }

    const tiposPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!tiposPermitidos.includes(arquivo.mimetype)) {
      throw new BadRequestException(
        'Formato inválido. Envie uma imagem JPG, PNG ou WEBP.',
      );
    }

    const extensoesPermitidas = [
      '.jpg',
      '.jpeg',
      '.png',
      '.webp',
    ];

    const extensao = arquivo.originalname
      .substring(arquivo.originalname.lastIndexOf('.'))
      .toLowerCase();

    if (!extensoesPermitidas.includes(extensao)) {
      throw new BadRequestException(
        'Extensão de arquivo não permitida.',
      );
    }

    const tamanhoMaximo = 5 * 1024 * 1024;

    if (arquivo.size > tamanhoMaximo) {
      throw new BadRequestException(
        'A imagem não pode ultrapassar 5 MB.',
      );
    }

    const nomeArquivo = `${randomUUID()}${extensao}`;

    const caminhoCompleto = join(
      this.pastaUploads,
      nomeArquivo,
    );

    writeFileSync(caminhoCompleto, arquivo.buffer);

    return {
      nomeArquivo,
      caminho: `/uploads/${nomeArquivo}`,
    };
  }
}