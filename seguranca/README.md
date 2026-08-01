# Portão de segurança — padrão da organização

Estes arquivos existem porque a mesma lição foi paga **três vezes** na casa:
`npm audit` tardio no SD.CTM (10/06/2026), de novo no DUG OPS (22/07) e de novo
no DUG Manifesto (01/08). Nas três, a lição **já estava escrita**.

A causa não era esquecimento: era que **o portão vivia no CI de um repositório
só**, e projeto novo não herda CI de projeto antigo. Por isso ele mora aqui, no
repositório da organização.

## O que tem aqui

| Arquivo | Papel |
|---|---|
| `../workflow-templates/ci-pardal.yml` | o CI (aparece em *Actions → New workflow* de qualquer repo da org) |
| `auditar.mjs` | falha em vulnerabilidade high/critical **sem exceção declarada**, e também quando uma exceção **passa da data de revisão** |
| `varrer-segredos.mjs` | 9 padrões de credencial sobre arquivos versionados, sem dependência externa |
| `pre-push` | portão local: roda o verify antes de publicar na branch padrão (substituto da proteção de branch, que exige plano pago em repo privado) |

## Instalar num projeto

```bash
mkdir -p security .githooks
# copie auditar.mjs e varrer-segredos.mjs para security/
# copie pre-push para .githooks/ e ajuste BRANCH_PADRAO
git config core.hooksPath .githooks
```

No `package.json`:

```json
"scripts": {
  "typecheck": "tsc --noEmit",
  "verify": "npm run typecheck && npm run test && npm run build"
}
```

Crie `security/vulnerabilidades-aceitas.json` com `{ "aceitas": [] }` e, em
*Actions → New workflow*, escolha **CI Pardal Evo Tech**.

## A regra por trás das exceções

Aceitar risco é **decisão explícita e datada**, nunca silêncio. Toda exceção
carrega justificativa técnica (por que não é explorável **neste** produto),
data de aceite e **data de revisão** — vencida, o CI falha. Risco aceito não
pode virar risco esquecido.

## Testar que o portão morde

Portão só vale se falhar quando deve. Verifique nos dois sentidos:

```bash
node security/auditar.mjs          # deve passar
# esvazie "aceitas" e rode de novo  -> deve FALHAR
# retroaja "revisar_ate" e rode     -> deve FALHAR

node security/varrer-segredos.mjs  # deve passar
# plante um token falso num arquivo versionado -> deve FALHAR
```
