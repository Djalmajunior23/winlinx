import { useState } from 'react';
import { CONCURRENCY_LIMIT, initialCounter, simulateCounter, type Actor, type ConcurrencyMode, type ConcurrencyRuns } from '../core/concurrencyLab';

export function ConcurrencyLab({ attemptId, runs, lockedModes, onChange }: {
  attemptId: string;
  runs: ConcurrencyRuns;
  lockedModes: ConcurrencyMode[];
  onChange: (mode: ConcurrencyMode, actions: Actor[]) => void;
}) {
  const [mode, setMode] = useState<ConcurrencyMode>('unlocked');
  const actions = runs[mode];
  const readonly = lockedModes.includes(mode);
  const trace = simulateCounter(initialCounter(attemptId), mode, actions);
  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h3 className="font-semibold text-slate-100">Ordem de execução e contador compartilhado</h3>
      <p className="text-sm text-slate-300">Cada tarefa lê o contador, incrementa sua cópia local e grava o resultado. Escolha qual tarefa executa a próxima operação.</p>
      <label className="block text-sm text-slate-300">Política de sincronização
        <select className="ml-2 rounded bg-slate-950 p-2" value={mode} onChange={event => setMode(event.target.value as ConcurrencyMode)}>
          <option value="unlocked">Sem proteção</option>
          <option value="locked">Com mutex</option>
        </select>
      </label>
      <p role="status" className="text-sm text-slate-200">Contador inicial: {trace.start} · Contador atual: {trace.counter}{trace.holder && ` · Mutex com tarefa ${trace.holder}`}</p>
      <div className="flex flex-wrap gap-4 text-sm text-cyan-300">
        {(['A', 'B'] as const).map(actor => (
          <button key={actor} type="button" disabled={readonly || trace.tasks[actor].step === 3 || actions.length >= CONCURRENCY_LIMIT}
            className="rounded px-2 py-1 focus-visible:outline focus-visible:outline-cyan-300 disabled:opacity-50"
            onClick={() => onChange(mode, [...actions, actor])}>Avançar tarefa {actor}</button>
        ))}
        <button type="button" disabled={readonly} className="rounded px-2 py-1 focus-visible:outline focus-visible:outline-cyan-300 disabled:opacity-50" onClick={() => onChange(mode, [])}>Reiniciar cenário</button>
      </div>
      {trace.finished && !readonly && mode === 'unlocked' && trace.counter === trace.start + 2 && (
        <p className="text-xs text-amber-300">Os dois incrementos foram preservados. Reinicie e faça as duas leituras antes da primeira gravação.</p>
      )}
      {trace.finished && !readonly && mode === 'locked' && !trace.events.some(event => event.operation === 'wait') && (
        <p className="text-xs text-amber-300">Reinicie e tente avançar a segunda tarefa enquanto a primeira segura o mutex.</p>
      )}
      {actions.length >= CONCURRENCY_LIMIT && <p className="text-xs text-amber-300">Limite de ações atingido. Reinicie o cenário para continuar.</p>}
      <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-300">
        {trace.events.map((event, index) => <li key={index}>Tarefa {event.actor} · {event.detail}</li>)}
      </ol>
    </section>
  );
}
