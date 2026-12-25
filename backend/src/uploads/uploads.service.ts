import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { randomUUID } from "crypto";
import { v2 as cloudinary } from "cloudinary";

interface ArquivoImagem {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class UploadsService {
  async salvarImagem(arquivo: ArquivoImagem) {
    if (!arquivo) throw new BadRequestException("Nenhuma imagem foi enviada.");

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];
    const extensoesPermitidas = [".jpg", ".jpeg", ".png", ".webp"];
    const extensao = arquivo.originalname.substring(arquivo.originalname.lastIndexOf(".")).toLowerCase();

    if (!tiposPermitidos.includes(arquivo.mimetype)) throw new BadRequestException("Formato invalido. Envie JPG, PNG ou WEBP.");
    if (!extensoesPermitidas.includes(extensao)) throw new BadRequestException("Extensão de arquivo não permitida.");
    if (arquivo.size > 5 * 1024 * 1024) throw new BadRequestException("A imagem não pode ultrapassar 5 MB.");

    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) throw new ServiceUnavailableException("Armazenamento de imagens nao configurado.");

    cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });

    try {
      const data = "data:" + arquivo.mimetype + ";base64," + arquivo.buffer.toString("base64");
      const resultado = await cloudinary.uploader.upload(data, { folder: "confortte/produtos", public_id: randomUUID(), resource_type: "image" });
      return { nomeArquivo: resultado.public_id, caminho: resultado.secure_url };
    } catch {
      throw new ServiceUnavailableException("Nao foi possivel armazenar a imagem. Tente novamente.");
    }
  }
}
