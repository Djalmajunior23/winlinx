import React from 'react';
import { Shield, FileText, Download, CheckCircle2, AlertTriangle, ExternalLink, X, Terminal, Cpu } from 'lucide-react';
import { ForensicLogRecord, EDRAlert } from '../types/simulator';

interface SOCReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedTasks: Set<string>;
  flagsFound: string[];
  edrAlerts: EDRAlert[];
  forensicLogs: ForensicLogRecord[];
}

export const SOCReportModal: React.FC<SOCReportModalProps> = ({
  isOpen,
  onClose,
  completedTasks,
  flagsFound,
  edrAlerts,
  forensicLogs
}) => {
  if (!isOpen) return null;

  const handleDownloadMarkdown = () => {
    const reportDate = new Date().toISOString();
    let md = `# RELATÓRIO TÉCNICO DE INCIDENTE & DEFESA SOC - WINLINX ULTIMATE\n`;
    md += `**Data da Emissão:** ${reportDate}\n`;
    md += `**Ambiente Auditado:** WinLinx OS Defense Range (Linux Monolítico vs Windows NT)\n\n`;
    md += `## 1. Resumo Executivo da Postura de Segurança\n`;
    md += `- **Tarefas Práticas Concluídas:** ${completedTasks.size}\n`;
    md += `- **Evidências / Flags de Validação Capturadas:** ${flagsFound.length}\n`;
    md += `- **Alertas EDR SOC Processados:** ${edrAlerts.length}\n`;
    md += `- **Logs Forenses Auditados:** ${forensicLogs.length}\n\n`;

    md += `## 2. Evidências Forenses (Flags Capturadas)\n`;
    if (flagsFound.length === 0) {
      md += `*Nenhuma flag capturada até o momento.*\n\n`;
    } else {
      flagsFound.forEach((flag, idx) => {
        md += `${idx + 1}. \`${flag}\`\n`;
      });
      md += `\n`;
    }

    md += `## 3. Telemetria de Incidentes & Alertas EDR\n`;
    if (edrAlerts.length === 0) {
      md += `*Nenhum incidente de EDR registrado na sessão.*\n\n`;
    } else {
      edrAlerts.slice(0, 10).forEach(al => {
        md += `- **[${al.severity.toUpperCase()}]** ${al.ruleName} | Técnica: \`${al.mitreId}\` (${al.mitreTechnique})\n`;
        md += `  *Comando disparador:* \`${al.triggeredCommand}\` | *Resumo:* ${al.analystSummary}\n`;
      });
      md += `\n`;
    }

    md += `## 4. Auditoria de Trilha Forense (Últimos Eventos)\n`;
    if (forensicLogs.length === 0) {
      md += `*Nenhum log forense registrado.*\n\n`;
    } else {
      forensicLogs.slice(-15).forEach(l => {
        md += `- [${l.timestamp}] [${l.os.toUpperCase()}] [${l.source}] ${l.details} (${l.user}@${l.computer})\n`;
      });
      md += `\n`;
    }

    md += `---\n*Documento gerado automaticamente pelo WinLinx Cyber Range.*\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `winlinx-dossie-soc-${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div 
        className="w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-800/80 text-cyan-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
                <span>Dossiê Forense & Relatório de Operações SOC</span>
              </h2>
              <p className="text-xs text-slate-400">
                Consolidação de evidências, métricas de ciberdefesa e cadeia de custódia
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo com Métricas */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-xs text-slate-400 font-medium">Flags Capturadas</div>
              <div className="text-2xl font-bold text-cyan-400 mt-1">{flagsFound.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-xs text-slate-400 font-medium">Labs Concluídos</div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{completedTasks.size}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-xs text-slate-400 font-medium">Alertas EDR</div>
              <div className="text-2xl font-bold text-rose-400 mt-1">{edrAlerts.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-xs text-slate-400 font-medium">Eventos Auditados</div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{forensicLogs.length}</div>
            </div>
          </div>

          {/* Destaques das Flags */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-2 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Evidências Forenses Registradas</span>
            </h3>
            {flagsFound.length === 0 ? (
              <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-xl text-xs text-slate-500">
                Nenhuma flag foi desbloqueada ainda. Resolva labs e execute comandos de hardening para registrar evidências.
              </div>
            ) : (
              <div className="max-h-40 overflow-y-auto p-3 bg-slate-950/50 border border-slate-800 rounded-xl space-y-1.5 font-mono text-xs">
                {flagsFound.map((f, i) => (
                  <div key={i} className="text-cyan-300 flex items-center space-x-2">
                    <span className="text-slate-600">[{i+1}]</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Rodapé de Ações */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Formato de exportação: Markdown estruturado para tickets Jira/SOC
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition"
            >
              Fechar
            </button>
            <button
              onClick={handleDownloadMarkdown}
              className="flex items-center space-x-2 px-4 py-2 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl shadow-lg shadow-cyan-950/50 transition"
            >
              <Download className="w-4 h-4" />
              <span>Baixar Dossiê (.md)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};