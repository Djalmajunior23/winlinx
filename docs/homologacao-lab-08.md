# Homologação do Lab 08 · Memória virtual e proteção de páginas

- **Identificador:** `lab-memoria-virtual-v1`
- **Revisão:** 1

## Matriz de aceite

| Operação | Página inicial | Resultado esperado |
|---|---|---|
| Ler `0x1234` | Página 1 presente, R/W, quadro `0xA` | Leitura imediata em `0xA234`. |
| Ler `0x2345` | Página 2 ausente, R/W | O kernel disponibiliza o quadro `0xC` e a instrução é retomada em `0xC345`. |
| Escrever em `0x3456` | Página 3 presente, somente leitura | A escrita é negada por proteção. O acesso não produz endereço físico no resultado. |

Cada execução parte de um mapa independente, com páginas de 4 KiB e quadros
fixos. O modelo abstrai TLB, níveis de tabelas, política de substituição e
detalhes de como o SO disponibiliza a página. Uma falta recuperável pode ser
resolvida sem I/O em sistemas reais. As sinalizações reais dependem da
arquitetura, do sistema e da configuração.

## Reprodução e aceite pedagógico

- Execute `npm test`, `npm run build` e `node tests/labs.browser.mjs`.
- Verifique rejeição de evidência incorreta, retomada após recarregar, a
  presença das previsões e rastros no dossiê, e o reset do cenário.
- No piloto, peça ao aluno que aponte no mapa por que disponibilizar um
  quadro permite retomar a leitura de B e por que isso não resolve a escrita de C.

A revisão do instrutor e o piloto pedagógico permanecem pendentes.

## Referências para revisão

- Tabelas de páginas e tradução de endereços. [Documentação do kernel Linux](https://docs.kernel.org/mm/page_tables.html)
- Proteção de páginas e atributos de acesso. [Microsoft Learn](https://learn.microsoft.com/windows/win32/memory/memory-protection)
