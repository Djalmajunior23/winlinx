import { useState } from 'react';
import type { OSType } from '../types/simulator';
import { PIPE_ACTIONS, PIPE_END, PIPE_PREDICTIONS, simulatePipe, type PipePrediction, type PipeRuns } from '../core/pipeLab';

export function PipeLab({ runs, onChange }: {
  runs: PipeRuns;
  onChange: (os: OSType, prediction: PipePrediction, step: number) => void;
}) {
  const [os, setOS] = useState<OSType>('linux');
  const [prediction, setPrediction] = useState<PipePrediction | ''>('');
  const [feedback, setFeedback] = useState('');
  const run = runs[os];
  const step = run?.step ?? 0;
  const state = simulatePipe(os, step);

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h3 className="font-semibold text-slate-100">Pipe anônimo compartilhado</h3>
      <p className="text-sm text-slate-300">O produtor e o auxiliar mantêm referências de escrita para o mesmo canal. O consumidor tem a ponta de leitura.</p>
      <label className="block text-sm text-slate-300">Sistema do pipe
        <select className="ml-2 rounded bg-slate-950 p-2" value={os} onChange={event => {
          setOS(event.target.value as OSType);
          setPrediction('');
          setFeedback('');
        }}>
          <option value="linux">Linux · descritores</option>
          <option value="windows">Windows · handles</option>
        </select>
      </label>
      <dl className="grid grid-cols-2 gap-2 text-sm text-slate-300">
        <dt>Consumidor</dt><dd>{state.references.reader} · leitura aberta</dd>
        <dt>Produtor</dt><dd>{state.references.producer} · {state.writers.includes('Produtor') ? 'escrita aberta' : 'fechada'}</dd>
        <dt>Auxiliar</dt><dd>{state.references.helper} · {state.writers.includes('Auxiliar') ? 'escrita aberta' : 'fechada'}</dd>
        <dt>Conteúdo do canal</dt><dd>{state.buffer || 'Vazio'}</dd>
        <dt>Consumidor</dt><dd>{state.pending ? 'Leitura bloqueada' : 'Sem leitura pendente'}</dd>
      </dl>
      {!run && (
        <label className="block text-sm text-slate-300">Previsão da primeira leitura
          <select className="ml-2 rounded bg-slate-950 p-2" value={prediction} onChange={event => setPrediction(event.target.value as PipePrediction | '')}>
            <option value="">Selecione</option>
            {Object.entries(PIPE_PREDICTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      )}
      {run && <p className="text-sm text-slate-300">Previsão registrada: {PIPE_PREDICTIONS[run.prediction]}</p>}
      {step < PIPE_END - 1 && (
        <button type="button" className="text-cyan-300 disabled:opacity-50" disabled={!run && !prediction}
          onClick={() => {
            const answer = run?.prediction ?? prediction;
            if (answer) onChange(os, answer, step + 1);
          }}>{PIPE_ACTIONS[step]}</button>
      )}
      {step === PIPE_END - 1 && run && (
        <div className="space-y-2">
          <p className="text-sm text-slate-300">Que referência precisa ser fechada para a leitura terminar?</p>
          <div className="flex flex-wrap gap-3 text-sm text-cyan-300">
            {['Consumidor', 'Produtor', 'Auxiliar'].map(owner => (
              <button key={owner} type="button" onClick={() => {
                if (owner === 'Auxiliar') {
                  setFeedback('');
                  onChange(os, run.prediction, PIPE_END);
                } else {
                  setFeedback(owner === 'Produtor' ? 'A escrita do produtor já está fechada.'
                    : 'O consumidor tem a ponta de leitura. A escrita ainda está aberta em outro processo.');
                }
              }}>Fechar referência do {owner}</button>
            ))}
          </div>
        </div>
      )}
      {feedback && <p role="status" className="text-sm text-amber-300">{feedback}</p>}
      <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-300">
        {state.timeline.map(event => <li key={event.step}>{event.event}</li>)}
      </ol>
    </section>
  );
}
