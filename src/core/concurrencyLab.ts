export const CONCURRENCY_MODES = ['unlocked', 'locked'] as const;
export type ConcurrencyMode = typeof CONCURRENCY_MODES[number];
export type Actor = 'A' | 'B';
export type ConcurrencyRuns = Record<ConcurrencyMode, Actor[]>;
export const CONCURRENCY_LIMIT = 32;

export function initialCounter(attemptId: string) {
  return 1 + [...attemptId].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 8;
}

export function simulateCounter(start: number, mode: ConcurrencyMode, actions: Actor[]) {
  const tasks = { A: { step: 0, local: 0 }, B: { step: 0, local: 0 } };
  let counter = start;
  let holder: Actor | undefined;
  let lastWriter: Actor | undefined;
  const events: Array<{ actor: Actor; operation: 'read' | 'add' | 'write' | 'wait'; counter: number; detail: string }> = [];

  for (const actor of actions) {
    const task = tasks[actor];
    if (task.step === 3) continue;
    if (mode === 'locked' && holder !== undefined && holder !== actor) {
      events.push({ actor, operation: 'wait', counter, detail: `Aguarda o mutex com a tarefa ${holder}.` });
      continue;
    }
    if (task.step === 0) {
      if (mode === 'locked') holder = actor;
      task.local = counter;
      events.push({ actor, operation: 'read', counter, detail: `Lê ${counter} para a cópia local.` });
    } else if (task.step === 1) {
      task.local++;
      events.push({ actor, operation: 'add', counter, detail: `Incrementa a cópia local para ${task.local}.` });
    } else {
      counter = task.local;
      lastWriter = actor;
      holder = undefined;
      events.push({ actor, operation: 'write', counter, detail: `Grava ${counter} no contador compartilhado.` });
    }
    task.step++;
  }
  return {
    start, mode, counter, holder, lastWriter, tasks, events,
    finished: tasks.A.step === 3 && tasks.B.step === 3
  };
}
