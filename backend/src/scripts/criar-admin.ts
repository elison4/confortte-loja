import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";

async function main() {
  const nome = process.env.ADMIN_NOME;
  const email = process.env.ADMIN_EMAIL;
  const senha = process.env.ADMIN_PASSWORD;
  if (!nome || !email || !senha || senha.length < 12) {
    throw new Error("Informe nome, email e senha com pelo menos 12 caracteres.");
  }
  const prisma = new PrismaService();
  try {
    await prisma.$connect();
    const existente = await prisma.administrador.findUnique({ where: { email } });
    if (existente) throw new Error("Já existe um administrador com esse email.");
    await prisma.administrador.create({
      data: { nome, email, senhaHash: await hash(senha, 12), ativo: true },
    });
    console.log("Administrador criado com sucesso.");
  } finally {
    await prisma.$disconnect();
  }
}
main().catch((erro) => { console.error(erro.message); process.exit(1); });
