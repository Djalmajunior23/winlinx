import { useState } from 'react';
import { buildChallenge, challengeErrors, type ChallengeKind, type ChallengeProgress } from '../core/labChallenge';

const parameterLabels: Record<string, string> = {
  ioDuration: 'Duração do I/O', quantum: 'Quantum', virtualAddress: 'Endereço virtual',
  pageSize: 'Tamanho da página (bytes)', initialPermission: 'Permissão inicial', platform: 'Sistema'
};

export function LabChallenge({ attemptId, kind, progress, onChange }: {
  attemptId: string;
  kind: ChallengeKind;
  progress?: ChallengeProgress;
  onChange: (progress: ChallengeProgress) => void;
}) {
  const [feedback, setFeedback] = useState('');
  const challenge = buildChallenge(kind, attemptId);
  const started = progress?.kind === kind;
  const passed = started && progress.answers !== undefined;
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 text-sm text-slate-300">
      <h3 className="font-semibold text-slate-100">Desafio da tentativa</h3>
      <p>{challenge.prompt}</p>
      <dl className="grid grid-cols-2 gap-1 text-xs">
        {Object.entries(challenge.parameters).filter(([key]) => Object.hasOwn(parameterLabels, key)).map(([key, value]) => (
          <div key={key}>
            <dt>{parameterLabels[key]}</dt>
            <dd className="font-mono text-slate-100">{value}</dd>
          </div>
        ))}
      </dl>
      {!started ? <button type="button" className="text-cyan-300" onClick={() => onChange({ kind })}>Executar desafio variável</button> : (
        <>
          <ol className="max-h-56 overflow-auto list-decimal pl-5 space-y-1 text-xs">
            {challenge.trace.map((event, index) => <li key={index}>{event}</li>)}
          </ol>
          {passed ? <p role="status" className="text-emerald-300">Desafio concluído nesta tentativa.</p> : (
            <form className="space-y-2 text-xs" onSubmit={event => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const answers = challenge.fields.map((_, index) => String(data.get(String(index)) ?? '').trim());
              const errors = challengeErrors(challenge, answers);
              if (errors.length) setFeedback(`Confira no rastro: ${errors.join(', ')}.`);
              else {
                setFeedback('');
                onChange({ kind, answers });
              }
            }}>
              {challenge.fields.map(({ label }, index) => (
                <label key={label} className="block">
                  {label}
                  <input name={String(index)} required maxLength={100}
                    className="block w-full rounded border border-slate-700 bg-slate-950 px-2 py-1" />
                </label>
              ))}
              <button type="submit" className="text-cyan-300">Registrar resposta do desafio</button>
              <p role="status" className="text-amber-300">{feedback}</p>
            </form>
          )}
        </>
      )}
    </section>
  );
}
