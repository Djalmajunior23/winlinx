# Homologação do Lab 09 · Comunicação entre processos

- **Identificador:** `lab-pipe-recursos-v1`
- **Revisão:** 1

## Matriz de aceite

| Etapa | Condição observada | Resultado esperado |
|---|---|---|
| 1–2 | Pipe vazio com escrita aberta | A leitura bloqueia. A escrita de Alfa permite que ela termine. |
| 3–5 | Beta está no buffer e o produtor fecha sua escrita | A leitura entrega Beta, mesmo com o produtor fechado. |
| 6–7 | O buffer está vazio e apenas o auxiliar mantém escrita aberta | A próxima leitura bloqueia. Fechar a escrita do auxiliar conclui a leitura pendente. |
| Comparação | Última escrita fechada e buffer vazio | Linux retorna zero bytes. No cenário Windows, ReadFile indica ERROR_BROKEN_PIPE. |
| Dossiê | Os dois sistemas foram executados | O JSON contém as previsões, as referências, a linha do tempo e a revisão. |

A linha do tempo é determinística e usa um pipe bloqueante com dados curtos,
sem saturação de buffer. Os descritores e handles são didáticos. O exercício
abstrai duplicação, herança, aspectos assíncronos e diferenças entre versões.

## Reprodução e piloto

Execute `npm test`, `npm run build` e `node tests/labs.browser.mjs`. Verifique
a retomada após recarga, a escolha incorreta da referência, a exportação e
o reset. No piloto, peça que o aluno use os rastros dos Labs 07 e 09 para
explicar o recurso ou evento pelo qual cada tarefa está esperando.

A revisão do instrutor e o piloto com alunos estão pendentes.

## Referências

- Fim de fluxo e referências abertas no Linux. [pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html)
- Operações bloqueantes em pipes anônimos no Windows. [Microsoft Learn](https://learn.microsoft.com/windows/win32/ipc/anonymous-pipe-operations)
