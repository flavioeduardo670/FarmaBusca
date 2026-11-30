# FarmaBusca

Protótipo de um comparador de preços de medicamentos por farmácia, com opção de comparar a compra em uma única loja ou dividir os itens entre lojas.

## Sobre o protótipo

- Busca de medicamentos por nome.
- Cesta com controle de quantidade.
- Comparação de preços para entrega ou retirada.
- Estimativa demonstrativa de distância e prazo a partir do CEP.
- Layout responsivo com suporte a tema claro e escuro.
- Pode ser instalado no celular como aplicativo (PWA), com botão **Instalar app** na página inicial e funcionamento offline.

Os preços, estoques, farmácias, distâncias e prazos são fictícios. O protótipo não consulta serviços externos nem deve ser usado para decisões reais de compra ou saúde.

## Executar localmente

Abra `index.html` em um navegador. Não é necessário instalar dependências ou executar um processo de build.

## Instalar como aplicativo

O site é um PWA (Progressive Web App). Publicado em HTTPS (por exemplo, no GitHub Pages), o botão **Instalar app** aparece na página inicial:

- **Android / Chrome / Edge:** o botão abre a janela de instalação do navegador.
- **iPhone / iPad (Safari):** o botão mostra o passo a passo: Compartilhar → Adicionar à Tela de Início.

Depois de instalado, o FarmaBusca abre em tela cheia, com o ícone da marca, igual ao site. A instalação não funciona abrindo o `index.html` direto do disco; para testar localmente, rode um servidor, por exemplo `python3 -m http.server`, e acesse `http://localhost:8000`.

## Publicar com GitHub Pages

1. Envie os arquivos deste projeto para um repositório no GitHub.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch desejada e a pasta **/(root)** e salve.

O arquivo `index.html` na raiz será usado como página inicial.

## Estrutura

```text
.
├── index.html
├── manifest.webmanifest   # dados do app (nome, ícones, cores)
├── sw.js                  # service worker (cache e modo offline)
├── css/
│   └── styles.css
├── js/
│   ├── script.js          # comparador de preços
│   └── pwa.js             # botão de instalar o app
├── img/
│   ├── logo-farmabusca.png
│   ├── logo-icone.png
│   └── icons/             # ícones do app e favicon
└── README.md
```
