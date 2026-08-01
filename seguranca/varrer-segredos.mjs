#!/usr/bin/env node
/**
 * Varredura de segredos em arquivos VERSIONADOS.
 *
 * Sem dependência externa por desenho: um portão de segurança que depende de
 * ação de terceiro é uma superfície de ataque a mais na cadeia de build.
 *
 * Uso: node security/varrer-segredos.mjs
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PADROES = [
  { nome: 'Token do GitHub',        re: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/ },
  { nome: 'Chave da OpenAI',        re: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { nome: 'Chave da Anthropic',     re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/ },
  { nome: 'Access key da AWS',      re: /\bAKIA[0-9A-Z]{16}\b/ },
  { nome: 'Chave privada',          re: /-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { nome: 'Chave de API do Google', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { nome: 'Token do Slack',         re: /\bxox[abprs]-[0-9A-Za-z-]{10,}\b/ },
  { nome: 'URL com credencial',     re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:[^\s/@]{4,}@/i },
  { nome: 'Segredo atribuído',      re: /\b(api[_-]?key|secret|token|senha|password|passwd)\s*[:=]\s*["'][^"'\s]{12,}["']/i },
];

// Onde segredo de mentira é esperado: exemplo, teste e a própria varredura.
const IGNORAR_CAMINHO = /(^|\/)(security\/varrer-segredos\.mjs|package-lock\.json)$|\.(test|spec)\.(ts|tsx|js|jsx)$|(^|\/)__tests__\//;
const BINARIO = /\.(png|jpe?g|gif|webp|ico|pdf|zip|woff2?|ttf|eot|mp4|webm)$/i;

const arquivos = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .map((f) => f.trim())
  .filter(Boolean)
  .filter((f) => !BINARIO.test(f) && !IGNORAR_CAMINHO.test(f));

const achados = [];

for (const arquivo of arquivos) {
  let conteudo;
  try {
    conteudo = readFileSync(arquivo, 'utf8');
  } catch {
    continue; // ilegível como texto: ignora
  }
  const linhas = conteudo.split('\n');
  for (const { nome, re } of PADROES) {
    linhas.forEach((linha, i) => {
      if (linha.length > 2000) return; // linha minificada: ruído
      if (re.test(linha)) {
        achados.push({ arquivo, linha: i + 1, nome });
      }
    });
  }
}

if (achados.length > 0) {
  console.error(`\n[FALHA] ${achados.length} possível(is) segredo(s) em arquivo versionado:\n`);
  for (const a of achados) {
    console.error(`  ${a.arquivo}:${a.linha} — ${a.nome}`);
  }
  console.error('\n  Remova o segredo, rotacione a credencial e considere que');
  console.error('  o histórico do git a preserva mesmo depois do commit de remoção.\n');
  process.exit(1);
}

console.log(`[ok] Nenhum segredo encontrado em ${arquivos.length} arquivos versionados.`);
