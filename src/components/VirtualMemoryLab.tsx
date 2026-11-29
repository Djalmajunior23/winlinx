import { useState } from 'react';
import {
  MEMORY_CASES, MEMORY_IDS, MEMORY_OUTCOMES, MEMORY_PAGES, hexAddress, simulateMemoryAccess,
  type MemoryCase, type MemoryOutcome, type MemoryPredictions
} from '../core/virtualMemoryLab';

export function VirtualMemoryLab({ predictions, onRun }: {
  predictions: MemoryPredictions;
  onRun: (scenario: MemoryCase, prediction: MemoryOutcome) => void;
}) {
  const [scenario, setScenario] = useState<MemoryCase>('resident');
  const [prediction, setPrediction] = useState<MemoryOutcome | ''>('');
  const saved = predictions[scenario];
  const result = saved ? simulateMemoryAccess(scenario) : null;

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h3 className="font-semibold text-slate-100">Mapa de memória e rastro de acesso</h3>
      <p className="text-sm text-slate-300">Cada acesso começa neste mapa. As páginas têm 4 KiB. R permite leitura e W permite escrita.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead><tr>{['Página virtual', 'Permissão', 'Presente', 'Quadro'].map(column => <th key={column} scope="col" className="p-2">{column}</th>)}</tr></thead>
          <tbody>{MEMORY_PAGES.map(page => (
            <tr key={page.page} className="border-t border-slate-800">
              <th scope="row" className="p-2">0x{page.page}000 a 0x{page.page}FFF</th>
              <td className="p-2">{page.permission}</td><td className="p-2">{page.frame === null ? 'Não' : 'Sim'}</td>
              <td className="p-2">{page.frame === null ? '—' : hexAddress(page.frame)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <label className="block text-sm text-slate-300">Cenário de memória
        <select className="ml-2 rounded bg-slate-950 p-2" value={scenario} onChange={event => {
          setScenario(event.target.value as MemoryCase);
          setPrediction('');
        }}>
          {MEMORY_IDS.map(id => <option key={id} value={id}>{MEMORY_CASES[id].label}</option>)}
        </select>
      </label>
      {result && saved ? (
        <div className="space-y-2 text-sm text-slate-300" role="status">
          <p>Previsão registrada: {MEMORY_OUTCOMES[saved]}</p>
          <p className="font-semibold text-cyan-300">Resultado: {MEMORY_OUTCOMES[result.outcome]}</p>
          <ol className="list-decimal space-y-1 pl-5">{result.trace.map(step => <li key={step}>{step}</li>)}</ol>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block text-sm text-slate-300">Sua previsão
            <select className="ml-2 rounded bg-slate-950 p-2" value={prediction} onChange={event => setPrediction(event.target.value as MemoryOutcome | '')}>
              <option value="">Selecione</option>
              {Object.entries(MEMORY_OUTCOMES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <button type="button" className="text-sm text-cyan-300 disabled:opacity-50" disabled={!prediction}
            onClick={() => { if (prediction) onRun(scenario, prediction); }}>Executar acesso</button>
        </div>
      )}
    </section>
  );
}
