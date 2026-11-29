import { useState } from 'react';
import { SCHEDULER_IDS, SCHEDULER_SCENARIOS, simulateScheduler, type SchedulerProgress, type SchedulerScenario } from '../core/scheduler';

export function SchedulerLab({ progress, onAdvance }: {
  progress: SchedulerProgress;
  onAdvance: (scenario: SchedulerScenario, step: number) => void;
}) {
  const [scenario, setScenario] = useState<SchedulerScenario>('baseline');
  const { timeline, metrics } = simulateScheduler(scenario);
  const shown = Math.min(progress[scenario] ?? 0, timeline.length);
  const finished = shown === timeline.length;
  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h3 className="font-semibold text-slate-100">Linha do tempo do escalonador</h3>
      <p className="text-sm text-slate-300">Preveja quando a tarefa I/O voltará à CPU. Avance um tick por vez ou veja o cenário completo.</p>
      <label className="block text-sm text-slate-300">Cenário de escalonamento
        <select className="ml-2 rounded bg-slate-950 p-2" value={scenario} onChange={event => setScenario(event.target.value as SchedulerScenario)}>
          {SCHEDULER_IDS.map(id => <option key={id} value={id}>{SCHEDULER_SCENARIOS[id].label}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap gap-3 text-sm text-cyan-300">
        <button type="button" disabled={finished} onClick={() => onAdvance(scenario, shown + 1)}>Avançar um tick</button>
        <button type="button" disabled={finished} onClick={() => onAdvance(scenario, timeline.length)}>Concluir cenário</button>
      </div>
      <p role="status" className="text-sm text-slate-300">{shown} de {timeline.length} ticks observados.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead><tr>{['Tick', 'Tarefa CPU', 'Tarefa I/O', 'Evento'].map(column => <th key={column} scope="col" className="p-2">{column}</th>)}</tr></thead>
          <tbody>{timeline.slice(0, shown).map(row => (
            <tr key={row.tick} className="border-t border-slate-800">
              <th scope="row" className="p-2">{row.tick}</th><td className="p-2">{row.cpu}</td>
              <td className="p-2">{row.io}</td><td className="p-2">{row.event}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {finished && <dl className="grid grid-cols-2 gap-2 text-xs text-slate-300">
        <dt>Duração do I/O</dt><dd>{metrics.ioDuration} ticks</dd>
        <dt>Espera pronta após o I/O</dt><dd>{metrics.postIOWait} ticks</dd>
        <dt>Espera total · CPU / I/O</dt><dd>{metrics.waiting.cpu} / {metrics.waiting.io} ticks</dd>
        <dt>Tempo de resposta · CPU / I/O</dt><dd>{metrics.response.cpu} / {metrics.response.io} ticks</dd>
      </dl>}
    </section>
  );
}
