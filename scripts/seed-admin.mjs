import argon2 from "argon2";
import pg from "pg";

const email = process.argv[2] || "admin@instituicao.gov.br";
const senha = process.argv[3] || "trocar-esta-senha";

const hash = await argon2.hash(senha);
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query(
    `INSERT INTO upde_proc.usuario (nome, email, senha_hash, status, perfil_id)
     VALUES ($1, $2, $3, 'ativo', (SELECT id FROM upde_proc.perfil WHERE nome = 'Administrador'))
     ON CONFLICT DO NOTHING`,
    ["Administrador do Sistema", email, hash]
  );
  console.log("Administrador criado (ou já existente):", email);
} finally {
  await client.end();
}
