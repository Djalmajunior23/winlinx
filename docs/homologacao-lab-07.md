# Homologação do Lab 07 · Escalonamento e espera por I/O

- **Identificador:** `lab-escalonamento-io-v1`
- **Revisão:** 1
- **Vínculo com a aplicação:** [a0f8643](https://github.com/Djalmajunior23/winlinx/commit/a0f8643327778cdb7a5bca6e8543a0465070a4ab).
- **CI técnica após estabilizar o teste de navegador:** [Execução 46209684475](https://github.com/Djalmajunior23/winlinx/actions/runs/46209684475).

## Modelo didático

A simulação tem uma CPU, tarefas disponíveis no tick 0 e troca de contexto
sem custo. A tarefa I/O usa um tick de CPU, bloqueia por três ticks e
precisa de mais um tick de CPU após o desbloqueio. A outra tarefa ocupa
oito ticks de CPU. A tabela registra os estados durante cada intervalo.

A referência usa fila circular e quantum de dois ticks. Na variante de
prioridade, a tarefa I/O pode interromper a tarefa CPU quando volta a ficar
pronta. A variante de quantum usa fatias de um tick e conserva as prioridades.
O modelo compara políticas didáticas de escalonamento.

## Critérios de aceite

| Cenário | I/O termina | Tarefa I/O volta à CPU | Espera pronta após o I/O | Duração do I/O |
|---|---:|---:|---:|---:|
| Referência | 4 | 5 | 1 | 3 |
| Prioridade | 4 | 4 | 0 | 3 |
| Quantum 1 | 4 | 4 | 0 | 3 |

A evidência exige observar o rastro antes de responder. O teste de navegador
verifica a rejeição de uma resposta incorreta, a retomada de uma linha do
tempo parcial, a conclusão, o dossiê com as três execuções e o reset.

## Piloto pedagógico dos Labs 06 e 07

1. Antes de abrir as dicas, peça a cada aluno que preveja o resultado.
2. No Lab 06, solicite que o aluno explique a diferença entre o retorno da
   abertura e o resultado do comando, citando um rastro de cada sistema.
3. No Lab 07, solicite que o aluno aponte o tick em que o I/O termina e
   explique a diferença entre estar pronto e estar em execução.
4. Registre o commit, a revisão, o número de participantes, os pontos que
   exigiram ajuda e a decisão do instrutor.

O piloto com alunos e o aceite do instrutor estão pendentes.
