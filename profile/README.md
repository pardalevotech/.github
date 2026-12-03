# Pardal Evo Tech

Software para operações críticas — aviação, manutenção e processos que não
admitem erro silencioso.

## Entrando no ambiente (máquina nova)

Todo o processo é orientado a partir dos nossos repositórios. **Um único passo
depende de você: autenticar no GitHub** — é o portão que identifica quem entra,
e por isso não é (nem deve ser) automatizado.

### Passo 1 — instale o Claude Code

https://claude.com/claude-code

### Passo 2 — cole isto no Claude Code

```text
Prepare esta máquina para a Pardal Evo Tech: instale Git, Node.js LTS e o
GitHub CLI via winget; rode `gh auth login -h github.com -p https --web` e
aguarde eu aprovar no navegador; depois clone github.com/pardalevotech/evo-tech
e execute setup\bootstrap.ps1 de lá.
```

O script assume a partir daí: instala o resto das ferramentas, configura a
assinatura dos commits, clona as bases de conhecimento, instala as travas de
segurança do ambiente e lista o que ainda depende de você — incluindo os
conectores do Claude, que são por pessoa e precisam ser verificados um a um.

### Passo 3 — leia antes de escrever a primeira linha

Depois do clone, o `SETUP.md` e o `MAPA.md` do `evo-tech` explicam o protocolo
de trabalho e onde consultar cada tipo de dúvida.

---

**Sem acesso ainda?** Peça o convite para a organização no GitHub e acesso às
pastas do Google Drive do seu projeto — o passo 2 exige os dois para funcionar
por completo.
