# Metodologia, usabilidade, confiabilidade e testes

## Objetivo

Permitir que qualquer cidadão consulte, em linguagem direta e com fonte clicável, informações públicas sobre os vereadores e a Câmara Municipal de Nova Andradina/MS, sem cadastro e sem transformar dado incompleto em ranking, nota ou acusação.

## Método de execução

1. Separar fato documentado, pedido, relato, divergência e informação não localizada.
2. Priorizar fonte oficial pública: SAPL para atuação legislativa; Betha/Câmara para diárias e despesas; documentos oficiais para recursos e emendas.
3. Registrar período e data de corte dos dados locais.
4. Não somar pedido como recebimento e não converter ausência de informação em zero.
5. Manter ordem alfabética nas comparações visuais, sem ranking de desempenho.
6. Exibir a fonte no bloco correspondente para conferência pelo cidadão.

## Usabilidade

- Navegação principal curta: início, vereadores, diárias, atuação, recursos, despesas e sobre.
- Busca no topo e filtros por vereador, ano, situação, tipo ou estágio quando aplicável.
- Layout responsivo para celular e computador.
- Perfil individual acessível pela lista, pelo gráfico de diárias, pela busca e por link direto com fragmento.
- Texto direto, sem exigir conhecimento prévio dos sistemas oficiais.

## Confiabilidade e limites

- `dados.json` é um retrato local de 20/12/2026; não se atualiza sozinho.
- A atuação legislativa depende da disponibilidade e da resposta da API pública do SAPL no momento da consulta.
- Totais podem divergir entre consultas oficiais; a divergência deve continuar visível e não ser resolvida por estimativa.
- A versão pública estática não contém banco de dados, login nem painel administrativo.
- Correção de dado exige documento ou fonte oficial conferível.

## Correção para GitHub Pages

A versão anterior usava caminhos absolutos (`/app.js`, `/dados.json`, `/vereadores/...`), adequados a domínio na raiz, mas incorretos em repositório de projeto publicado em subpasta. A correção aplicada foi:

- recursos locais com caminho relativo (`./app.js`, `./dados.json`, `./vereadores/<slug>.jpg`);
- rotas internas com fragmento (`#/vereadores/<slug>`), funcionais sem `_redirects` nem fallback do servidor;
- inclusão das 13 fotos e dos 13 perfis a partir da versão pública estática mais recente localizada;
- `404.html` para converter endereço antigo sem fragmento.

## Teste de mesa e verificação executada

Em 26/12/2026, antes da entrega:

- sintaxe de `app.js` validada com `node --check`;
- `dados.json` lido e conferido com **13 vereadores**;
- existência física das **13 fotos** conferida uma a uma;
- busca por referências internas absolutas de recursos sem ocorrência restante;
- site servido localmente em subpasta equivalente à do GitHub Pages;
- respostas HTTP 200 para página inicial, `404.html`, JavaScript, CSS, dados, favicon, imagem social e as 13 fotos;
- renderização individual dos **13 perfis** por rota `#/vereadores/<slug>`, com nome e foto relativa presentes em 13/13.

A confirmação final depende da publicação de todos os arquivos no repositório e da abertura do endereço público do GitHub Pages, incluindo um perfil por link direto.
