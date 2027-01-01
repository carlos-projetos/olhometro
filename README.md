# Olhômetro Digital — Nova Andradina/MS

Aplicação pública, gratuita e sem cadastro para consultar informações públicas sobre os 13 vereadores de Nova Andradina/MS, diárias, atuação legislativa, recursos e emendas, despesas da Câmara e fontes oficiais.

**Idealizador e criador:** Carlos Eduardo Azevedo Rodrigues  
**Formação:** Tecnólogo em Gestão da Tecnologia da Informação — UNIFRAN (2017)  
**Natureza:** iniciativa independente, educativa e não comercial de transparência cidadã. Não é página oficial da Câmara Municipal e não substitui os portais oficiais.

## Publicação no GitHub Pages

Esta pasta é a versão estática corrigida para repositório de projeto do GitHub Pages, por exemplo `https://carlos-projetos.github.io/olhometro/`.

- CSS, JavaScript, dados, favicon, imagem social e fotos usam caminhos relativos (`./...`).
- As telas internas usam rotas por fragmento (`#/vereadores`, `#/diarias`, `#/vereadores/<slug>`), sem depender de redirecionamento do servidor.
- Os 13 perfis são gerados a partir de `dados.json`; as 13 fotos ficam em `vereadores/`.
- `404.html` converte endereços antigos, como `/olhometro/vereadores/<slug>`, para a rota equivalente com `#`.

Para publicar, envie **todos os arquivos desta pasta** para a raiz do repositório, mantendo a pasta `vereadores/`, e habilite GitHub Pages a partir da branch principal/raiz. Não envie somente o ZIP: o GitHub Pages não executa o site de dentro de um arquivo compactado.

## Estrutura

- `index.html` — estrutura e navegação principal.
- `app.js` — rotas, telas, filtros e consulta pública ao SAPL.
- `styles.css` — apresentação responsiva.
- `dados.json` — retrato local conferido em 20/12/2026, incluindo os 13 vereadores.
- `vereadores/*.jpg` — fotos dos 13 perfis.
- `favicon.svg` e `og.jpg` — identidade e compartilhamento.
- `404.html` — compatibilidade com endereços antigos no GitHub Pages.
- `METODOLOGIA.md` — método, limites, usabilidade, confiabilidade e testes.

## Correção de 01/01/2027 (sem promessa vazia)

- Capa reescrita: diárias são só totais pagos/anulados do Betha (retrato de 20/12/2026); solicitação, autorização e prestação de contas individuais não foram localizadas — dito na capa e na página de Diárias, sem filtro para situações sem documento.
- Recursos e emendas: capa e página dizem na frente que só 3 casos recebidos estão comprovados e que total/cota das impositivas por vereador não foram localizados.
- Fonte e data de corte junto de cada bloco; aviso de retrato nas páginas de dados.
- Acessibilidade: pular para o conteúdo, foco visível e levado ao conteúdo a cada rota, `aria-current` no menu, tabela alternativa ao gráfico de diárias, contraste reforçado, avatar de Libras identificado como automático (não substitui intérprete humano).

## Fontes e limites

A atuação legislativa é consultada na API pública do SAPL ao abrir a tela correspondente. Diárias, despesas, recursos e demais totais locais são um retrato de 20/12/2026, com fonte pública clicável nos blocos exibidos. Informação não localizada não é tratada como zero. Pedido de recurso não é somado como recurso recebido. Divergências entre fontes permanecem sinalizadas para conferência.

## Uso

Uso educacional e de transparência cidadã, sem fins lucrativos, mantendo a autoria e o crédito. É proibido vender o acesso ou apresentar esta iniciativa como página oficial.
