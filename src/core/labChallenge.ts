import { PIPE_END, simulatePipe } from './pipeLab';
import { simulateScheduler } from './scheduler';
import { hexAddress, simulateMemoryAccess } from './virtualMemoryLab';
import type { LabDefinition } from '../types/simulator';

export const CHALLENGE_KINDS = ['scheduler', 'virtual-memory', 'pipe'] as const;
export type ChallengeKind = typeof CHALLENGE_KINDS[number];
export type ChallengeProgress = { kind: ChallengeKind; answers?: string[] };

interface Challenge {
  prompt: string;
  trace: string[];
  parameters: Record<string, string | number>;
  fields: { label: string; expected: string }[];
}

export function challengeKind(lab: LabDefinition): ChallengeKind | undefined {
  return lab.simulation === 'concurrency' ? undefined : lab.simulation;
}

export function buildChallenge(kind: ChallengeKind, attemptId: string): Challenge {
  const seed = [...attemptId].reduce((value, char) => (Math.imul(31, value) + char.charCodeAt(0)) >>> 0, 0);
  switch (kind) {
    case 'scheduler': {
      const ioDuration = 2 + seed % 5;
      const run = simulateScheduler('baseline', ioDuration);
      return {
        prompt: 'A tarefa I/O solicita uma operação com duração diferente. Compare o término do I/O com o retorno à CPU.',
        parameters: { ioDuration, quantum: 2 },
        trace: run.timeline.map(row => `Tick ${row.tick} · CPU: ${row.cpu} · I/O: ${row.io}${row.event ? ' · ' + row.event : ''}`),
        fields: [
          { label: 'Tick em que o I/O termina', expected: String(run.metrics.wakeAt) },
          { label: 'Ticks de espera pronta após o I/O', expected: String(run.metrics.postIOWait) }
        ]
      };
    }
    case 'virtual-memory': {
      const offset = 0x100 + seed % 0xE00;
      const recoveryFrame = 0xC + (seed >>> 8) % 8;
      const result = simulateMemoryAccess('nonresident', offset, recoveryFrame);
      return {
        prompt: 'A instrução acessa uma página ausente em outro endereço. Identifique o deslocamento e a tradução após a retomada.',
        parameters: { virtualAddress: hexAddress(result.address), pageSize: 4096, initialPermission: result.permission, recoveryFrame: hexAddress(recoveryFrame) },
        trace: result.trace,
        fields: [
          { label: 'Deslocamento na página (hexadecimal)', expected: hexAddress(result.offset) },
          { label: 'Endereço físico após a retomada (hexadecimal)', expected: hexAddress(result.physicalAddress!) }
        ]
      };
    }
    case 'pipe': {
      const os = seed % 2 === 0 ? 'linux' : 'windows';
      const descriptor = 5 + (seed >>> 8) % 80;
      const helper = os === 'linux' ? `fd ${descriptor}` : `handle ${hexAddress(0x60 + descriptor)}`;
      const bufferedPayload = `Dado-${1 + (seed >>> 16) % 99}`;
      const result = simulatePipe(os, PIPE_END, { helper, bufferedPayload });
      return {
        prompt: 'O auxiliar mantém uma referência diferente. Identifique o dado que restava e a referência fechada para concluir a leitura.',
        parameters: { platform: os, helper, bufferedPayload },
        trace: result.timeline.map(event => `Etapa ${event.step} · ${event.event}`),
        fields: [
          { label: 'Dado entregue após fechar o produtor', expected: bufferedPayload },
          { label: 'Referência de escrita fechada na última etapa', expected: result.references.helper }
        ]
      };
    }
  }
}

export function challengeErrors(challenge: Challenge, answers: string[]) {
  return challenge.fields.filter(({ expected }, index) =>
    answers[index]?.trim().toLowerCase() !== expected.toLowerCase()
  ).map(field => field.label);
}
