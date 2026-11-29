# Homologação do Lab 10 · Concorrência e sincronização

- **Identificador:** `lab-concorrencia-v1`
- **Revisão:** 1

| Cenário | Sequência de referência | Evidência |
|---|---|---|
| Sem proteção | A lê, B lê, A incrementa e grava, B incrementa e grava. | Ambas as tarefas leram o mesmo valor. O contador subiu apenas uma vez. |
| Com mutex | A lê, B tenta entrar, A incrementa e grava, B lê, incrementa e grava. | B esperou enquanto A tinha o mutex. O contador subiu duas vezes. |
| Avaliação | Repita o cenário em outra tentativa. | O valor inicial vem do identificador da tentativa, e o exercício verifica o contador, quem gravou e quem aguardou no rastro correspondente. |
| Dossiê | Exporte após concluir as duas tarefas. | O JSON contém a revisão, o valor inicial, a sequência observada e as respostas. |

A simulação representa intercalações explícitas de leitura, incremento local
e gravação. O mutex protege essa sequência no modelo. A atividade abstrai
ordenação de memória, operações atômicas e detalhes de implementação do SO.

## Roteiro combinado para homologação

Use as matrizes dos Labs 06 a 10. Registre o commit, a revisão de cada
laboratório, o resultado da CI, o número de participantes e o aceite do
instrutor. Peça que o aluno aponte o evento que permite ao processo
avançar e qual evidência confirma a resposta. Para o Lab 10, peça ainda
que explique por que duas gravações podem contabilizar só um incremento.

O piloto com alunos e a decisão pedagógica ainda estão pendentes.
