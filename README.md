# FilipeSyncs

Pasta de sincronização entre `C:\Users\JCPereira\Desktop\Filipe Pereira` e o GitHub **filipepereira411**, com dashboard publicado (HTML + CSS + JS) no Vercel.

## Como funciona

`sync.js` (Node, sem dependências) lê **apenas os filhos directos** da pasta `Filipe Pereira` que tenham `.git`, recolhe origin/branch/estado/último commit e gera `js/projetos.js`, que o dashboard usa.

```powershell
cd "C:\Users\JCPereira\Desktop\Filipe Pereira\FilipeSyncs"
node sync.js           # só leitura + gera js/projetos.js
node sync.js --pull    # git pull --ff-only nos repos do filipepereira411
node sync.js --push    # git push origin <branch> nos repos do filipepereira411
```

- Nunca faz push nem pull sem a flag explícita.
- Nunca faz varrimento recursivo (evita `node_modules`, `AppData`, etc.).
- Só actua em repositórios cujo `origin` contenha `github.com/filipepereira411/`.

## Estrutura

```text
FilipeSyncs/
├── index.html       # dashboard
├── css/estilo.css
├── js/projetos.js   # gerado por sync.js
├── js/app.js
├── sync.js          # ferramenta de sync real
├── vercel.json
└── README.md
```

## Publicação

- GitHub: https://github.com/filipepereira411/FilipeSyncs
- Vercel: https://filipesyncs.vercel.app
