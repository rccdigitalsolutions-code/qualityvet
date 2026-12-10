# QUALITY VET BOTUCATU — Consultório e Produtos Veterinários

Site institucional + loja + painel administrativo, feito em **HTML5 + CSS3 + JavaScript puro**
(sem frameworks, sem etapa de build, sem serviços pagos). Funciona aberto direto no navegador
(`file://`) ou hospedado em qualquer host estático (GitHub Pages, Netlify, Vercel, hospedagem
comum com FTP, etc.).

---

## 1. Como abrir

**Jeito mais simples:** clique duas vezes em `index.html`.

**Para testar como site real** (recomendado durante o desenvolvimento):

```bash
# na pasta do projeto
python3 -m http.server 8000
# depois abra http://localhost:8000
```

> Observação: os dados ficam gravados no `localStorage` do navegador, **por origem**.
> Um site aberto em `file://` e o mesmo site aberto em `http://localhost` guardam dados
> separados. Por isso, ao publicar, use sempre o mesmo endereço.

---

## 2. Estrutura do projeto

```
Site Qualy Vet/
├── index.html              ← página única (site + painel administrativo)
├── robots.txt              ← instruções para buscadores
├── css/
│   ├── style.css           ← variáveis de cor, layout, cabeçalho, hero, rodapé, menu mobile
│   ├── components.css      ← cards, modais, carrinho, checkout, comprovante, impressão
│   └── admin.css           ← login, painel, agenda (dia/semana/mês), campos de imagem, backup
├── js/
│   ├── utils.js            ← ícones, formatação (R$, datas), toasts, modais, confirmações
│   ├── store.js            ← estado padrão, salvamento (localStorage), export/import de backup
│   ├── agenda.js           ← horários, conflitos, protocolos, histórico, regras de data
│   ├── cart.js             ← carrinho, pagamento, troco, comprovante, mensagem de WhatsApp
│   ├── public.js           ← renderização do site público e envio de agendamento
│   └── admin.js            ← login, todas as telas e cadastros do painel
├── assets/
│   ├── logo.svg            ← logo provisório (substituir pelo oficial)
│   └── img/                ← fotos do site (19 imagens)
└── README.md
```

Os scripts são carregados como `<script>` tradicional (não módulos) de propósito:
assim tudo funciona até mesmo abrindo o arquivo com duplo clique.

---

## 3. Área administrativa

- **Como entrar:** clique no ícone de escudo no cabeçalho, no link “Área Administrativa”
  do rodapé, ou abra `index.html#admin`.
- **Usuário:** `qualityvetadmin`
- **Senha:** `QualityVet@2026`

> A sessão vale enquanto a aba do navegador estiver aberta (é gravada em `sessionStorage`).
> Ao fechar a aba, é preciso entrar novamente.

### O que dá para fazer no painel

| Menu | Funções |
|---|---|
| Dashboard | Resumo do dia, notificações de novas solicitações e pedidos |
| Agenda | Visualização em dia/semana/mês, criar, confirmar, reagendar, concluir e cancelar atendimentos; escolher profissional, duração, antecedência mínima, horários de atendimento, almoço e bloqueios; histórico de alterações |
| Pedidos | Lista dos pedidos da loja, status, envio da confirmação pelo WhatsApp |
| Produtos | Cadastro completo, preço/promoção, estoque, categoria, imagens |
| Serviços | O que o consultório oferece (o que estiver cadastrado aparece no site) |
| Profissionais | Veterinários e equipe (nome, especialidade, CRMV) — **só aparecem no site quando cadastrados** |
| Avaliações | Aprovar/reprovar depoimentos enviados pelos clientes |
| Blog | Artigos do site |
| Imagens e Banners | Upload (JPG, JPEG, PNG, WEBP → salvo em Base64) **ou** URL, com pré-visualização |
| Configurações | Dados da clínica: WhatsApp, endereço, redes sociais, horários, **chave PIX** |
| Backup | Exportar `.json`, validar, restaurar tudo ou só alguns itens |

### Regras importantes da agenda

- Não é possível ter **dois atendimentos confirmados para o mesmo profissional no mesmo horário**
  (o sistema bloqueia e avisa o motivo).
- Horários bloqueados, almoço, dias fechados e antecedência mínima são respeitados
  tanto no painel quanto no site público.
- Toda solicitação feita no site nasce como **“Aguardando confirmação”**, gera um
  protocolo (`QV-AAAA-MMDD-NN`) e oferece o encaminhamento pelo WhatsApp.
- Datas no passado e horários já ocupados não aparecem para o cliente.

---

## 4. Como os dados são guardados

Tudo fica no `localStorage` do navegador, nas chaves:

