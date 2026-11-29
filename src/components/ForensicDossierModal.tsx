import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  ShieldAlert, 
  ShieldCheck, 
  Award, 
  X, 
  ExternalLink,
  Copy,
  Terminal,
  Activity
} from 'lucide-react';
import { EDRAlert, ForensicLogRecord } from '../types/simulator';

interface ForensicDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedTasks: Set<string>;
  flagsFound: string[];
  edrAlerts: EDRAlert[];
  forensicLogs: ForensicLogRecord[];
  candidateName?: string;
}

export const ForensicDossierModal: React.FC<ForensicDossierModalProps> = ({
  isOpen,
  onClose,
  completedTasks,
  flagsFound,
  edrAlerts,
  forensicLogs,
  candidateName = 'Analista de SOC / Forense'
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const now = new Date().toLocaleString('pt-BR');
  const reportId = `WINLINX-IR-${Date.now().toString(36).toUpperCase()}`;

  const markdownContent = `# RELATÓRIO TÉCNICO DE INCIDENTE & DEFESA EM PROFUNDIDADE
## WinLinx Cybersecurity Architecture & Range Simulator
**ID do Relatório:** ${reportId}
**Data/Hora da Emissão:** ${now}
**Investigador / Operador:** ${candidateName}
**Ambiente:** Linux Monolítico (Ring 0/eBPF) vs Windows Híbrido NT (Ring 0/VBS/VTL 1)

---

### 1. Resumo Executivo da Operação
- **Laboratórios Práticos Concluídos:** ${completedTasks.size} tarefas homologadas
- **Flags de Segurança Capturadas:** ${flagsFound.length} artefatos auditados
- **Alertas de Telemetria EDR Registrados:** ${edrAlerts.length} detecções
- **Registros Forenses Auditados:** ${forensicLogs.length} eventos (Syscall/Auditd/EVTX)

---

### 2. Evidências Forenses & Flags Capturadas
${flagsFound.length === 0 ? '- *Nenhuma flag registrada na sessão atual.*' : flagsFound.map((f, i) => `${i + 1}. \`${f}\``).join('\n')}

---

### 3. Alertas de Telemetria do EDR (MITRE ATT&CK)
${edrAlerts.length === 0 ? '- *Sem alertas de severidade alta na sessão.*' : edrAlerts.map(a => `- **[${a.severity.toUpperCase()}]** \`${a.timestamp}\` - Comando: \`${a.triggeredCommand}\`: ${a.analystSummary} *(MITRE: ${a.mitreId})*`).join('\n')}

---

### 4. Conclusão & Postura de Hardening
O operador demonstrou proficiência no diagnóstico de vetores de privilégio (SUID, SeImpersonatePrivilege, Direct Syscalls, BYOVD), aplicação de barreiras de integridade (RunAsPPL, VBS/Credential Guard, Linux IMA/EVM) e isolamento em runtime.
`;

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadReport = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dossie-forense-${reportId}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div 
        className="w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Topo Modal */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <FileText className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-100">Dossiê Técnico Forense & Incident Response</h3>
              <p className="text-[11px] text-slate-400">ID: <span className="font-mono text-cyan-400">{reportId}</span></p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Corpo do Relatório */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs font-mono">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-500 uppercase block">Labs Validados</span>
              <span className="text-lg font-bold text-emerald-400">{completedTasks.size}</span>
            </div>
            <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-500 uppercase block">Flags Coletadas</span>
              <span className="text-lg font-bold text-cyan-400">{flagsFound.length}</span>
            </div>
            <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-500 uppercase block">Alertas EDR</span>
              <span className="text-lg font-bold text-rose-400">{edrAlerts.length}</span>
            </div>
            <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-500 uppercase block">Logs Gravados</span>
              <span className="text-lg font-bold text-amber-400">{forensicLogs.length}</span>
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl text-slate-300 leading-relaxed max-h-72 overflow-y-auto select-all">
            <pre className="whitespace-pre-wrap font-mono text-[11px]">{markdownContent}</pre>
          </div>
        </div>

        {/* Rodapé com Ações */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copiado para Área de Transferência!' : 'Copiar Markdown'}</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadReport}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs shadow-lg shadow-cyan-950/50 transition"
            >
              <Download className="w-4 h-4" />
              <span>Baixar Relatório (.md)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
