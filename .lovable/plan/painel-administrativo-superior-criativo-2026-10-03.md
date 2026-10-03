# Painel Administrativo SUPERIOR CRIATIVO

Esse pedido equivale a um sistema inteiro (tamanho parecido com o da Shopify). Para sair funcionando de verdade, com as ações ligadas entre si, e não só telas bonitas, vou construir em **5 etapas**. Cada etapa já fica pronta para usar quando terminar. O que já existe (Gerador de QR Code, QR Codes fixos, Clientes, Equipe) continua funcionando e vai para dentro do novo painel.

## Etapa 1 — Estrutura + Pedidos + Produtos + Produção (o coração)
- Novo painel em `/admin`, com fundo claro, laranja só nos destaques, menu lateral fixo (que recolhe no celular), barra de cima com busca, notificações, ajuda e perfil (Minha conta / Sair), modo Claro/Escuro/Sistema.
- Busca rápida com Ctrl+K / Cmd+K (pedidos, produtos, clientes, páginas do painel).
- **Início**: cards (vendas, pedidos, ticket médio, clientes, produtos vendidos, com comparação com o período anterior), filtro de período, gráfico, pedidos recentes, mais vendidos, "Precisa da sua atenção", ações rápidas.
- **Produtos**: lista, cadastro completo, variações (cor/tamanho com SKU, preço, estoque e imagem), SEO com prévia do Google, fotos, importar/exportar planilha.
- **A loja passa a mostrar os produtos cadastrados no painel**, e não mais os produtos de exemplo.
- **Pedidos**: lista com filtros, ordenação, seleção de vários, 25/50/100 por página; página do pedido com linha do tempo e ações (marcar pago, produção, rastreio, enviado, cancelar e reembolsar com confirmação, imprimir).
- **Produção 3D** dentro do pedido: status (Aguardando → Pronto), impressora, material, cor, gramas, tempo, responsável.
- **O checkout da loja passa a gerar pedidos reais** (sem pagamento online ainda, só registrado como "Pagamento pendente").
- Registro de **Atividades** (quem fez o quê e quando).

## Etapa 2 — Estoque + Materiais + Custo e Margem
- Estoque (disponível, reservado, em produção, mínimo, status), com histórico de entradas, vendas, ajustes, perdas etc.
- Materiais/filamentos (tipo, marca, cor, peso, preço por kg e por grama, fornecedor).
- Consumo por produto (ex.: 86 g preto + 30 g laranja), com cálculo automático do custo e da margem.
- As ligações entre as partes: pedido pago reserva estoque, produção concluída desconta o filamento, cancelamento devolve.

## Etapa 3 — Clientes + Personalizados + Orçamentos
- Clientes ligados aos pedidos (total gasto, ticket médio, tags, observações).
- O formulário de Personalizados do site passa a salvar de verdade e aparece no painel.
- Área de orçamento (material, máquina, mão de obra, embalagem, margem, preço recomendado). Orçamento aprovado vira pedido.
- QR Codes: histórico, modelos e ligação com o pedido ou cliente.

## Etapa 4 — Descontos + Financeiro + Relatórios
- Descontos (código, automático, frete grátis, %, valor fixo, compre X ganhe Y) funcionando no checkout.
- Financeiro (receita, a receber, reembolsos, taxas, lucro bruto, transações).
- Relatórios de vendas, produtos, clientes, margem, estoque, produção, personalizados e QR Codes.

## Etapa 5 — Conteúdo + Marketing + Configurações + Permissões
- Editar sem código: página inicial, banners, menus, perguntas frequentes e avaliações.
- Marketing: origem das vendas (com links rastreáveis) e campanhas, com espaço para Meta, Google e TikTok Ads no futuro.
- Configurações: dados da empresa, identidade, pagamentos, frete, checkout e notificações.
- Cargos com permissões: Administrador, Produção, Atendimento, Marketing, Financeiro.

## O que fica para depois (precisa de algo seu)
- Cobrança real por Pix ou cartão: precisa escolher e conectar um meio de pagamento.
- Cálculo real dos Correios e transportadoras: precisa de contrato ou acesso.
- Envio de orçamento por e-mail ou WhatsApp automático: precisa configurar o envio.

## Detalhes técnicos
- Novas tabelas no banco com RLS: products, product_variants, orders, order_items, order_events, production_jobs, inventory_movements, materials, product_materials, customers, custom_requests, quotes, discounts, reviews, banners, site_content, settings, activity_log, notifications. `app_role` ganha os cargos novos (production, support, marketing, finance) e a função `has_role` continua sendo a fonte das permissões.
- Escrita sensível (mudar status do pedido, mexer no estoque, aprovar orçamento) feita por funções no banco que fazem tudo de uma vez e gravam no `activity_log`, para os dados nunca ficarem pela metade.
- Rotas em `src/routes/_authenticated/admin/*` com layout próprio. O tema do admin fica isolado numa classe `.admin-theme` em styles.css, para não mexer no visual da loja.
- Os gráficos usam o recharts que já vem no projeto. Tabelas e busca seguem o mesmo padrão de componente em todas as telas.
