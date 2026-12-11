# Pamela Mendonça | Confeitaria Afetiva — Loja boutique

Projeto estático (HTML, CSS e JavaScript), sem dependências de build.

## Abrir e publicar
Abra `index.html` no navegador ou sirva a pasta com `npx serve .`. Para publicar na Vercel, selecione o projeto estático (Framework Preset: Other), sem comando de build; mantenha todos os arquivos na raiz do site.

## O que mudou
- Página inicial editorial com uma única fotografia do cardápio, sem molduras vazias.
- Navegação de loja, categorias horizontais, pesquisa, vitrine de produtos, opções e preços expansíveis, carrinho lateral.
- Seção de apresentação da Pamela, presentes e carrossel de fotos no estilo Instagram, com navegação por setas e gesto de arrastar no celular.
- Cardápio, personalização, datas e regras comerciais preservados, envio do resumo por WhatsApp.
- Layout responsivo, animações suaves e respeito a `prefers-reduced-motion`.

## Fotos e conteúdo
As fotos disponíveis foram extraídas do PDF do cardápio fornecido. Para categorias sem foto específica, a vitrine apresenta um ícone decorativo. Não há retrato da Pamela no ZIP original; a seção usa uma foto de produto e a marca.
Para incluir fotos próprias, adicione os arquivos JPG em `assets/fotos/` e atualize a lista `photos` no início de `js/app.js` (nomes sem extensão). Para kits, altere também a primeira coluna das entradas em `M` para o nome do arquivo de cada kit.
O carrossel utiliza imagens do cardápio, não um feed conectado ao Instagram. Em `js/config.js`, substitua cada imagem, título e link pelo conteúdo real de uma publicação, quando disponível.

## Configuração
- `js/data.js`: preços em centavos, tamanhos, sabores e regras.
- `js/config.js`: contato, Instagram, datas bloqueadas e carrossel.
- `assets/logo.png`: logomarca original; `assets/logo-web.webp`: versão otimizada para o site.

## Testes
`node tests/rules.test.js` e `node --check js/app.js`.

## Limites
Esta versão continua estática. Não possui banco de dados, painel administrativo, upload persistente nem IA. Links e descrições de referência seguem no resumo do WhatsApp; as fotos do cliente devem ser anexadas manualmente na conversa. O envio efetivo e a disponibilidade são confirmados no WhatsApp. Os itens e os dados preenchidos ficam no navegador. O Instagram não foi conectado a uma API. Não há publicação externa automática.
