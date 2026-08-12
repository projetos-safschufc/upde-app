import argon2 from "argon2";

export const hashPassword = (senha: string) => argon2.hash(senha);
export const verifyPassword = (hash: string, senha: string) => argon2.verify(hash, senha);
