# DJEN Proxy

Proxy brasileiro para a API do CNJ (DJEN), usado pelo AdvOrdo.

## Como subir no Railway.app

1. Acesse railway.app e crie uma conta (gratuito)
2. Clique em "New Project" → "Deploy from GitHub repo"
3. Suba estes arquivos num repositório GitHub novo (ex: `advordo-djen-proxy`)
4. O Railway detecta automaticamente e faz o deploy

## Variável de ambiente obrigatória

No painel do Railway, vá em "Variables" e adicione:
- `PROXY_SECRET` = uma senha qualquer (ex: `advordo2026`)

Anote essa senha — você vai precisar colocar no Vercel também.

## Testar se funcionou

Após o deploy, o Railway te dá uma URL (ex: `https://djen-proxy-production.up.railway.app`).

Acesse no navegador: `https://SUA-URL/health`

Deve aparecer: `{"ok":true,"msg":"Proxy DJEN ativo"}`

## Variável que vai no Vercel (AdvOrdo)

No painel do Vercel, adicione:
- `DJEN_PROXY_URL` = a URL do Railway (ex: `https://djen-proxy-production.up.railway.app`)
- `DJEN_PROXY_SECRET` = a mesma senha que você colocou no Railway
