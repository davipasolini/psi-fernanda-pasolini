# Estúdio de Posts

Ferramenta privada para gerar ideias, legendas e imagens de Instagram com IA.

## O que tem aqui
- `index.html`, `style.css`, `script.js` → a interface (site)
- `api/generate.js` → função que fala com a OpenAI escondendo a chave da API

## Por que não dá para publicar só no GitHub Pages
GitHub Pages só serve arquivos estáticos. A pasta `api/` precisa rodar em um
servidor (mesmo que "sem servidor"/serverless) para a chave da OpenAI nunca
aparecer no navegador. Por isso vamos usar a **Vercel**, que:
- conecta direto com o seu repositório do GitHub
- roda a pasta `api/` automaticamente
- é gratuita para esse uso

## Passo a passo

### 1. Subir o código pro GitHub
```bash
cd mae-ia-site
git init
git add .
git commit -m "primeira versão"
gh repo create estudio-de-posts --private --source=. --push
```
(ou crie o repositório pelo site do GitHub e faça `git remote add origin` + `git push` manualmente)

### 2. Importar na Vercel
1. Acesse https://vercel.com e entre com sua conta do GitHub
2. Clique em **Add New → Project**
3. Selecione o repositório `estudio-de-posts`
4. Antes de fazer o deploy, vá em **Environment Variables** e adicione:
   - Nome: `OPENAI_API_KEY`
   - Valor: sua chave da OpenAI (começa com `sk-...`)
5. Clique em **Deploy**

Pronto — a Vercel te dá uma URL tipo `estudio-de-posts.vercel.app`, que já
serve tanto o site quanto a função de IA juntos (não precisa do GitHub Pages
separado).

### 3. Trocar a senha de acesso
A senha padrão é `psico123`. Para trocar:
1. Abra https://emn178.github.io/online-tools/sha256.html
2. Digite a nova senha e copie o hash gerado
3. No arquivo `script.js`, substitua o valor de `PASSWORD_HASH` pelo novo hash
4. Salve, faça commit e push — a Vercel atualiza sozinha

**Importante:** essa proteção por senha é simples (roda no navegador), boa o
suficiente para manter curiosos de fora, mas não é um sistema de login
robusto. Não é o lugar para colocar dados sensíveis de pacientes.

## Uso no dia a dia
1. Acessar a URL da Vercel
2. Digitar a senha
3. Escrever o tema do post, escolher tom e formato
4. Gerar a legenda e/ou a imagem
5. Copiar o texto e baixar a imagem para postar direto no Instagram

## Custos
Cada geração de texto e cada imagem consome créditos da sua conta OpenAI
(cobrado por uso, não por assinatura). Geração de imagem custa mais que texto —
vale acompanhar o uso em https://platform.openai.com/usage.
