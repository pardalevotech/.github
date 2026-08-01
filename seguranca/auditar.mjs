#!/usr/bin/env node
/**
 * Portão de auditoria de dependências.
 *
 * Falha (exit 1) se houver vulnerabilidade high/critical que NÃO esteja
 * declarada em `vulnerabilidades-aceitas.json` — e falha também quando uma
 * exceção passa da data de revisão, para que risco aceito não vire risco
 * esquecido.
 *
 * Uso: node security/auditar.mjs
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const aqui = dirname(fileURLToPath(import.meta.url));
const GRAVES = new Set(['high', 'critical']);

function lerAceitas() {
  try {
    const bruto = readFileSync(join(aqui, 'vulnerabilidades-aceitas.json'), 'utf8');
    return JSON.parse(bruto).aceitas ?? [];
  } catch {
    return [];
  }
}

function rodarAudit() {
  try {
    // exit != 0 quando há vulnerabilidade; a saída JSON vem no stdout de todo jeito
    return JSON.parse(execFileSync('npm', ['audit', '--json'], {
      encoding: 'utf8', shell: process.platform === 'win32',
    }));
  } catch (e) {
    if (e.stdout) return JSON.parse(e.stdout);
    throw e;
  }
}

const aceitas = lerAceitas();
const hoje = new Date().toISOString().slice(0, 10);
const relatorio = rodarAudit();
const vulns = Object.values(relatorio.vulnerabilities ?? {});

const naoAceitas = [];
const usadas = new Set();

for (const v of vulns) {
  if (!GRAVES.has(v.severity)) continue;
  for (const via of v.via) {
    if (typeof via !== 'object' || !via.url) continue;
    const id = via.url.split('/').pop();
    const aceita = aceitas.find((a) => a.id === id);
    if (aceita) { usadas.add(id); continue; }
    naoAceitas.push({ pacote: v.name, id, titulo: via.title, severidade: v.severity });
  }
}

const vencidas = aceitas.filter((a) => a.revisar_ate && a.revisar_ate < hoje);
const orfas = aceitas.filter((a) => !usadas.has(a.id));

let falhou = false;

if (naoAceitas.length > 0) {
  falhou = true;
  console.error(`\n[FALHA] ${naoAceitas.length} vulnerabilidade(s) grave(s) sem exceção declarada:\n`);
  for (const v of naoAceitas) {
    console.error(`  ${v.severidade.toUpperCase()} ${v.pacote} — ${v.titulo}`);
    console.error(`     ${v.id}\n`);
  }
  console.error('  Corrija, ou declare a exceção com justificativa e data de');
  console.error('  revisão em security/vulnerabilidades-aceitas.json.\n');
}

if (vencidas.length > 0) {
  falhou = true;
  console.error('[FALHA] Exceção vencida — risco aceito virou risco esquecido:\n');
  for (const a of vencidas) {
    console.error(`  ${a.id} (${a.pacote}) — revisar até ${a.revisar_ate}, hoje é ${hoje}\n`);
  }
}

if (orfas.length > 0) {
  console.warn('[aviso] Exceções que não correspondem a nenhuma vulnerabilidade atual');
  console.warn('        (a falha provavelmente foi corrigida — remova a entrada):');
  for (const a of orfas) console.warn(`  ${a.id} (${a.pacote})`);
  console.warn('');
}

if (!falhou) {
  const n = usadas.size;
  console.log(`[ok] Nenhuma vulnerabilidade grave sem tratamento${n ? ` (${n} exceção(ões) declarada(s) e dentro do prazo)` : ''}.`);
}

process.exit(falhou ? 1 : 0);
