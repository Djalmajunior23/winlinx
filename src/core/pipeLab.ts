import type { OSType } from '../types/simulator';

export const PIPE_PLATFORMS = ['linux', 'windows'] as const;
export const PIPE_PREDICTIONS = {
  blocked: 'Leitura bloqueada',
  data: 'Dados disponíveis',
  eof: 'Fim de fluxo'
} as const;
export type PipePrediction = keyof typeof PIPE_PREDICTIONS;
export type PipeRuns = Partial<Record<OSType, { prediction: PipePrediction; step: number }>>;

export const PIPE_ACTIONS = [
  'Ler pipe vazio', 'Escrever Alfa', 'Escrever Beta', 'Fechar escrita do produtor',
  'Ler dados restantes', 'Ler novamente', 'Fechar a referência que resta'
] as const;
export const PIPE_END = PIPE_ACTIONS.length;

const REFERENCES = {
  linux: { reader: 'fd 3', producer: 'fd 4', helper: 'fd 4' },
  windows: { reader: 'handle 0x30', producer: 'handle 0x40', helper: 'handle 0x54' }
} as const;

export function simulatePipe(os: OSType, step: number, variant?: { helper: string; bufferedPayload: string }) {
  const calls = os === 'linux' ? { read: 'read', write: 'write', close: 'close' }
    : { read: 'ReadFile', write: 'WriteFile', close: 'CloseHandle' };
  const eof = os === 'linux' ? 'read retorna 0 bytes (EOF)' : 'ReadFile falha com ERROR_BROKEN_PIPE (fim do pipe)';
  const references = { ...REFERENCES[os], helper: variant?.helper ?? REFERENCES[os].helper };
  const writers = new Set(['Produtor', 'Auxiliar']);
  let buffer = '';
  let pending = false;
  const timeline = [];

  for (let index = 0; index < Math.min(step, PIPE_END); index++) {
    let event: string;
    switch (index) {
      case 0:
      case 4:
      case 5:
        if (buffer) {
          event = `Consumidor · ${calls.read}(${references.reader}) entrega ${buffer}.`;
          buffer = '';
        } else {
          pending = writers.size > 0;
          event = `Consumidor · ${calls.read}(${references.reader}) ${pending ? 'bloqueia: buffer vazio e há escritores abertos' : eof}.`;
        }
        break;
      case 1:
      case 2: {
        const payload = index === 1 ? 'Alfa' : variant?.bufferedPayload ?? 'Beta';
        buffer += payload;
        event = `Produtor · ${calls.write}(${references.producer}) envia ${payload}.`;
        if (pending) {
          event += ` A leitura pendente é retomada e recebe ${buffer}.`;
          pending = false;
          buffer = '';
        }
        break;
      }
      case 3:
      case 6: {
        const owner = index === 3 ? 'Produtor' : 'Auxiliar';
        const reference = index === 3 ? references.producer : references.helper;
        writers.delete(owner);
        event = `${owner} · ${calls.close}(${reference}).`;
        if (pending && !buffer && writers.size === 0) {
          event += ` A leitura pendente termina: ${eof}.`;
          pending = false;
        }
        break;
      }
      default:
        throw new Error('Etapa de pipe desconhecida.');
    }
    timeline.push({ step: index + 1, event, buffer, writers: [...writers], pending });
  }

  return { references, timeline, buffer, pending, writers: [...writers], eof };
}
