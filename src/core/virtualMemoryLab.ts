const PAGE_SIZE = 4096;

export const MEMORY_CASES = {
  resident: { label: 'A · Leitura em 0x1234', address: 0x1234, operation: 'leitura' },
  nonresident: { label: 'B · Leitura em 0x2345', address: 0x2345, operation: 'leitura' },
  protected: { label: 'C · Escrita em 0x3456', address: 0x3456, operation: 'escrita' }
} as const;

export type MemoryCase = keyof typeof MEMORY_CASES;
export const MEMORY_IDS = Object.keys(MEMORY_CASES) as MemoryCase[];

export const MEMORY_OUTCOMES = {
  immediate: 'Acesso imediato',
  recovered: 'Falha de página recuperável',
  denied: 'Violação de proteção'
} as const;

export type MemoryOutcome = keyof typeof MEMORY_OUTCOMES;
export type MemoryPredictions = Partial<Record<MemoryCase, MemoryOutcome>>;

export const MEMORY_PAGES = [
  { page: 1, permission: 'R/W', frame: 0xA },
  { page: 2, permission: 'R/W', frame: null },
  { page: 3, permission: 'R', frame: 0xB }
] as const;

export const hexAddress = (address: number) => '0x' + address.toString(16).toUpperCase();

export function simulateMemoryAccess(id: MemoryCase, offsetOverride?: number, recoveryFrame = 0xC) {
  const { address: referenceAddress, operation } = MEMORY_CASES[id];
  const address = offsetOverride === undefined ? referenceAddress
    : referenceAddress - referenceAddress % PAGE_SIZE + offsetOverride;
  const page = Math.floor(address / PAGE_SIZE);
  const offset = address % PAGE_SIZE;
  const mapping = MEMORY_PAGES.find(entry => entry.page === page)!;
  let frame: number | null = mapping.frame;
  const trace = [`A MMU separa o endereço ${hexAddress(address)} em página ${page} e deslocamento ${hexAddress(offset)}.`];
  let outcome: MemoryOutcome = 'immediate';

  if (operation === 'escrita' && mapping.permission === 'R') {
    outcome = 'denied';
    trace.push('A entrada está presente e permite apenas leitura. O kernel recebe uma violação de proteção e a escrita é negada.');
  } else if (frame === null) {
    outcome = 'recovered';
    trace.push('A entrada permite o acesso, mas a página ainda não está presente. A MMU sinaliza uma falha de página.');
    frame = recoveryFrame;
    trace.push(`O kernel disponibiliza o quadro ${hexAddress(frame)}, atualiza a entrada e retoma a instrução.`);
  } else {
    trace.push(`A página está presente no quadro ${hexAddress(frame)} e permite a operação.`);
  }

  const physicalAddress = outcome === 'denied' || frame === null ? null : frame * PAGE_SIZE + offset;
  if (physicalAddress !== null) trace.push(`A operação é concluída no endereço físico ${hexAddress(physicalAddress)}.`);

  return { address, operation, page, offset, initiallyPresent: mapping.frame !== null,
    permission: mapping.permission, outcome, physicalAddress, trace };
}
