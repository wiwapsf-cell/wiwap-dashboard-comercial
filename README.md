# Dashboard Wiwap — revisão de 27/10/2026

## Publicação
Este ZIP contém o projeto completo. Descompacte e envie o conteúdo para a raiz do repositório existente, substituindo arquivos de mesmo nome. Não envie o ZIP fechado nem uma pasta adicional envolvendo o projeto. Publicação pela integração GitHub/Vercel existente. Nenhuma alteração de n8n é necessária para esta entrega.

## Bot: card e funil
O card usa leads únicos com primeira data de criação de agenda no CRM dentro do filtro, escolha de horário seguida de confirmação na jornada na mesma data da criação, sem encaminhamento humano ou remarcação entre essas ações. Inclui leads criados antes do filtro. Confirmações isoladas, simples espelhamento do CRM e remarcações não são novas agendas atribuídas ao Bot.
A última etapa do funil agora aplica exatamente essa validação, restringe aos leads criados no período e exige as etapas anteriores do funil. Portanto, seus IDs sempre são subconjunto do card: a última etapa nunca supera o card. Card e barras diárias continuam usando a mesma lista de IDs.
Atribuição conservadora com base no histórico textual; histórico incompleto pode subestimar resultados. Para autoria definitiva seria necessário registrar explicitamente Bot/Humano no momento da criação.

## Comercial: métricas independentes por data
- Templates enviados: eventos comerciais de Retomada Ativa aceitos pela Meta no período. Não comprova entrega/leitura. Deduplicação dos registros históricos por fase mantém a regra existente de 60 segundos, pois a exportação não fornece ID de mensagem.
- Leads alcançados: IDs únicos com envio comercial no período.
- Leads que responderam: IDs únicos com resposta registrada na jornada dentro do filtro, posterior a uma retomada comercial e anterior à próxima mensagem ativa. Pode ser resposta a template anterior ao período. Não é contagem de todas as mensagens do WipMessage nem comprovação de causa.
- Reuniões agendadas: todos os leads com primeira data de criação de agenda no CRM no período, de qualquer origem, sem exigir envio ou resposta de template. Mesma regra do card Agendamentos gerados da guia Agendas.
- Presentes: todos os leads com reunião no período e entrada Show-up na mesma data, de qualquer origem. Mesma regra da guia Agendas.
- Em contato solicitado: etapa atual de todos os leads do executivo. A base não fornece data histórica de entrada; por isso esse número não é apresentado como passagens no período.
Atribuição pelo responsável atual do CRM. Indicadores independentes, não são um funil. Não dividir respostas pelos envios do período como se fossem uma coorte única. Modelos detalham envios e respostas por identificação/tentativa, com texto do catálogo. Um lead pode aparecer em mais de um modelo; não somar essas contagens de leads. Lista de conferência limitada a 50 IDs por executivo; totais usam todos.

## Preservado
Demais guias e cálculos, correção de presença (presentes / todas as reuniões), exclusão de fins de semana no gráfico de show-up, remoções de Marketing e otimizações de desempenho.

## Validação
Testados deduplicação de respostas, resposta a template antigo, agenda sem template, card versus funil do Bot, card versus gráfico diário, equivalência de agendas/presenças entre Comercial e Agendas, filtro por executivo, navegação e largura móvel. Testes em Chrome com bases locais de referência; não representam auditoria ao vivo de todos os IDs do CRM. Nada foi publicado automaticamente.

## Visão gerencial — atualização final
Comercial passa a exibir Reuniões previstas pela data da reunião, incluindo agendas criadas antes do período, e mantém separadamente Agendamentos gerados pela primeira data de criação da agenda. São métricas distintas: nos prints enviados, 26 previstas para hoje e 13 criadas hoje. Presenças seguem a data da reunião. Os três indicadores devem coincidir com os respectivos cards da guia Agendas para a mesma base e os mesmos filtros.

Os cartões individuais exibem apenas os cinco executivos ativos da lista existente, retirando Elizabete Soares e o agrupamento Sem responsável. Nenhum dado foi excluído da base e nenhuma outra guia foi alterada. O resumo geral continua incluindo toda a base do filtro; por isso pode exceder a soma dos cinco cartões. Essa abrangência aparece na página. Os seis indicadores de cada executivo têm a mesma hierarquia visual, sem bloco especial para respostas. Detalhes de mensagens e IDs continuam disponíveis.

## Horários por executivo — 03/11/2026
Presença por horário agora tem duas faixas:
- Patrícia Rezende: 10h, 14h e 17h, com subtotal da pessoa.
- Vinicius Pedro: 11h, 15h e 17h, com subtotal da pessoa.
- Total geral do dia para todos os responsáveis e horários da base filtrada.

