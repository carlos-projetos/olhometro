"use strict";
const NAO="Informação ainda não localizada ou não disponibilizada na fonte consultada.";
const AUTORES={55:"Adelar Belo",41:"Alemão da Semente",22:"Deildo Piscineiro",54:"Dito Machado",23:"Fábio Zanata",24:"Gabriela Delgado",28:"Josenildo Ceará",26:"Márcia Lobo",56:"Naleu da Casa Verde",57:"Professor Luciano Leal",53:"Quemuel de Alencar",52:"Willian Moraes",30:"Wilson Almeida"};
const TIPOS={1:["PLL","Projeto de lei ordinária do Legislativo"],2:["PRES","Projeto de resolução"],3:["REQ","Requerimento"],5:["PLCL","Projeto de lei complementar do Legislativo"],7:["MOC","Moção"],8:["IND","Indicação"],9:["PLE","Projeto de lei ordinária do Executivo"],17:["PELOL","Projeto de emenda à Lei Orgânica do Legislativo"],20:["EMV","Emenda de vereadores"]};
const SIT={solicitada:"Solicitada",autorizada:"Autorizada",paga:"Paga",viagem_realizada:"Viagem realizada",prestacao_apresentada:"Prestação de contas apresentada",valor_devolvido:"Valor devolvido"};
const REV={pendente:"Pendente de conferência",conferido:"Conferido",corrigido:"Corrigido",desatualizado:"Desatualizado",sem_comprovacao:"Sem comprovação suficiente"};
let DB=null;
const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s??"").toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const brl=c=>c==null?NAO:(c/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const dataBr=d=>d?d.slice(0,10).split("-").reverse().join("/"):"—";
const fonte=(n,u)=>`<p class="fonte">Fonte: ${u?(u.startsWith("/")?`<a href="#${esc(u)}" data-link>${esc(n)}</a>`:`<a href="${esc(u)}" target="_blank" rel="noreferrer">${esc(n)}</a>`):esc(n)}</p>`;
const DR=()=>DB.diarias_resumo;
const DC=()=>DB.despesas_casa;
const fonteDC=k=>{const f=DC().fontes[k];return fonte(f.nome,f.url);};
const ESTAGIO={recebido_aplicado:"Recebido/aplicado comprovado",relatado:"Depósito relatado — vínculo não localizado",pedido:"Pedido — recebimento não localizado",impositiva:"Emenda impositiva municipal"};
function graficoBarras(linhas,aria){const max=Math.max(...linhas.map(x=>x.valor),1);return `<div class="chart" role="img" aria-label="${esc(aria)}">${linhas.map(x=>`<div class="bar-row" title="${esc(x.nome)}: ${brl(x.valor)}"><span class="bar-name">${esc(x.nome)}</span><span class="bar-track"><span class="bar-fill" style="width:${Math.max(1.5,x.valor/max*100).toFixed(1)}%"></span></span><span class="bar-value">${brl(x.valor)}</span></div>`).join("")}</div>`;}
const qtd=n=>Number(n).toLocaleString("pt-BR",{maximumFractionDigits:1});
function diariaDoVereador(slug){return DR()?.por_vereador.find(x=>x.slug===slug);}
function fontesDiarias(){const f=DR().fontes;return `<p class="fonte">Retrato conferido em 20/12/2026 — o portal pode ter mudado depois disso. Fontes públicas: <a href="${esc(f.empenhos.url)}" target="_blank" rel="noreferrer">Betha — empenhos de diárias</a> · <a href="${esc(f.quantidades.url)}" target="_blank" rel="noreferrer">Betha — diárias estruturadas (quantidades)</a> · <a href="${esc(f.camara_diarias.url)}" target="_blank" rel="noreferrer">Câmara — Transparência: Diárias</a></p>`;}
function graficoDiarias(ano="todos"){const dr=DR();const linhas=dr.por_vereador.map(x=>{const v=DB.vereadores.find(y=>y.slug===x.slug);const pago=ano==="2025"?x.pago_atual_2025_centavos:ano==="2026"?x.pago_atual_2026_centavos:x.pago_atual_total_centavos;const q=ano==="2025"?x.diarias_previstas_2025:ano==="2026"?x.diarias_previstas_2026:x.diarias_previstas_total;return{slug:x.slug,nome:v?.nome_parlamentar||x.nome_betha,pago,q};}).sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR"));const max=Math.max(...linhas.map(x=>x.pago),1);return `<div class="chart" aria-hidden="true">${linhas.map(x=>`<a class="bar-row" href="#/vereadores/${x.slug}" data-link tabindex="-1" title="${esc(x.nome)}: ${brl(x.pago)} · ${qtd(x.q)} diária(s) prevista(s)"><span class="bar-name">${esc(x.nome)}</span><span class="bar-track"><span class="bar-fill" style="width:${Math.max(1.5,x.pago/max*100).toFixed(1)}%"></span></span><span class="bar-value">${brl(x.pago)}</span></a>`).join("")}</div><p class="muted">Barras em ordem alfabética, sem ranking.</p><details class="tabela-alt"><summary>Ver os mesmos valores em tabela (acessível por leitor de tela)</summary><table class="dados"><caption>Valor pago atual de diárias por vereador, ordem alfabética, retrato de 20/12/2026</caption><thead><tr><th scope="col">Vereador</th><th scope="col">Valor pago atual</th><th scope="col">Diárias previstas</th></tr></thead><tbody>${linhas.map(x=>`<tr><th scope="row"><a href="#/vereadores/${x.slug}" data-link>${esc(x.nome)}</a></th><td class="num">${brl(x.pago)}</td><td class="num">${qtd(x.q)}</td></tr>`).join("")}</tbody></table></details>${fontesDiarias()}`;}
async function sapl(path){const r=await fetch("https://sapl.novaandradina.ms.leg.br"+path,{headers:{accept:"application/json"}});if(!r.ok)throw new Error("SAPL respondeu "+r.status);return r.json();}
async function materias({ano,tipo,autor,q,page=1}){const p=new URLSearchParams({page_size:15,page,o:"-data_apresentacao"});if(ano)p.set("ano",ano);if(tipo)p.set("tipo",tipo);if(autor)p.set("autores",autor);if(q&&q.trim().length>=3)p.set("ementa__icontains",q.trim());const d=await sapl("/api/materia/materialegislativa/?"+p);return{itens:d.results||[],total:d.pagination?.total_entries??0,paginas:d.pagination?.total_pages??1,page:d.pagination?.page??page};}
function materiaCard(m){const t=TIPOS[m.tipo]||["MAT","Matéria legislativa"];const autores=(m.autores||[]).map(id=>AUTORES[id]||`Autor cadastrado no SAPL (nº ${id})`);
return `<article class="card"><span class="selo">${esc(t[0])}</span><span class="selo">${autores.length!==1?"Coletiva":"Individual"}</span><span class="selo">${m.em_tramitacao?"Em tramitação":"Tramitação encerrada"}</span>
<h3>${esc(m.__str__||"Matéria legislativa")}</h3><p>${esc(m.ementa||"")}</p><p class="muted">Apresentação: ${dataBr(m.data_apresentacao)} · Autores: ${esc(autores.join(", ")||"não informados")}</p>
<p><a href="https://sapl.novaandradina.ms.leg.br/materia/${m.id}" target="_blank" rel="noreferrer"><strong>Ver no SAPL</strong></a>${m.texto_original?` · <a href="${esc(String(m.texto_original).replace("http://","https://"))}" target="_blank" rel="noreferrer">Texto original</a>`:""}</p></article>`;}
function rotaAtual(){const bruto=location.hash.replace(/^#/,"")||"/";const [path,query=""]=bruto.split("?");return{path:path.replace(/\/$/,"")||"/",params:new URLSearchParams(query)};}
function navAtivo(){const atual="#"+rotaAtual().path;document.querySelectorAll("nav a").forEach(a=>{const on=a.getAttribute("href")===atual||(a.getAttribute("href")==="#/vereadores"&&atual.startsWith("#/vereadores"));a.classList.toggle("ativo",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});}
const avisoRetrato=()=>`<p class="aviso-retrato"><strong>Como ler:</strong> diárias, despesas e recursos abaixo são um <strong>retrato conferido em 20/12/2026</strong> nas fontes citadas — não atualizam sozinhos. Só a atuação legislativa é consultada no SAPL ao abrir. O que está escrito “não localizado” é lacuna da fonte pública até essa data, não valor zero nem prova de inexistência.</p>`;
function go(url){const destino=url.startsWith("#")?url:"#"+url;if(location.hash===destino)render();else location.hash=destino;}
document.addEventListener("click",e=>{const a=e.target.closest("a[data-link]");if(a){e.preventDefault();$("#menu").classList.remove("aberto");go(a.getAttribute("href"));}});
addEventListener("popstate",render);addEventListener("hashchange",render);
$("#menu-btn").onclick=()=>{const m=$("#menu");m.classList.toggle("aberto");$("#menu-btn").setAttribute("aria-expanded",m.classList.contains("aberto"));};
$("#busca-topo").onsubmit=e=>{e.preventDefault();go("/busca?q="+encodeURIComponent(new FormData(e.target).get("q")||""));};

async function paginaInicio(){
 app.innerHTML=`<section class="hero"><p class="kicker">Câmara Municipal de Nova Andradina</p><h1>Você sabe o que acontece na Câmara Municipal?</h1>
 <p class="lead">Informações públicas sobre os vereadores e a Câmara, com fonte e data em cada bloco. Diárias aqui são só os <strong>totais pagos e anulados</strong> do portal Betha (retrato de 20/12/2026): solicitação, autorização e prestação de contas de cada viagem <strong>não foram localizadas</strong> na fonte pública. Em recursos e emendas, só 3 casos recebidos estão comprovados; pedidos ficam separados e o total das emendas impositivas por vereador <strong>não foi localizado</strong>.</p><div class="chips"><a href="#/diarias" data-link>Diárias: totais pagos (retrato 20/12/2026)</a><a href="#/atuacao" data-link>Matérias no SAPL</a><a href="#/vereadores" data-link>13 vereadores</a><a href="#/despesas" data-link>Despesas da Câmara</a><a href="#/recursos" data-link>Recursos e emendas</a><a href="#/sobre" data-link>Como ler os dados</a></div></section>
 <div class="grid g3" style="margin:20px 0">
 ${[["#/vereadores","Conheça os vereadores","Quem tem mandato, partido, mesa diretora e o que está documentado."],["#/diarias","Diárias: o que a fonte mostra","Totais pagos e anulados por vereador e ano (Betha/Câmara, retrato de 20/12/2026). Solicitação, autorização e prestação de contas individuais não foram localizadas — está escrito na página, sem filtro vazio."],["#/atuacao","Acompanhe a atuação legislativa","Projetos, indicações, requerimentos e moções no SAPL."],["#/recursos","Recursos e emendas: 3 casos comprovados","Recebido comprovado separado de pedido e de relato. Pedido não é recurso recebido. Total e cota das impositivas por vereador não foram localizados na fonte pública."],["#/despesas","Outras despesas da Casa de Leis","Folha de servidores sem vereadores, categorias, fornecedores, contratos, patrimônio e veículo — sempre com fonte pública Betha/Câmara."]].map(x=>`<a class="card" href="${x[0]}" data-link style="text-decoration:none"><h2>${x[1]}</h2><p class="muted">${x[2]}</p></a>`).join("")}</div>
 ${avisoRetrato()}<h2>A Câmara em números</h2><p class="muted">Cada número traz período e fonte. O que não foi localizado fica escrito — não vira zero.</p><div class="grid g3" id="indicadores"><p>Consultando SAPL…</p></div>
 <h2 style="margin-top:28px">Diárias em gráfico</h2><p class="muted">Valor pago atual por vereador, 2025 a 20/12/2026. Ordem alfabética.</p><article class="card chart-card">${graficoDiarias("todos")}</article><h2 style="margin-top:28px">Vereadores</h2><div class="grid g3">${DB.vereadores.slice(0,4).map(cardVereador).join("")}</div>
 <p class="muted">Ordem alfabética. O recorte da capa não indica importância nem desempenho.</p>`;
 let totalMat=NAO,detMat=NAO;
 try{const [a,b]=await Promise.all([2025,2026].map(ano=>sapl(`/api/materia/materialegislativa/?ano=${ano}&page_size=1`)));
  totalMat=String(a.pagination.total_entries+b.pagination.total_entries);detMat=`2025: ${a.pagination.total_entries} · 2026: ${b.pagination.total_entries}. Inclui todos os tipos, também os de origem do Executivo. Não é ranking.`;}catch(e){}
 const sub=DB.subsidios[0];
 const ind=[
  ["Vereadores na legislatura",String(DB.vereadores.length),"Mandatos titulares da 16ª legislatura cadastrados no SAPL.","1º/1/2025 a 31/12/2028","SAPL — mandatos da legislatura 17","https://sapl.novaandradina.ms.leg.br/api/parlamentares/mandato/?legislatura=17"],
  ["Subsídio mensal estabelecido",sub?brl(sub.valor_centavos):NAO,"Valor fixado em norma. Não é salário líquido nem desconto individual.","01/01/2025 a 31/12/2028",sub?.fonte_nome,sub?.fonte_url],
  ["Diárias — valor pago atual (vereadores)",brl(DR().totais[2].pago_atual_centavos),`${DR().totais[2].empenhos} empenhos na consulta de despesas. Na consulta estruturada são ${DR().totais[2].registros_estruturados} registros e ${qtd(DR().totais[2].diarias_previstas)} diárias previstas — divergência de 5 registros que o portal não explica.`,"2025 a 20/12/2026",DR().fontes.empenhos.nome,DR().fontes.empenhos.url],
  ["Diárias — valor anulado registrado",brl(DR().totais[2].anulado_centavos),"Anulação contábil no portal. Não prova, sozinha, devolução em dinheiro; comprovante de depósito/restituição não foi localizado publicamente.","2025 a 20/12/2026",DR().fontes.empenhos.nome,DR().fontes.empenhos.url],
  ["Matérias no SAPL",totalMat,detMat,"Anos 2025 e 2026","API pública do SAPL","https://sapl.novaandradina.ms.leg.br/"],
  ["Recursos externos recebidos/aplicados (sólido)",brl(DB.recursos_resumo.solido_centavos),"3 casos com articulação comprovada de vereador da legislatura atual. Depósito relatado de R$ 750 mil fica separado; pedidos não são somados.","2025 a 20/12/2026","Fontes públicas por caso na página Recursos e emendas","/recursos"],
  ["Folha de servidores sem vereadores (com encargos)",brl(DC().folha_servidores.total_centavos),"Despesa de pessoal com encargos patronais, 2025+2026 até o corte. Não é remuneração líquida.","2025 a 18/12/2026",DC().fontes.pessoal.nome,DC().fontes.pessoal.url],
  ["Despesa total da Câmara (liquidado/pago)","≈ R$ 19,60 milhões","Três consultas Betha divergem (diferença máxima R$ 4.753,54); nenhum total único é escolhido em silêncio.","2025 a 18/12/2026",DC().fontes.execucao.nome,DC().fontes.execucao.url]];
 const el=$("#indicadores");if(el)el.innerHTML=ind.map(i=>`<article class="card"><h3>${i[0]}</h3><p class="big">${esc(i[1])}</p><p>${esc(i[2])}</p><p class="muted">Período: ${esc(i[3])}</p>${fonte(i[4],i[5])}</article>`).join("");
}
function cardVereador(v){return `<article class="card"><img class="foto" src="${esc(v.foto)}" alt="Foto de ${esc(v.nome_parlamentar)}" loading="lazy" onerror="this.style.display='none'">
<h3><a href="#/vereadores/${v.slug}" data-link>${esc(v.nome_parlamentar)}</a></h3><p><span class="selo">${esc(v.partido_sigla)}</span>${v.cargo_mesa?`<span class="selo">${esc(v.cargo_mesa)}</span>`:""}</p></article>`;}
function paginaVereadores(){app.innerHTML=`<p class="kicker">Legislatura 2025–2028</p><h1>Quem está na legislatura</h1>
<p class="muted">${DB.vereadores.length} vereadores, em ordem alfabética. Sem ranking.</p>
<div class="filtros"><label>Buscar por nome ou partido<input id="f-q" placeholder="Digite para filtrar"></label></div>
<p id="f-count" class="muted"></p><div class="grid g3" id="lista"></div>`;
 const draw=()=>{const q=norm($("#f-q").value);const l=DB.vereadores.filter(v=>norm(v.nome_parlamentar+" "+v.nome_completo+" "+v.partido_sigla).includes(q));
 $("#lista").innerHTML=l.length?l.map(cardVereador).join(""):`<div class="vazio">Nenhum vereador encontrado com esse termo.</div>`;
 $("#f-count").textContent=l.length+" resultado(s).";};
 $("#f-q").oninput=draw;draw();}
async function paginaVereador(slug){const v=DB.vereadores.find(x=>x.slug===slug);if(!v){app.innerHTML=`<h1>Vereador não encontrado</h1>`;return;}
 app.innerHTML=`<div class="perfil"><div><img class="foto" style="height:340px" src="${esc(v.foto)}" alt="Foto de ${esc(v.nome_parlamentar)}">
 ${v.foto_fonte?fonte("Foto: SAPL",v.foto_fonte):""}</div><div><p class="kicker">${esc(v.partido_sigla)} · ${esc(v.partido_nome)}</p><h1>${esc(v.nome_parlamentar)}</h1>
 <p>${esc(v.biografia)}</p><div class="grid g2">
 <div class="card"><strong>Nome completo</strong><p>${esc(v.nome_completo)}</p><strong>Profissão</strong><p>${esc(v.profissao||NAO)}</p><strong>Escolaridade</strong><p>${esc(v.escolaridade||NAO)}</p></div>
 <div class="card"><strong>Mandato</strong><p>${esc(v.legislatura)}<br>${dataBr(v.mandato_inicio)} a ${dataBr(v.mandato_fim)}</p>
 ${v.cargo_mesa?`<strong>Mesa diretora</strong><p>${esc(v.cargo_mesa)}<br><span class="muted">${esc(v.cargo_mesa_periodo||"")}</span></p>`:""}
 <strong>Votos</strong><p>TSE: ${v.votos_tse??NAO} · SAPL: ${v.votos_sapl??NAO}</p>${v.votos_nota?`<p class="muted">${esc(v.votos_nota)}</p>`:""}
 <p><a href="${esc(v.sapl_url)}" target="_blank" rel="noreferrer"><strong>Perfil no SAPL</strong></a>${v.email_institucional?`<br><a href="mailto:${esc(v.email_institucional)}">${esc(v.email_institucional)}</a>`:""}</p></div></div>
 <h2>Subsídio</h2><p>${DB.subsidios[0]?brl(DB.subsidios[0].valor_centavos)+" mensais estabelecidos em norma. Não é valor líquido.":NAO}</p>
 <h2>Diárias na legislatura atual</h2>${(()=>{const dv=diariaDoVereador(v.slug);if(!dv)return `<p class="vazio">${NAO}</p>`;
 const an=DR().anulacoes_2025.filter(a=>a.slug===v.slug);
 return `<div class="grid g2">
 <div class="card"><strong>2025</strong><p class="big">${brl(dv.pago_atual_2025_centavos)}</p><p>${qtd(dv.diarias_previstas_2025)} diária(s) prevista(s). Quantidade de 2025 derivada por subtração exata entre recortes do portal.</p>${fonte(DR().fontes.empenhos.nome,DR().fontes.empenhos.url)}${fonte(DR().fontes.quantidades.nome,DR().fontes.quantidades.url)}</div>
 <div class="card"><strong>2026 até 20/12</strong><p class="big">${brl(dv.pago_atual_2026_centavos)}</p><p>${qtd(dv.diarias_previstas_2026)} diária(s) prevista(s). Valor de 2026 derivado por subtração exata entre recortes do portal.</p>${fonte(DR().fontes.empenhos.nome,DR().fontes.empenhos.url)}${fonte(DR().fontes.quantidades.nome,DR().fontes.quantidades.url)}</div>
 <div class="card"><strong>Total 2025 a 20/12/2026</strong><p class="big">${brl(dv.pago_atual_total_centavos)}</p><p>${qtd(dv.diarias_previstas_total)} diária(s) prevista(s), em nome de ${esc(dv.nome_betha)} no portal. Meia-diária reflete desconto de 50% por retorno no mesmo dia.</p>${fontesDiarias()}</div>
 <div class="card"><strong>Anulações identificadas em 2025</strong>${an.length?an.map(a=>`<p>Empenho ${a.empenho}, ${dataBr(a.data_empenho)}: anulado ${brl(a.anulado_centavos)} de ${brl(a.pago_inicial_centavos)} (pago atual ${brl(a.pago_atual_centavos)}). ${esc(a.destino_finalidade)}</p>`).join(""):`<p>Nenhuma anulação de 2025 identificada para este vereador na consulta. A anulação total de 2026 (${brl(DR().anulado_2026.anulado_centavos)}) não teve vereador identificado.</p>`}<p class="muted">Anulação contábil não prova devolução em dinheiro.</p>${fonte(DR().fontes.empenhos.nome,DR().fontes.empenhos.url)}</div></div>
 <p class="muted">Solicitação/autorização individual e prestação de contas de cada diária: não localizadas publicamente nas buscas realizadas. A lista de cada empenho está na consulta pública do Betha, com os filtros descritos na página de Diárias.</p>${fontesDiarias()}`;})()}
 <h2>Recursos e emendas</h2>${(()=>{const cs=DB.recursos_casos.filter(c=>c.vereadores.includes(v.slug));
 return cs.length?`<div class="grid">${cs.map(c=>cardRecurso(c)).join("")}</div><p class="muted">Pedido não é recurso recebido; cada estágio está rotulado e cada caso aponta a fonte pública.</p>`
 :`<p class="vazio">Nenhum caso de recurso/emenda com articulação documentada foi localizado para este vereador até 20/12/2026. Não localizado não é prova de inexistência.</p>`;})()}
 <h2>Atuação legislativa recente no SAPL</h2><div id="materias"><p>Consultando SAPL…</p></div></div></div>`;
 try{const d=await materias({autor:v.autor_sapl,page:1});const el=$("#materias");
  if(el)el.innerHTML=`<p class="muted">${d.total} matéria(s) com este autor no SAPL.</p><div class="grid">${d.itens.slice(0,5).map(materiaCard).join("")}</div>
  <p><a class="btn sec" href="#/atuacao?autor=${v.autor_sapl}" data-link>Ver todas na atuação legislativa</a></p>`;}
 catch(e){const el=$("#materias");if(el)el.innerHTML=`<p class="vazio">${NAO} (${esc(e.message)})</p>`;}}
function paginaDiarias(){
 const dr=DR(),f=dr.fontes;
 app.innerHTML=`<p class="kicker">Módulo de diárias</p><h1>Diárias</h1>
 <p class="muted">Legislatura atual (2025–2028), anos de 2025 e 2026 até 20/12/2026. Cada total abaixo aponta a fonte pública onde ele pode ser conferido. Uma diária autorizada não é, automaticamente, uma diária paga nem uma viagem realizada. Ordem alfabética, sem nota de mérito.</p>${avisoRetrato()}
 <p class="vazio"><strong>O que esta página não tem (não localizado até 20/12/2026):</strong> solicitação individual, autorização individual, prestação de contas/relatório de viagem e comprovante de devolução em dinheiro de cada diária — buscados na Câmara, no Portal Betha, no SAPL, no Diário Oficial e no controle interno. Por isso não há filtro para essas situações: seria promessa vazia. “Não localizado nas buscas feitas” não prova que o documento não exista em outro arquivo. No detalhamento amostrado no Betha consta “Documentos relacionados 0” e fundamento legal “-”.</p>
 ${fontesDiarias()}
 <h2>Totais da legislatura atual</h2><div class="grid g3">${dr.totais.map(t=>`<article class="card"><h3>${esc(t.periodo)}</h3>
 <p class="big">${brl(t.pago_atual_centavos)}</p><p>Valor pago atual, em ${t.empenhos} empenho(s) de vereadores.</p>
 <p>Pago inicial: ${brl(t.pago_inicial_centavos)} · Anulado: ${brl(t.anulado_centavos)}</p>
 <p>Consulta estruturada: ${t.registros_estruturados} registro(s) e ${qtd(t.diarias_previstas)} diária(s) prevista(s).</p>
 <p class="muted">${esc(t.nota)}</p>${fonte(f.empenhos.nome,f.empenhos.url)}${fonte(f.quantidades.nome,f.quantidades.url)}</article>`).join("")}</div>
 <p class="vazio"><strong>Empenhos × diárias previstas são coisas diferentes.</strong> Empenho é o registro da despesa (um empenho pode reunir várias diárias); diária prevista é a quantidade na consulta estruturada. São 337 empenhos numa consulta e 342 registros na outra — divergência de 5 registros que o portal não explica, com atualizações em datas distintas (empenhos em 18/12/2026; estruturada em 09/12/2026).</p>
 ${fontesDiarias()}
 <h2 style="margin-top:28px">Diárias em gráfico</h2>
 <div class="chips" role="group" aria-label="Período do gráfico"><button type="button" class="chip-btn ativo" data-chart-ano="todos">2025–2026</button><button type="button" class="chip-btn" data-chart-ano="2025">2025</button><button type="button" class="chip-btn" data-chart-ano="2026">2026 até 20/12</button></div>
 <article class="card chart-card" id="grafico-diarias">${graficoDiarias("todos")}</article>
 <h2 style="margin-top:28px">Filtrar por vereador, ano e situação</h2>
 <div class="filtros painel-filtros">
 <label>Vereador<select id="f-vereador"><option value="todos">Todos</option>${DB.vereadores.map(v=>`<option value="${v.slug}">${esc(v.nome_parlamentar)}</option>`).join("")}</select></label>
 <label>Ano<select id="f-ano"><option value="todos">2025 e 2026 (até 20/12)</option><option value="2025">2025</option><option value="2026">2026 até 20/12</option></select></label>
 <label>Situação<select id="f-situacao">
 <option value="paga">Paga — valor pago atual e diárias previstas</option>
 <option value="anulada">Anulada — anulações identificadas</option>
 </select></label></div>
 <p><button class="btn sec" id="f-limpar" type="button">Limpar filtros</button> <span id="f-count" class="muted" role="status" aria-live="polite"></span></p>
 <div id="lista"></div>
 <h2 style="margin-top:28px">O que a norma informa</h2><div class="grid">${DB.normas_diaria.map(n=>`<article class="card"><h3>${esc(n.titulo)}</h3>
 <span class="selo">${esc(REV[n.situacao]||n.situacao)}</span><p class="big">${brl(n.valor_centavos)}</p><p>${esc(n.fundamento)}</p><p>${esc(n.observacao)}</p>${fonte(n.fonte_nome,n.fonte_url)}</article>`).join("")}</div>
 <h2 style="margin-top:28px">Como conferir na fonte pública</h2>
 <article class="card"><p>${esc(dr.como_reproduzir)}</p>${fontesDiarias()}
 <p><a href="${esc(f.camara_diarias.url)}" target="_blank" rel="noreferrer"><strong>Página de diárias da Câmara</strong></a> · <a href="${esc(f.tabela.url)}" target="_blank" rel="noreferrer"><strong>Tabela oficial de valores</strong></a> · <a href="${esc(f.controle_interno.url)}" target="_blank" rel="noreferrer"><strong>Relatório de controle interno (2º quadrimestre de 2025)</strong></a></p></article>
 <h2 style="margin-top:28px">Avisos de leitura</h2><div class="grid">${dr.avisos.map(a=>`<article class="card"><p>${esc(a)}</p>${fontesDiarias()}</article>`).join("")}</div>`;
 const nomeSlug=slug=>DB.vereadores.find(v=>v.slug===slug)?.nome_parlamentar||slug;
 const draw=()=>{const ver=$("#f-vereador").value,ano=$("#f-ano").value,sit=$("#f-situacao").value;
  const lista=$("#lista"),count=$("#f-count");
  if(sit==="paga"){
   const linhas=dr.por_vereador.filter(x=>ver==="todos"||x.slug===ver).map(x=>{
    const pago=ano==="2025"?x.pago_atual_2025_centavos:ano==="2026"?x.pago_atual_2026_centavos:x.pago_atual_total_centavos;
    const q=ano==="2025"?x.diarias_previstas_2025:ano==="2026"?x.diarias_previstas_2026:x.diarias_previstas_total;
    return {...x,pago,q};}).sort((a,b)=>nomeSlug(a.slug).localeCompare(nomeSlug(b.slug),"pt-BR"));
   const totPago=linhas.reduce((a,x)=>a+x.pago,0),totQ=linhas.reduce((a,x)=>a+x.q,0);
   count.textContent=`${linhas.length} vereador(es) retornado(s). Soma do filtro: ${brl(totPago)} e ${qtd(totQ)} diária(s) prevista(s).`;
   lista.innerHTML=`<div class="grid">${linhas.map(x=>`<article class="card"><h3><a href="#/vereadores/${x.slug}" data-link>${esc(nomeSlug(x.slug))}</a></h3>
    <p class="muted">Nome no portal: ${esc(x.nome_betha)} · Período: ${ano==="todos"?"2025 a 20/12/2026":ano==="2026"?"2026 até 20/12":"2025"}</p>
    <p class="big">${brl(x.pago)}</p><p>Valor pago atual · ${qtd(x.q)} diária(s) prevista(s).</p>
    <p class="muted">${esc(x.nota_derivado)}</p>${fonte(f.empenhos.nome,f.empenhos.url)}${fonte(f.quantidades.nome,f.quantidades.url)}</article>`).join("")}</div>
    <article class="card" style="margin-top:14px"><h3>Soma do filtro</h3><p class="big">${brl(totPago)}</p><p>${qtd(totQ)} diária(s) prevista(s), ${linhas.length} vereador(es).</p>${fontesDiarias()}</article>`;
   return;}
  if(sit==="anulada"){
   const linhas=dr.anulacoes_2025.filter(a=>(ver==="todos"||a.slug===ver)&&(ano==="todos"||ano==="2025"));
   const tot=linhas.reduce((a,x)=>a+x.anulado_centavos,0);
   count.textContent=ano==="2026"
    ?`Anulação total de 2026: ${brl(dr.anulado_2026.anulado_centavos)}, sem vereador/empenho identificado na consulta.`
    :`${linhas.length} anulação(ões) identificada(s) de 2025 retornada(s). Soma do filtro: ${brl(tot)}.`;
   lista.innerHTML=(linhas.length?`<div class="grid">${linhas.map(a=>`<article class="card"><h3><a href="#/vereadores/${a.slug}" data-link>${esc(nomeSlug(a.slug))}</a></h3>
    <p class="muted">Nome no portal: ${esc(a.nome_betha)} · Empenho ${a.empenho} · ${dataBr(a.data_empenho)}</p>
    <p>${esc(a.destino_finalidade)}</p>
    <p>Pago inicial: ${brl(a.pago_inicial_centavos)} · <strong>Anulado: ${brl(a.anulado_centavos)}</strong> · Pago atual: ${brl(a.pago_atual_centavos)}</p>
    <p class="muted">Anulação contábil não prova devolução em dinheiro.</p>${fonte(f.empenhos.nome,f.empenhos.url)}</article>`).join("")}</div>`:"")
    +`<article class="card" style="margin-top:14px"><h3>Anulado em 2026 até 20/12</h3><p class="big">${brl(dr.anulado_2026.anulado_centavos)}</p>
    <p>${esc(dr.anulado_2026.nota)} Anulação contábil não prova devolução em dinheiro; comprovante de depósito/restituição não foi localizado publicamente.</p>${fonte(f.empenhos.nome,f.empenhos.url)}</article>`;
   return;}
  count.textContent="Situação não disponível nesta página.";lista.innerHTML="";};
 document.querySelectorAll("[data-chart-ano]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-chart-ano]").forEach(x=>x.classList.toggle("ativo",x===b));$("#grafico-diarias").innerHTML=graficoDiarias(b.dataset.chartAno);});
 ["f-vereador","f-ano","f-situacao"].forEach(id=>$("#"+id).onchange=draw);
 $("#f-limpar").onclick=()=>{$("#f-vereador").value="todos";$("#f-ano").value="todos";$("#f-situacao").value="paga";draw();};
 draw();}
async function paginaAtuacao(params){
 const ano=params.get("ano")??"2026",tipo=params.get("tipo")||"0",autor=params.get("autor")||"0",q=params.get("q")||"",page=Math.max(1,+params.get("page")||1);
 app.innerHTML=`<p class="kicker">SAPL ao vivo</p><h1>Atuação legislativa</h1>
 <p class="muted">Projetos, indicações, requerimentos e moções saem da API pública do SAPL. Quando há mais de um autor, a proposição é coletiva.</p>
 <form id="f-atuacao" class="filtros">
 <label>Palavra na ementa<input name="q" value="${esc(q)}"></label>
 <label>Ano<select name="ano"><option value="0">Todos</option>${[2026,2025].map(a=>`<option ${String(a)===ano?"selected":""}>${a}</option>`).join("")}</select></label>
 <label>Tipo<select name="tipo"><option value="0">Todos</option>${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}" ${k===tipo?"selected":""}>${v[1]}</option>`).join("")}</select></label>
 <label>Vereador citado como autor<select name="autor"><option value="0">Todos</option>${DB.vereadores.map(v=>`<option value="${v.autor_sapl}" ${String(v.autor_sapl)===autor?"selected":""}>${esc(v.nome_parlamentar)}</option>`).join("")}</select></label>
 <div><button class="btn" type="submit">Consultar</button></div></form><div id="resultado"><p>Consultando SAPL…</p></div>`;
 $("#f-atuacao").onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);
  go(`/atuacao?ano=${fd.get("ano")}&tipo=${fd.get("tipo")}&autor=${fd.get("autor")}&q=${encodeURIComponent(fd.get("q"))}&page=1`);};
 try{const d=await materias({ano:+ano||undefined,tipo:+tipo||undefined,autor:+autor||undefined,q,page});
  const el=$("#resultado");if(!el)return;
  const qs=p=>`/atuacao?ano=${ano}&tipo=${tipo}&autor=${autor}&q=${encodeURIComponent(q)}&page=${p}`;
  el.innerHTML=`<p class="muted">${d.total} resultado(s) no SAPL. Página ${d.page} de ${d.paginas}.</p>
  <div class="grid">${d.itens.length?d.itens.map(materiaCard).join(""):`<p class="vazio">Nenhuma matéria retornou neste filtro.</p>`}</div>
  <p style="display:flex;gap:8px;margin-top:16px"><button class="btn sec" id="ant" ${page<=1?"disabled":""}>Anterior</button>
  <button class="btn sec" id="prox" ${page>=d.paginas?"disabled":""}>Próxima</button></p>`;
  const a=$("#ant"),p=$("#prox");if(a)a.onclick=()=>go(qs(page-1));if(p)p.onclick=()=>go(qs(page+1));}
 catch(e){const el=$("#resultado");if(el)el.innerHTML=`<p class="vazio">${NAO} (${esc(e.message)})</p>`;}}
function cardRecurso(c){const nomes=c.vereadores.map(slug=>DB.vereadores.find(v=>v.slug===slug)?.nome_parlamentar||slug);
 return `<article class="card"><span class="selo">${esc(ESTAGIO[c.estagio]||c.estagio)}</span>
 <h3>${esc(c.titulo)}</h3><p class="big">${c.valor_centavos==null?"Valor não localizado na fonte pública até 20/12/2026":brl(c.valor_centavos)}</p>
 <p>${esc(c.objeto)}</p><p>${esc(c.detalhe)}</p>
 <p class="muted">Vereador(es): ${nomes.map((n,i)=>`<a href="#/vereadores/${c.vereadores[i]}" data-link>${esc(n)}</a>`).join(", ")}</p>
 <p class="fonte">Retrato conferido em 20/12/2026.</p>${c.fontes.map(f=>fonte(f.nome,f.url)).join("")}</article>`;}
function paginaRecursos(){const R=DB.recursos_resumo;
 app.innerHTML=`<p class="kicker">Recursos e emendas</p><h1>Recursos e emendas</h1>
 <p class="muted">Pedido não é recurso recebido. Estágios separados: recebido/aplicado comprovado, depósito relatado sem vínculo documental, pedido sem recebimento localizado e emenda impositiva municipal. Nunca somamos pedido com recebido.</p>${avisoRetrato()}
 <p class="vazio"><strong>Lacuna principal, na frente:</strong> o total geral aprovado das emendas impositivas municipais, a cota por vereador e os empenhos/pagamentos por autor <strong>não foram localizados</strong> na fonte pública até 20/12/2026. O que existe aqui são os casos documentados um a um, com fonte — não é a lista completa das emendas da cidade.</p>
 <div class="grid g3">
 <article class="card"><h3>Recebido/aplicado sólido</h3><p class="big">${brl(R.solido_centavos)}</p><p>3 casos externos com articulação comprovada de vereador da legislatura atual.</p></article>
 <article class="card"><h3>Depósito relatado (separado)</h3><p class="big">${brl(R.relatado_centavos)}</p><p>Camila Jara/saúde: vínculo documental com a Indicação 298/2025 não localizado. Não entra no total sólido.</p></article>
 <article class="card"><h3>Pedidos e impositivas</h3><p>Pedidos sem recebimento comprovado e impositivas municipais aparecem nos filtros, sem soma com o recebido.</p></article></div>
 <p class="vazio">${esc(R.nota)}</p>
 <h2>Emendas impositivas municipais</h2><article class="card"><p>${esc(R.impositivas_base)}</p>${R.fontes_base.map(f=>fonte(f.nome,f.url)).join("")}</article>
 <h2 style="margin-top:28px">Filtrar casos</h2>
 <div class="filtros painel-filtros"><label>Vereador<select id="f-ver"><option value="todos">Todos</option>${DB.vereadores.map(v=>`<option value="${v.slug}">${esc(v.nome_parlamentar)}</option>`).join("")}</select></label>
 <label>Estágio<select id="f-estagio"><option value="todos">Todos os estágios</option>${Object.entries(ESTAGIO).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></label>
 <label>Palavra-chave<input id="f-q" placeholder="Saúde, campo, ANDEFI…"></label></div>
 <p><button class="btn sec" id="f-limpar" type="button">Limpar filtros</button> <span id="f-count" class="muted"></span></p><div id="lista"></div>`;
 const draw=()=>{const ver=$("#f-ver").value,est=$("#f-estagio").value,q=norm($("#f-q").value);
  const l=DB.recursos_casos.filter(c=>(ver==="todos"||c.vereadores.includes(ver))&&(est==="todos"||c.estagio===est)&&(!q||norm(`${c.titulo} ${c.objeto} ${c.detalhe}`).includes(q)));
  const somaSolida=l.filter(c=>c.estagio==="recebido_aplicado").reduce((a,c)=>a+(c.valor_centavos||0),0);
  $("#f-count").textContent=`${l.length} caso(s) retornado(s) de ${DB.recursos_casos.length} lançado(s).`+(somaSolida?` Soma apenas do recebido/aplicado comprovado neste filtro: ${brl(somaSolida)}.`:"");
  $("#lista").innerHTML=l.length?`<div class="grid">${l.map(cardRecurso).join("")}</div>`
  :`<p class="vazio">Nenhum caso retorna neste filtro. Não localizado não é prova de inexistência.</p>`;};
 $("#f-ver").onchange=draw;$("#f-estagio").onchange=draw;$("#f-q").oninput=draw;
 $("#f-limpar").onclick=()=>{$("#f-ver").value="todos";$("#f-estagio").value="todos";$("#f-q").value="";draw();};draw();}
function paginaDespesas(){const dc=DC(),folha=dc.folha_servidores;
 const cat25=dc.categorias_2025.map(x=>({nome:x[0],valor:Math.round(x[1]*100)}));
 const forn=dc.fornecedores.map(x=>({nome:x[0],valor:Math.round(((x[1]||0)+(x[2]||0))*100)}));
 app.innerHTML=`<p class="kicker">Casa de Leis · legislatura atual</p><h1>Outras despesas da Câmara</h1>
 <p class="muted">Folha de servidores sem vereadores, total de despesas, categorias, fornecedores, licitações e contratos (parcial), patrimônio, veículo e combustível, comunicação e manutenção. Período: ${esc(dc.periodo)}. Cada bloco aponta a fonte pública clicável Betha/Câmara.</p>
 ${avisoRetrato()}<p class="fonte">Fontes públicas: <a href="${esc(dc.fontes.betha.url)}" target="_blank" rel="noreferrer">Betha — Portal da Transparência da Câmara</a> · <a href="${esc(dc.fontes.camara_transp.url)}" target="_blank" rel="noreferrer">Câmara — Transparência</a></p>
 <h2>Total de despesas — divergência entre consultas</h2>
 <div class="grid g3">${dc.totais.map(t=>`<article class="card"><h3>${esc(t.consulta)}</h3><p class="big">${brl(t.liquidado_pago_centavos)}</p>
 <p>Liquidado/pago 2025+2026${t.registros?` · ${t.registros} registro(s)`:""}.</p>
 ${t.empenho_bruto_centavos!=null?`<p>Empenho: ${brl(t.empenho_bruto_centavos)}</p>`:""}${t.nota?`<p class="muted">${esc(t.nota)}</p>`:""}${fonteDC(t.fonte)}</article>`).join("")}</div>
 <p class="vazio">${esc(dc.divergencia)}</p>${fonteDC("execucao")}${fonteDC("orcamentarias")}${fonteDC("credor")}
 <h2 style="margin-top:28px">Folha de servidores sem vereadores</h2>
 <div class="grid g3">
 <article class="card"><h3>2025</h3><p class="big">${brl(folha["2025_centavos"])}</p><p>Vencimentos ${brl(folha.vencimentos_2025_centavos)} + obrigações patronais ${brl(folha.patronais_2025_centavos)}.</p>${fonteDC("pessoal")}${fonteDC("orcamentarias")}</article>
 <article class="card"><h3>2026 até 18/12</h3><p class="big">${brl(folha["2026_centavos"])}</p><p>Consolidado em pessoal/encargos; ano não fechado.</p>${fonteDC("pessoal")}${fonteDC("orcamentarias")}</article>
 <article class="card"><h3>Total 2025+2026</h3><p class="big">${brl(folha.total_centavos)}</p><p>Com encargos patronais. Não é remuneração líquida.</p>${fonteDC("pessoal")}</article></div>
 <article class="card" style="margin-top:14px"><p>${esc(folha.nota)}</p>
 <p><strong>Competência 12/2026, servidores sem eletivos:</strong> bruta ${brl(folha.dezembro_2026.bruta_sem_eletivos_centavos)} · líquida ${brl(folha.dezembro_2026.liquida_sem_eletivos_centavos)} · encargos RGPS ${brl(folha.dezembro_2026.rgps_sem_eletivos_centavos)}.</p>
 <p class="muted">${esc(folha.dezembro_2026.nota)}</p><p>${esc(folha.limites)}</p>${fonteDC("folha")}${fonteDC("impacto")}${fonteDC("controle")}</article>
 <p class="muted">Para comparação de leitura, pessoal/subsídio de vereadores no mesmo recorte: ${brl(dc.vereadores_pessoal_centavos)} (2025+2026 até o corte).</p>${fonteDC("orcamentarias")}
 <h2 style="margin-top:28px">Despesas por categoria</h2>
 <h3>2025 — empenhado atualizado = liquidado = pago nas linhas principais</h3>
 <article class="card chart-card">${graficoBarras(cat25,"Gráfico de barras das despesas da Câmara por categoria em 2025")}${fonteDC("orcamentarias")}</article>
 <h3>2026 até 18/12 — por ação/grupo</h3><div class="grid">${dc.categorias_2026.map(x=>`<article class="card"><h3>${esc(x[0])}</h3>
 <p class="big">${brl(Math.round(x[2]*100))}</p><p>Liquidado/pago · empenhado atualizado ${brl(Math.round(x[1]*100))}.</p>${fonteDC("orcamentarias")}</article>`).join("")}</div>
 <p class="vazio">${esc(dc.categorias_nota)}</p>${fonteDC("orcamentarias")}
 <h2 style="margin-top:28px">Fornecedores e credores</h2>
 <article class="card chart-card">${graficoBarras(forn,"Gráfico de barras dos maiores fornecedores privados pagos em 2025 e 2026")}${fonteDC("credor")}</article>
 <div class="grid" style="margin-top:14px">${dc.fornecedores.map(x=>`<article class="card"><h3>${esc(x[0])}</h3>
 <p class="muted">${esc(x[3])}</p><p>2025 pago: ${x[1]==null?"—":brl(Math.round(x[1]*100))} · 2026 pago: ${x[2]==null?"—":brl(Math.round(x[2]*100))}</p>
 <p class="big">${brl(Math.round(((x[1]||0)+(x[2]||0))*100))}</p>${fonteDC("credor")}</article>`).join("")}</div>
 <p class="vazio">${esc(dc.fornecedores_nota)}</p>${fonteDC("credor")}
 <h2 style="margin-top:28px">Licitações, contratações e contratos (parcial)</h2>
 <article class="card"><p>${esc(dc.licitacoes.parcial)}</p>${fonteDC("controle")}${fonteDC("licitacoes")}</article>
 <div class="grid" style="margin-top:14px">${dc.licitacoes.exemplos.map(x=>`<article class="card"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p>${fonteDC(x[2])}</article>`).join("")}</div>
 <h2 style="margin-top:28px">Patrimônio</h2><article class="card"><p>${esc(dc.patrimonio)}</p>${fonteDC("orcamentarias")}${fonteDC("balanco")}${fonteDC("gestao2024")}${fonteDC("baixa")}</article>
 <h2 style="margin-top:28px">Veículo e combustível</h2><article class="card"><p>${esc(dc.veiculo)}</p>${fonteDC("veiculo")}${fonteDC("credor")}${fonteDC("controle")}</article>
 <h2 style="margin-top:28px">Comunicação</h2><div class="grid">${dc.comunicacao.map(x=>`<article class="card"><h3>${esc(x[0])}</h3><p class="big">${brl(Math.round(x[1]*100))}</p>${fonteDC("credor")}</article>`).join("")}</div>
 <p class="vazio">${esc(dc.comunicacao_nota)}</p>${fonteDC("credor")}${fonteDC("publicidade")}
 <h2 style="margin-top:28px">Manutenção e serviços operacionais</h2><article class="card"><p>${esc(dc.manutencao)}</p>${fonteDC("credor")}${fonteDC("jardinagem")}${fonteDC("sanesul")}</article>
 <h2 style="margin-top:28px">Limites — o que não foi localizado</h2><div class="grid">${dc.limites.map(x=>`<article class="card"><p>${esc(x)}</p>${fonteDC("betha")}${fonteDC("camara_transp")}</article>`).join("")}</div>`;}
async function paginaBusca(params){const q=(params.get("q")||"").trim();
 app.innerHTML=`<h1>Pesquisa</h1><form id="f-busca"><label><strong>Nome, palavra, número ou destino</strong>
 <input name="q" value="${esc(q)}" style="max-width:520px"></label><p><button class="btn">Buscar</button></p></form><div id="resultado"></div>`;
 $("#f-busca").onsubmit=e=>{e.preventDefault();go("/busca?q="+encodeURIComponent(new FormData(e.target).get("q")||""));};
 if(!q){$("#resultado").innerHTML=`<p class="muted">Digite pelo menos uma palavra. Matérias do SAPL exigem 3 letras.</p>`;return;}
 const termo=norm(q);
 const vers=DB.vereadores.filter(v=>norm(v.nome_parlamentar+" "+v.nome_completo+" "+v.partido_sigla).includes(termo));
 let mats=null,erro=null;
 if(q.length>=3){try{mats=await materias({q,ano:2026,page:1});}catch(e){erro=e.message;}}
 const el=$("#resultado");if(!el)return;
 el.innerHTML=(vers.length?`<h2>Vereadores</h2><div class="grid g3">${vers.map(cardVereador).join("")}</div>`:"")+
  `<h2>Diárias</h2>`+(vers.length?`<div class="grid">${vers.map(v=>{const dv=diariaDoVereador(v.slug);return dv?`<article class="card"><h3><a href="#/vereadores/${v.slug}" data-link>${esc(v.nome_parlamentar)}</a></h3><p class="big">${brl(dv.pago_atual_total_centavos)}</p><p>Valor pago atual em diárias, 2025 a 20/12/2026 · ${qtd(dv.diarias_previstas_total)} diária(s) prevista(s). Nome no portal: ${esc(dv.nome_betha)}.</p>${fontesDiarias()}</article>`:"";}).join("")}</div><p><a class="btn sec" href="#/diarias" data-link>Filtrar diárias por vereador, ano e situação</a></p>`
   :`<p class="vazio">Nenhum vereador corresponde a “${esc(q)}” para mostrar diárias. Totais da legislatura atual estão na <a href="#/diarias" data-link>página de Diárias</a>.</p>${fontesDiarias()}`)
  +(()=>{const cs=DB.recursos_casos.filter(c=>norm(`${c.titulo} ${c.objeto} ${c.detalhe} ${c.vereadores.join(" ")}`).includes(termo)||vers.some(v=>c.vereadores.includes(v.slug)));
   return `<h2>Recursos e emendas</h2>`+(cs.length?`<div class="grid">${cs.map(cardRecurso).join("")}</div><p><a class="btn sec" href="#/recursos" data-link>Filtrar recursos por vereador e estágio</a></p>`
   :`<p class="vazio">Nenhum caso de recurso/emenda corresponde a “${esc(q)}”. Totais e estágios estão na <a href="#/recursos" data-link>página de Recursos e emendas</a>.</p>`);})()
  +(["despesa","folha","servidor","fornecedor","contrato","licitacao","patrimonio","veiculo","combustivel","camara"].some(k=>termo.includes(k))
   ?`<h2>Outras despesas da Câmara</h2><article class="card"><p>Folha de servidores sem vereadores (com encargos): <strong>${brl(DC().folha_servidores.total_centavos)}</strong>, 2025+2026 até o corte.</p>${fonteDC("pessoal")}<p><a class="btn sec" href="#/despesas" data-link>Abrir despesas da Casa de Leis</a></p></article>`:"")+
  (erro?`<p class="vazio">${NAO} (${esc(erro)})</p>`:"")+
  (mats?`<h2>Matérias de 2026 no SAPL (${mats.total})</h2><div class="grid">${mats.itens.length?mats.itens.map(materiaCard).join(""):`<p class="vazio">Nada encontrado no SAPL com esse termo em 2026.</p>`}</div>`:"");}
function paginaSobre(){const fontes=[
 ["Vereadores, mandatos, mesa diretora e matérias legislativas.","SAPL da Câmara Municipal de Nova Andradina","https://sapl.novaandradina.ms.leg.br/"],
 ["Página institucional e acesso à transparência.","Portal da Câmara Municipal","https://www.novaandradina.ms.leg.br/"],
 ["Subsídio mensal fixado pela Resolução nº 01, de 22 de maio de 2024.","Relatório do controle interno — 1º quadrimestre de 2025","https://www.novaandradina.ms.leg.br/transparencia/arquivo/controle-interno/relatorio-1o-quadrimestre-de-2025"],
 ["Votos da apuração do TSE, usados para conferir o cadastro do SAPL.","Estadão — vereadores eleitos em Nova Andradina (2024)","https://www.estadao.com.br/politica/eleicoes/2024/veja-vereadores-eleitos-ms-nova-andradina/"],
 ["Diárias dos vereadores: empenhos, valores pagos e anulados da legislatura atual, com filtro cargo=VEREADOR.","Portal da Transparência Betha da Câmara — Despesas de Diárias e Viagens","https://transparencia.betha.cloud/#/g8W2Erf-PDWAlWuD2fif9w==/consulta/413731"],
 ["Diárias dos vereadores: quantidade de diárias previstas, período, finalidade e destino.","Portal da Transparência Betha da Câmara — Diárias","https://transparencia.betha.cloud/#/g8W2Erf-PDWAlWuD2fif9w==/consulta/413833"],
 ["Página oficial de diárias e tabela de valores da Câmara (Lei nº 1.858/2025).","Câmara Municipal de Nova Andradina — Transparência: Diárias","https://www.novaandradina.ms.leg.br/transparencia/diarias-2"],
 ["Auditoria de julho/2025 sobre excesso de diárias e limite de 50% do subsídio, sem nomear vereadores.","Relatório de Controle Interno nº 002/2025 — 2º quadrimestre de 2025","https://www.novaandradina.ms.leg.br/transparencia/arquivo/controle-interno/relatorio-2o-quadrimestre-de-2025/"],
 ["Despesas da Câmara: execução detalhada, despesas orçamentárias, pessoal, folha e credores.","Portal da Transparência Betha da Câmara","https://transparencia.betha.cloud/#/g8W2Erf-PDWAlWuD2fif9w=="],
 ["Licitações, contratos, balanço, controle interno e emendas impositivas.","Câmara Municipal — Transparência","https://www.novaandradina.ms.leg.br/transparencia"]];
 app.innerHTML=`<p class="kicker">Nova Andradina · Mato Grosso do Sul</p><h1>Sobre o Olhômetro</h1>
 <p>O Olhômetro Digital é uma plataforma independente de consulta, organização e acompanhamento de informações públicas. O ponto de partida é a Câmara Municipal de Nova Andradina.</p>
 <p>A ideia é juntar, num só lugar, o que hoje está espalhado em portais, documentos e sistemas oficiais — sem exigir que a pessoa entenda de legislação ou de contabilidade pública.</p>
 <p><strong>De olho no que acontece na sua cidade.</strong></p><p>Informação pública. Dados oficiais. Tudo mais perto do cidadão.</p>
 <p>Esta versão inclui as outras despesas da Casa de Leis — folha de servidores (sem vereadores), total de despesas com a divergência entre consultas, categorias, fornecedores, licitações e contratos em recorte parcial, patrimônio, veículo e comunicação — sempre com fonte pública clicável Betha/Câmara. Não inclui salários do Executivo. Nada aqui é nota de desempenho, ranking ou acusação.</p>
 <p>A atuação legislativa é lida na API pública do SAPL. Diárias entram com os totais conferidos no Portal da Transparência Betha da Câmara, sempre apontando a fonte pública; a lista de cada empenho fica na consulta oficial. Recursos e emendas separam recebido/aplicado comprovado, depósito relatado, pedido sem recebimento localizado e emenda impositiva municipal — pedido nunca é somado ao recebido.</p>
 <section class="card"><h2>Autoria</h2><p><strong>Idealizador e criador:</strong> Carlos Eduardo Azevedo Rodrigues</p>
 <p>Tecnólogo em Gestão da Tecnologia da Informação — UNIFRAN (2017)</p>
 <p>Iniciativa independente, educativa e não comercial de transparência cidadã.</p><p>Criado em 2025 · Dados locais: retrato conferido em 20/12/2026 · Página corrigida em 01/01/2027 (capa e filtros sem promessa vazia; fonte e data em cada bloco; acessibilidade)</p></section>
 <h2>Fontes prioritárias</h2><div class="grid">${fontes.map(f=>`<article class="card"><p>${esc(f[0])}</p>${fonte(f[1],f[2])}</article>`).join("")}</div>`;}

function paginaSimples(titulo,corpo){app.innerHTML=`<h1>${titulo}</h1>${corpo}`;}
async function render(){navAtivo();scrollTo(0,0);
 if(!DB){try{DB=await(await fetch("./dados.json")).json();
  DB.vereadores.sort((a,b)=>a.nome_parlamentar.localeCompare(b.nome_parlamentar,"pt-BR"));}
  catch(e){app.innerHTML=`<p class="vazio">Falha ao carregar os dados locais.</p>`;return;}}
 const {path,params}=rotaAtual();
 const TITULOS={"/":"Início","/vereadores":"Vereadores","/diarias":"Diárias","/atuacao":"Atuação legislativa","/recursos":"Recursos e emendas","/despesas":"Despesas da Câmara","/busca":"Pesquisa","/sobre":"Sobre","/privacidade":"Privacidade","/correcoes":"Informar um erro"};
 document.title=(TITULOS[path]||(path.startsWith("/vereadores/")?"Perfil do vereador":"Página"))+" — Olhômetro Digital, Nova Andradina";
 requestAnimationFrame(()=>{const m=$("#app");if(m)m.focus({preventScroll:true});});
 if(path==="/")return paginaInicio();
 if(path==="/vereadores")return paginaVereadores();
 if(path.startsWith("/vereadores/"))return paginaVereador(decodeURIComponent(path.split("/")[2]));
 if(path==="/diarias")return paginaDiarias();
 if(path==="/atuacao")return paginaAtuacao(params);
 if(path==="/recursos")return paginaRecursos();
 if(path==="/despesas")return paginaDespesas();
 if(path==="/busca")return paginaBusca(params);
 if(path==="/sobre")return paginaSobre();
 if(path==="/privacidade")return paginaSimples("Privacidade",`<p>Esta página pública não pede cadastro, não coleta dados pessoais e não usa rastreadores próprios. Consultas de atuação legislativa são feitas diretamente à API pública do SAPL.</p>`);
 if(path==="/correcoes")return paginaSimples("Informar um erro",`<p>Encontrou dado errado ou documento que falta? Envie a página, o trecho e, se possível, o documento oficial que comprova a correção. Nenhum dado é alterado sem fonte conferida.</p><p class="vazio">Canal de envio direto ainda não está ativo nesta versão pública. Guarde o documento-fonte para encaminhamento ao responsável pela atualização.</p>`);
 if(path==="/admin"||path==="/login")return paginaSimples("Área de atualização",`<p class="vazio">O painel de atualização com banco de dados e login não faz parte desta versão pública estática. A consulta pública continua aberta nas demais páginas.</p>`);
 paginaSimples("Página não encontrada",`<p class="vazio">O endereço solicitado não existe. <a href="#/" data-link>Voltar ao início</a></p>`);}
render();