| Chave | Conteúdo |
|---|---|
| `qv_state_v1` | Estado completo (produtos, serviços, agenda, pedidos, configurações…) |
| `qv_cart_v1` | Carrinho de compras (fica de fora do backup) |
| `qv_admin_session` | Sessão do painel (`sessionStorage`) |

**Backup (obrigatório antes de trocar de computador/navegador):**
`Painel → Backup → Exportar JSON`. Para restaurar: importe o arquivo e escolha entre
**substituir tudo** ou **restaurar apenas os itens selecionados** (o sistema valida o
arquivo e recusa backups corrompidos).

> ⚠️ Como não há servidor, os dados **não sincronizam** entre celulares/computadores
> diferentes. Para manter a agenda em dia em vários aparelhos, o fluxo é: exportar o JSON
> no aparelho A → importar no aparelho B (ou usar o WhatsApp como canal de confirmação).

---

## 5. Trocando logo, fotos e textos

- **Logo oficial:** substitua o arquivo `assets/logo.svg` mantendo o mesmo nome (ou atualize
  as referências em `index.html`). O logo aparece no cabeçalho, menu mobile, rodapé,
  tela de login do painel e no comprovante do pedido.
- **Fotos:** troque os arquivos em `assets/img/` mantendo os nomes, ou cadastre novas
  imagens direto no painel (Imagens e Banners → upload ou URL).
- **Cores:** todas as cores são variáveis no topo do `css/style.css`
  (`--green #08783B`, `--green-dark #07552D`, `--green-light #15945A`,
  `--green-soft #EAF5EE`, `--bg #F8FAF8`, `--gray-text #68746D`,
  `--text #172B22`, `--border #E5ECE7`, `--gold #D5A65B`…).
- **WhatsApp, endereço, redes:** painel → Configurações. O número usado é
  `5514998781807` — exibido como **(14) 99878-1807**.

---

## 6. Sobre pedidos, pagamentos e privacidade

- O pedido gera um **comprovante com o logo**, com botão **Imprimir / Salvar em PDF**.
- O comprovante deixa explícito que é um **registro de pedido e não confirmação de
  pagamento recebido** — o pagamento é combinado com a equipe.
- **Formas de pagamento no checkout:** dinheiro (com cálculo de troco), **PIX**,
  débito e crédito.
  - **PIX:** cadastre a chave em `Painel → Configurações → Dados da empresa → Chave PIX`.
    Com a chave cadastrada, ela aparece no checkout e no comprovante com botão
    **“Copiar chave PIX”**. Sem chave, o site avisa que a chave/QR Code será enviada
    pelo WhatsApp depois de finalizar o pedido.
- O site contém modais de **Política de Privacidade** e **Termos de Uso** (LGPD) acessíveis
  pelo rodapé.
- Não há coleta de dados em servidores: nome, telefone e dados do pet ficam apenas no
  navegador de quem preencheu, além do que for encaminhado pelo WhatsApp.

---

## 7. A loja no site público

- **1ª página (visão resumida):** na seção “Produtos”, a visão *Todos* mostra
  **apenas 1 produto por categoria**, organizado por categoria — limpo e leve,
  mesmo com catálogos grandes.
- **Botão “Ver visualização completa”:** logo abaixo da listagem, um botão abre a
  **visualização completa de todos os produtos, também organizados por categoria**
  (uma seção por categoria, com todos os seus produtos). O mesmo botão
  (“Voltar à visão resumida”) retorna à 1ª página.
- **“Ver todos os N →”:** em cada categoria da visão resumida, filtra a listagem
  pela categoria escolhida.
- **Paginação:** ao escolher uma categoria ou buscar, a listagem pagina por
  **12 produtos por página** — nada é renderizado de uma vez em excesso (pensado
  para catálogos com 150+ produtos).
- **Descrição resumida:** os cards cortam a descrição em 3 linhas com reticências (…);
  a descrição completa fica na página do produto.
- **Página do produto:** clique na **foto**, no **título** ou em
  **“Ver detalhes do produto”** para abrir a página individual
  (`index.html#produto/id`), com descrição completa, preço/promoção, disponibilidade,
  adicionar ao carrinho e WhatsApp. O link pode ser compartilhado (deep link) e há
  botão **“← Voltar para todos os produtos”**.

---

## 8. SEO e acessibilidade

- Título, meta description, Open Graph, canonical, `robots.txt` e textos alternativos
  (`alt`) em todas as imagens.
- Estrutura semântica (header/main/section/footer), navegação por teclado, foco visível,
  labels nos formulários e contraste de cores verificado.
- Auditoria Lighthouse: **Acessibilidade 100 · Boas Práticas 100 · SEO 100**.

---

## 9. Navegadores suportados

Chrome, Edge, Firefox e Safari atuais (últimos 2 anos). Sem suporte a IE.
Agradecimento e responsividade testados de 320px até telas large, **sem rolagem horizontal**.
