export const SCHEDULER_SCENARIOS = {
  baseline: { label: 'Referência · quantum 2', quantum: 2, preferIO: false },
  priority: { label: 'Prioridade para I/O · quantum 2', quantum: 2, preferIO: true },
  quantum: { label: 'Quantum 1 · mesma prioridade', quantum: 1, preferIO: false }
} as const;

export type SchedulerScenario = keyof typeof SCHEDULER_SCENARIOS;
export const SCHEDULER_IDS = Object.keys(SCHEDULER_SCENARIOS) as SchedulerScenario[];
export type SchedulerProgress = Partial<Record<SchedulerScenario, number>>;
type Job = 'cpu' | 'io';
type JobState = 'pronto' | 'em execução' | 'bloqueado' | 'concluído';

export function simulateScheduler(scenario: SchedulerScenario) {
  const { quantum, preferIO } = SCHEDULER_SCENARIOS[scenario];
  const ioDuration = 3;
  const remaining = { cpu: 8, io: 2 };
  const ready: Job[] = ['io', 'cpu'];
  const waiting = { cpu: 0, io: 0 };
  const response: Partial<Record<Job, number>> = {};
  const timeline: Array<{ tick: number; running: Job; cpu: JobState; io: JobState; event: string }> = [];
  let running: Job | undefined;
  let slice = 0;
  let wakeAt: number | undefined;
  let resumedAt: number | undefined;

  for (let tick = 0; remaining.cpu + remaining.io > 0; tick++) {
    const woke = tick === wakeAt;
    if (woke) ready.push('io');
    if (running && (slice === 0 || (woke && preferIO))) {
      ready.push(running);
      running = undefined;
    }
    if (!running) {
      running = preferIO && ready.includes('io')
        ? ready.splice(ready.indexOf('io'), 1)[0] : ready.shift();
      slice = quantum;
    }
    // The CPU workload lasts long enough to cover the fixed blocked interval.
    if (!running) throw new Error('Cenário de aula sem tarefa pronta.');

    response[running] ??= tick;
    if (running === 'io' && wakeAt !== undefined) resumedAt ??= tick;
    for (const job of ready) waiting[job]++;
    const state = (job: Job): JobState => remaining[job] === 0 ? 'concluído'
      : job === running ? 'em execução'
      : job === 'io' && wakeAt !== undefined && tick < wakeAt ? 'bloqueado'
      : 'pronto';
    const startsIO = running === 'io' && remaining.io === 2;
    timeline.push({
      tick, running, cpu: state('cpu'), io: state('io'),
      event: startsIO ? 'A tarefa I/O solicita uma operação e bloqueia no próximo tick.'
        : woke ? 'A operação de I/O termina. A tarefa volta à fila de prontos.'
        : resumedAt === tick ? 'A tarefa I/O volta a executar.' : ''
    });
    remaining[running]--;
    slice--;
    if (startsIO) wakeAt = tick + 1 + ioDuration;
    if (startsIO || remaining[running] === 0) running = undefined;
  }

  return {
    timeline, metrics: {
      ioDuration, wakeAt: wakeAt!, resumedAt: resumedAt!, postIOWait: resumedAt! - wakeAt!,
      waiting, response
    }
  };
}