A divisão usa o responsável atual do lead no CRM e o horário efetivamente informado no campo de agenda. O número da opção (por exemplo “Opção 5 - Às 17h”) não é interpretado como horário. As duas faixas de 17h são independentes. Variações de acento/maiúsculas nos nomes são normalizadas.

As colunas de 16h e Outro foram removidas da faixa visual. Reuniões antigas ou fora dos novos horários não são excluídas: entram no subtotal da pessoa e no total geral, com aviso e detalhes expansíveis dos registros fora das faixas. Reuniões de outros responsáveis entram apenas no total geral. Por isso a soma dos três horários pode ser menor que o subtotal quando há agendas fora da grade atual.

Continua usando o dia de referência (fim do período selecionado) e respeita o filtro de hunter existente. Percentual = presentes / todas as reuniões de cada recorte. Presença exige entrada no Show-up na data da reunião. Mantida a regra de uma hora para encerramento: 10h termina às 11h, 14h às 15h, 17h às 18h; não classifica ausência antecipadamente.

Apenas js/sdr.js e css/sdr.css foram ajustados, além destas instruções. Outros scripts e HTML preservados a partir do ZIP do GitHub enviado em 03/11. Testes com a base consultada: total 47, 17h de Patrícia=3 e Vinicius=4, separação de presenças, filtro de hunter e celular sem overflow. Nenhuma publicação automática ou alteração em n8n.

## Equipe e metas vigentes — 03/11/2026, atualização final
Acompanhamento e Comercial exibem apenas Patrícia Rezende e Vinicius Pedro nos cartões e no filtro de executivos dessas duas guias. Outros responsáveis continuam no histórico das demais guias. Ao entrar nessas duas páginas com uma seleção antiga, o filtro volta para Todos.

Meta mensal de faturamento: Patrícia R$ 60.000; Vinicius R$ 40.000; time R$ 100.000. O Acompanhamento usa somente o faturamento da equipe ativa no resumo, ticket, projeção, gráficos e comparativos. Meta e restante variam com a seleção. Progresso mensal é faturamento/meta, em reais, e não contagem de setups dividida pela antiga meta de 47. O gráfico de metas usa os dois valores individuais. Removida a linha antiga de meta mensal de setups do gráfico acumulado, pois o objetivo informado é financeiro.

A meta semanal existente de 12 setups por executivo foi mantida: 24 para os dois. Não foi criada uma nova meta semanal financeira. O mês de referência e a projeção por dias úteis seguem o comportamento anterior do painel.

Comercial mantém seu resumo geral da base filtrada, para reconciliação com Agendas; os cartões individuais passam a apenas dois. As faixas de horários e cálculos de Agendas da entrega anterior foram preservados. Nenhum dado histórico foi excluído e nenhum fluxo n8n foi alterado.

Testados metas totais/individuais, progresso e restante com faturamento sintético, exclusão de outros executivos do faturamento da equipe, filtro contextual, gráfico de metas, apresentação móvel e preservação dos horários das 17h por pessoa. Testes não são auditoria de valores financeiros ao vivo. Publicação manual pelo GitHub.

## Horários automáticos por executivo — 04/11/2026 (regra vigente)
Substitui a grade fixa de horários por pessoa das versões anteriores. Cada linha de Patrícia Rezende e Vinicius Pedro mostra somente os horários efetivamente registrados nas reuniões daquele responsável no dia de referência e filtro selecionados, em ordem cronológica. O dia de referência continua sendo o fim do período selecionado.

Trocar o responsável do card no CRM muda a pessoa à qual a reunião aparece atribuída; a coluna do horário da reunião é criada automaticamente para essa pessoa após a sincronização e a próxima leitura do painel. O horário continua vindo do campo da reunião: trocar responsável não altera a hora cadastrada.

O subtotal de cada pessoa é a soma de suas colunas; horários sem preenchimento ou não reconhecidos ficam em coluna identificada como Horário não informado, sem sumir do total. Quando não há reuniões da pessoa no dia, mostra aviso e subtotal zero, sem colunas de horários fixos vazias. Reuniões de outros responsáveis permanecem no total geral, com aviso e detalhes para conferência.

Mantidos contagens e percentuais, presença na mesma data da reunião, encerramento após uma hora, filtro de hunter e demais guias/metas. Apenas js/sdr.js e css/sdr.css alterados, além deste documento, a partir do ZIP (15) recebido.

Testados reprodução de 19 reuniões com horários trocados entre os dois responsáveis, mudança de responsável sem mudança do total, separação de presenças às 17h, horários com minutos, filtro, preservação dos demais scripts e visualização no Chrome/celular. Dados de teste não são auditoria ao vivo dos cards de 04/11.

Publicação: descompactar e substituir o conteúdo na raiz do repositório existente no GitHub. Nenhuma mudança de n8n necessária. Nenhuma publicação automática realizada.
