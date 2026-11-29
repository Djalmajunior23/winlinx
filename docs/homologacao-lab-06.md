# Homologação do Lab 06 · Da execução ao kernel

- **Revisão do laboratório:** 1
- **Identificador:** `lab-execucao-kernel-v1`
- **Vínculo com a aplicação:** commit que incluir este dossiê.

## Objetivos e referências

O aluno deve identificar o contexto de processo, a abertura do arquivo e o
resultado de uma leitura no Linux e no Windows. Deve explicar onde a execução
com arquivo inexistente diverge de uma leitura bem-sucedida.

- No Linux, `execve` substitui a imagem do processo. A abertura devolve
  um descritor em caso de sucesso, e `read` devolve a quantidade de bytes lidos.
  [execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html) · [open(2)](https://man7.org/linux/man-pages/man2/open.2.html) · [read(2)](https://man7.org/linux/man-pages/man2/read.2.html)
- No Windows, o cenário usa `Get-Content` na sessão PowerShell. O rastro
  representa a abertura e a leitura com um handle e registra o status da
  operação. [Get-Content](https://learn.microsoft.com/powershell/module/microsoft.powershell.management/get-content) · [NtOpenFile](https://learn.microsoft.com/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntopenfile) · [NtReadFile](https://learn.microsoft.com/windows-hardware/drivers/ddi/wdm/nf-wdm-ntreadfile)

## Matriz de aceite

| Cenário | Evidência esperada |
|---|---|
| Linux, arquivo existente | Bash solicita um filho, `execve` carrega `cat`, `openat` devolve o descritor didático 3 e `read` informa bytes lidos. Saída do comando 0. |
| Linux, caminho inexistente | `cat` foi carregado, `openat` indica `ENOENT` e o fluxo termina antes da leitura. Saída do comando 1. |
| Windows, arquivo existente | `Get-Content` executa na sessão PowerShell, e `NtOpenFile` e `NtReadFile` indicam `STATUS_SUCCESS`. Saída do comando 0. |
| Windows, caminho inexistente | `NtOpenFile` indica `STATUS_OBJECT_NAME_NOT_FOUND` e o fluxo termina antes da leitura. Saída do comando 1. |
| Avaliação | Um descritor incorreto é rejeitado. As quatro evidências corretas concluem a tentativa. |
| Retomada e dossiê | Recarregar preserva o andamento e os rastros. O JSON inclui a revisão, a tentativa e os rastros dos quatro comandos. Reiniciar abre uma nova tentativa. |

## Escopo da simulação

O descritor 3 é fixado para esta atividade. A execução do filho de Bash é
representada por uma etapa didática e o cmdlet Windows permanece no processo
PowerShell. Os eventos são gerados pelo simulador. O cenário abstrai
escalonamento, cache, drivers e detalhes de implementação que podem variar
por versão. O código de saída apresentado é o da atividade simulada.

## Reprodução e decisão

1. Execute `npm test` e `npm run build`.
2. Execute `node tests/labs.browser.mjs` com Chrome disponível. Para
   Chromium, ajuste `WINLINX_CHROME`.
3. No Lab 06, peça ao aluno que preveja o resultado, execute cada leitura e
   explique, pelo dossiê, por que a falha aparece na abertura em ambos os casos.
4. Registre o commit avaliado, o resultado da CI, o nome do revisor e a
   decisão. No piloto, observe se os alunos distinguem processo, resultado
   da abertura e código de saída sem depender da dica.

A revisão do instrutor e o piloto pedagógico ficam pendentes de aceite.
