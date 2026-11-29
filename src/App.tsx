import { createLabWorkspaceStore } from './core/labPersistence';
import { createLabSession, executeLabCommand, recordAttemptLogs, type LabSession } from './core/labSession';
import type { LabDefinition } from './types/simulator';
import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { CertificateModal } from './components/CertificateModal';
import { CommandPalette } from './components/CommandPalette';
import { SOCReportModal } from './components/SOCReportModal';

// Code Splitting dos Módulos Especializados para Alta Performance
const CurriculumView = lazy(() => import('./components/CurriculumView').then(m => ({ default: m.CurriculumView })));
const LabRunnerView = lazy(() => import('./components/LabRunnerView').then(m => ({ default: m.LabRunnerView })));
const CommandComparator = lazy(() => import('./components/CommandComparator').then(m => ({ default: m.CommandComparator })));
const DualTerminalPlayground = lazy(() => import('./components/DualTerminalPlayground').then(m => ({ default: m.DualTerminalPlayground })));
const SyscallTracerView = lazy(() => import('./components/SyscallTracerView').then(m => ({ default: m.SyscallTracerView })));
const EDRTelemetryView = lazy(() => import('./components/EDRTelemetryView').then(m => ({ default: m.EDRTelemetryView })));
const ProcessArchitectureExplorer = lazy(() => import('./components/ProcessArchitectureExplorer').then(m => ({ default: m.ProcessArchitectureExplorer })));
const OSResourceAnatomyView = lazy(() => import('./components/OSResourceAnatomyView').then(m => ({ default: m.OSResourceAnatomyView })));
const VirtualMemoryInspector = lazy(() => import('./components/VirtualMemoryInspector').then(m => ({ default: m.VirtualMemoryInspector })));
const RegistryViewer = lazy(() => import('./components/RegistryViewer').then(m => ({ default: m.RegistryViewer })));
const HostFirewallSimulator = lazy(() => import('./components/HostFirewallSimulator').then(m => ({ default: m.HostFirewallSimulator })));
const KernelArchitectureView = lazy(() => import('./components/KernelArchitectureView').then(m => ({ default: m.KernelArchitectureView })));
const ForensicLogsViewer = lazy(() => import('./components/ForensicLogsViewer').then(m => ({ default: m.ForensicLogsViewer })));
const FileSystemPermissionsExplorer = lazy(() => import('./components/FileSystemPermissionsExplorer').then(m => ({ default: m.FileSystemPermissionsExplorer })));
const SecurityAuditView = lazy(() => import('./components/SecurityAuditView').then(m => ({ default: m.SecurityAuditView })));
const IPCArchitectureView = lazy(() => import('./components/IPCArchitectureView').then(m => ({ default: m.IPCArchitectureView })));
const KernelDriversView = lazy(() => import('./components/KernelDriversView').then(m => ({ default: m.KernelDriversView })));
const ThreatInjectorView = lazy(() => import('./components/ThreatInjectorView').then(m => ({ default: m.ThreatInjectorView })));
const CustomLabBuilderView = lazy(() => import('./components/CustomLabBuilderView').then(m => ({ default: m.CustomLabBuilderView })));
const MalwareSandboxView = lazy(() => import('./components/MalwareSandboxView').then(m => ({ default: m.MalwareSandboxView })));
const BinaryReverseEngineeringView = lazy(() => import('./components/BinaryReverseEngineeringView').then(m => ({ default: m.BinaryReverseEngineeringView })));
const NetworkTopologyPivotView = lazy(() => import('./components/NetworkTopologyPivotView').then(m => ({ default: m.NetworkTopologyPivotView })));
const AdversaryEmulationView = lazy(() => import('./components/AdversaryEmulationView').then(m => ({ default: m.AdversaryEmulationView })));
const SOARPlaybookView = lazy(() => import('./components/SOARPlaybookView').then(m => ({ default: m.SOARPlaybookView })));
const MemoryForensicsView = lazy(() => import('./components/MemoryForensicsView').then(m => ({ default: m.MemoryForensicsView })));
const YaraSigmaStudioView = lazy(() => import('./components/YaraSigmaStudioView').then(m => ({ default: m.YaraSigmaStudioView })));
const CloudContainerSecurityView = lazy(() => import('./components/CloudContainerSecurityView').then(m => ({ default: m.CloudContainerSecurityView })));
const EDREvasionSyscallsView = lazy(() => import('./components/EDREvasionSyscallsView').then(m => ({ default: m.EDREvasionSyscallsView })));
const CredentialCrackingView = lazy(() => import('./components/CredentialCrackingView').then(m => ({ default: m.CredentialCrackingView })));
const ThreatIntelMISPView = lazy(() => import('./components/ThreatIntelMISPView').then(m => ({ default: m.ThreatIntelMISPView })));
const ICSOTSecurityView = lazy(() => import('./components/ICSOTSecurityView').then(m => ({ default: m.ICSOTSecurityView })));
const EBPFKernelTracerView = lazy(() => import('./components/eBPFKernelTracerView').then(m => ({ default: m.EBPFKernelTracerView })));
const ETWThreatIntelView = lazy(() => import('./components/ETWThreatIntelView').then(m => ({ default: m.ETWThreatIntelView })));
const ContainerRuntimeSecurityView = lazy(() => import('./components/ContainerRuntimeSecurityView').then(m => ({ default: m.ContainerRuntimeSecurityView })));
const HoneypotDeceptionView = lazy(() => import('./components/HoneypotDeceptionView').then(m => ({ default: m.HoneypotDeceptionView })));
const HypervisorVBSView = lazy(() => import('./components/HypervisorVBSView').then(m => ({ default: m.HypervisorVBSView })));
const ZeroTrustKernelGuardView = lazy(() => import('./components/ZeroTrustKernelGuardView').then(m => ({ default: m.ZeroTrustKernelGuardView })));
const ConfidentialComputingView = lazy(() => import('./components/ConfidentialComputingView').then(m => ({ default: m.ConfidentialComputingView })));
const ZeroTrustMicroSegmentationView = lazy(() => import('./components/ZeroTrustMicroSegmentationView').then(m => ({ default: m.ZeroTrustMicroSegmentationView })));
import { PRACTICAL_LABS } from './data/labs';
import { SyscallTrace, EDRAlert, ForensicLogRecord, OperationalPosture, OSType } from './types/simulator';
import { WinLinxEventBridge } from './core/eventBridge';
import { Shield, ExternalLink, Terminal, Flame, BookOpen } from 'lucide-react';

export function App() {
  const [{ workspaceStore, initialWorkspace }] = useState(() => {
    const workspaceStore = createLabWorkspaceStore();
    let storage: Storage | null = null;
    try { storage = window.sessionStorage; } catch { /* The application can run without storage. */ }
    return { workspaceStore, initialWorkspace: workspaceStore.load(storage, PRACTICAL_LABS) };
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialWorkspace.openInLabs ? 'labs' : 'dashboard');
  const [activeLabId, setActiveLabId] = useState(initialWorkspace.activeLabId);
  const [keepBuilder, setKeepBuilder] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isSOCReportOpen, setIsSOCReportOpen] = useState(false);
  const [sessions, setSessions] = useState<Record<string, LabSession>>(initialWorkspace.sessions);
  const [customLabs, setCustomLabs] = useState<LabDefinition[]>(initialWorkspace.customLabs);
  const [sessionRevision, setSessionRevision] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const activeSession = sessions[activeLabId] ?? sessions[PRACTICAL_LABS[0].id];
  const onSessionChange = () => {
    activeSession.revision++;
    setSessionRevision(previous => previous + 1);
  };
  const activeScenario = [...PRACTICAL_LABS, ...customLabs].find(lab => lab.id === activeLabId);
  const { linux: linuxEngine, windows: windowsEngine } = activeSession;

  // Estados de telemetria sênior em tempo real
  const [syscalls, setSyscalls] = useState<SyscallTrace[]>([]);
  const [edrAlerts, setEdrAlerts] = useState<EDRAlert[]>([]);
  const [archivedLogs, setArchivedLogs] = useState(initialWorkspace.archivedLogs);
  const forensicLogs = [
    ...Object.values(sessions).flatMap(session => [...session.logs].reverse()),
    ...archivedLogs
  ];
  const [posture, setPosture] = useState<OperationalPosture>('blue-team');

  // Progresso do aluno com persistência local
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('winlinx_completed_tasks');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [flagsFound, setFlagsFound] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('winlinx_flags');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const bridge = WinLinxEventBridge.getInstance();
    bridge.notifyReady();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('winlinx_completed_tasks', JSON.stringify(Array.from(completedTasks)));
    } catch (e) {
      console.error(e);
    }
  }, [completedTasks]);

  useEffect(() => {
    try {
      localStorage.setItem('winlinx_flags', JSON.stringify(flagsFound));
    } catch (e) {
      console.error(e);
    }
  }, [flagsFound]);

  const openInLabs = activeTab === 'labs';
  const [saveRetry, setSaveRetry] = useState(0);
  useEffect(() => {
    try {
      workspaceStore.save(sessionStorage, {
        sessions, customLabs, archivedLogs, activeLabId, openInLabs
      });
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, [workspaceStore, sessions, customLabs, archivedLogs, activeLabId, openInLabs, sessionRevision, saveRetry]);

  const handleRecordSyscalls = (newTraces: SyscallTrace[]) => {
    setSyscalls(prev => [...prev, ...newTraces]);
  };

  const handleRecordEDRAlerts = (newAlerts: EDRAlert[]) => {
    setEdrAlerts(prev => [...prev, ...newAlerts]);
    if (newAlerts.length > 0) {
      const critical = newAlerts.find(a => a.severity === 'CRÍTICA' || a.severity === 'ALTA');
      if (critical) {
        showNotification(`🚨 [EDR SOC ALERT] ${critical.ruleName} (${critical.mitreId})`);
      }
    }
  };

  const handleRecordForensicLogs = (newLogs: ForensicLogRecord[]) => {
    setArchivedLogs(prev => [...newLogs, ...prev]);
  };

  const handleTaskCompleted = (taskId: string, flag?: string) => {
    setCompletedTasks(prev => {
      const next = new Set(prev);
      next.add(taskId);
      return next;
    });

    const bridge = WinLinxEventBridge.getInstance();
    bridge.notifyTaskCompleted(taskId, 'os-lab', flag);

    if (flag && !flagsFound.includes(flag)) {
      setFlagsFound(prev => [...prev, flag]);
      bridge.notifyFlagCaptured(flag);
      showNotification(`🚩 Flag Capturada: ${flag}`);
    } else {
      showNotification('✅ Tarefa do laboratório concluída com sucesso!');
    }
  };

  const handleCaptureFlag = (flag: string) => {
    if (!flagsFound.includes(flag)) {
      setFlagsFound(prev => [...prev, flag]);
      WinLinxEventBridge.getInstance().notifyFlagCaptured(flag);
      showNotification(`🚩 Flag Capturada no Playground: ${flag}`);
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleSelectLab = (labId: string) => {
    setSessions(previous => previous[labId] ? previous : { ...previous, [labId]: createLabSession() });
    setActiveLabId(labId);
    setActiveTab('labs');
  };

  const handleSessionLogs = (logs: ForensicLogRecord[]) => {
    recordAttemptLogs(activeLabId, activeSession, logs);
    onSessionChange();
  };

  const runSessionCommand = (os: OSType, command: string) => {
    const result = executeLabCommand(activeLabId, activeSession, os, command, activeScenario?.tasks.some(task => task.traceEvidence));
    onSessionChange();
    if (result.syscalls) handleRecordSyscalls(result.syscalls);
    if (result.edrAlerts) handleRecordEDRAlerts(result.edrAlerts);
    return result;
  };

  const handleExecuteRemediation = (os: OSType, command: string) => {
    const result = runSessionCommand(os, command);
    if (result.exitCode !== 0) {
      showNotification(result.error || result.output || 'A remediação falhou no simulador.');
      return;
    }
    if (result.stateChanges?.flagDiscovered) handleCaptureFlag(result.stateChanges.flagDiscovered);
    showNotification(`Comando executado no cenário: ${command}`);
  };

  const totalTasksCount = PRACTICAL_LABS.reduce((acc, l) => acc + l.tasks.length, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-cyan-500/80 px-4 py-3 rounded-xl shadow-2xl text-xs font-semibold text-cyan-300 flex items-center space-x-2 animate-in slide-in-from-bottom duration-300">
          <Flame className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
          <span>{notification}</span>
        </div>
      )}

      {/* Barra de Navegação */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={tab => {
          if (tab === 'certificate') {
            setIsCertificateOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        completedTasksCount={completedTasks.size}
        totalTasksCount={totalTasksCount}
        flagsFoundCount={flagsFound.length}
        activeAlertsCount={edrAlerts.length}
        posture={posture}
        onTogglePosture={() => setPosture(p => p === 'blue-team' ? 'red-team' : 'blue-team')}
        onOpenSearch={() => setIsCommandPaletteOpen(true)}
        onOpenReport={() => setIsSOCReportOpen(true)}
      />

      {/* Conteúdo Principal com Suspense para Code-Splitting */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Carregando módulo do Cyber Range...</p>
          </div>
        }>
        {activeTab === 'dashboard' && (
          <DashboardView
            setActiveTab={setActiveTab}
            onSelectLab={handleSelectLab}
            completedTasks={completedTasks}
            flagsFound={flagsFound}
          />
        )}

        {activeTab === 'modules' && (
          <CurriculumView onSelectLab={handleSelectLab} />
        )}

        {activeTab === 'kernel' && (
          <KernelArchitectureView />
        )}

        {activeTab === 'processes' && (
          <ProcessArchitectureExplorer
            linuxProcesses={linuxEngine.getProcesses()}
            windowsProcesses={windowsEngine.getProcesses()}
          />
        )}

        {activeTab === 'anatomy' && (
          <OSResourceAnatomyView />
        )}

        {activeTab === 'memory' && (
          <VirtualMemoryInspector />
        )}

        {activeTab === 'filesystem' && (
          <FileSystemPermissionsExplorer
            linuxRootFS={linuxEngine.getRootFS?.()}
            windowsRootFS={windowsEngine.getRootFS?.()}
          />
        )}

        {activeTab === 'security-audit' && (
          <SecurityAuditView
            scenarioTitle={activeScenario?.title}
            isLinuxCapFixed={!linuxEngine.hasPythonSetuidCapability()}
            isLinuxMalwareKilled={!linuxEngine.getProcesses().some(process => process.pid === 1337 && process.status !== 'stopped')}
            isWinLsassHardened={windowsEngine.isLsaPplConfigured()}
            isUpdaterPathFixed={windowsEngine.hasQuotedUpdaterPath()}
            linuxFirewallBlocked={linuxEngine.getFirewallStatus().blockedPorts.includes(4444)}
            windowsFirewallBlocked={windowsEngine.getFirewallStatus().blockedPorts.includes(8089)}
            linuxSuidVulnerable={linuxEngine.hasFindSetuid()}
            windowsDaclVulnerable={windowsEngine.hasCustomAppWritableDacl()}
            onExecuteRemediation={handleExecuteRemediation}
          />
        )}

        {activeTab === 'registry' && (
          <RegistryViewer
            registryData={windowsEngine.getRegistrySnapshot()}
          />
        )}

        {activeTab === 'firewall' && (
          <HostFirewallSimulator
            hosts={{
              linux: { firewall: linuxEngine.getFirewallStatus(), processes: linuxEngine.getProcesses() },
              windows: { firewall: windowsEngine.getFirewallStatus(), processes: windowsEngine.getProcesses() }
            }}
            onBlockPort={(os, port) => handleExecuteRemediation(os, os === 'linux'
              ? `ufw deny ${port}`
              : `netsh advfirewall firewall add rule name="Block ${port}" dir=in action=block protocol=TCP localport=${port}`
            )}
            onProbe={record => handleSessionLogs([record])}
          />
        )}

        {activeTab === 'forensics' && (
          <ForensicLogsViewer
            currentAttemptId={activeSession.id}
            logs={forensicLogs}
            onClearLogs={scope => {
              if (scope === 'attempt') activeSession.logs.length = 0;
              else {
                for (const session of Object.values(sessions)) {
                  if (session.logs.length) {
                    session.logs.length = 0;
                    session.revision++;
                  }
                }
                setArchivedLogs([]);
              }
              onSessionChange();
            }}
          />
        )}

        {activeTab === 'ipc' && (
          <IPCArchitectureView />
        )}

        {activeTab === 'drivers' && (
          <KernelDriversView />
        )}

        {activeTab === 'sandbox' && (
          <MalwareSandboxView />
        )}

        {activeTab === 'reversing' && (
          <BinaryReverseEngineeringView />
        )}

        {activeTab === 'network-pivot' && (
          <NetworkTopologyPivotView />
        )}

        {activeTab === 'adversary' && (
          <AdversaryEmulationView />
        )}

        {activeTab === 'soar' && (
          <SOARPlaybookView />
        )}

        {activeTab === 'mem-forensics' && (
          <MemoryForensicsView />
        )}

        {activeTab === 'yara-sigma' && (
          <YaraSigmaStudioView />
        )}

        {activeTab === 'cloud-k8s' && (
          <CloudContainerSecurityView />
        )}

        {activeTab === 'edr-evasion' && (
          <EDREvasionSyscallsView />
        )}

        {activeTab === 'hashcat' && (
          <CredentialCrackingView />
        )}

        {activeTab === 'threat-intel' && (
          <ThreatIntelMISPView />
        )}

        {activeTab === 'ics-ot' && (
          <ICSOTSecurityView />
        )}

        {activeTab === 'ebpf-tracer' && (
          <EBPFKernelTracerView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'etw-ti' && (
          <ETWThreatIntelView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'container-runtime' && (
          <ContainerRuntimeSecurityView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'deception' && (
          <HoneypotDeceptionView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'hypervisor-vbs' && (
          <HypervisorVBSView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'zero-trust-kernel' && (
          <ZeroTrustKernelGuardView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'confidential-computing' && (
          <ConfidentialComputingView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'micro-segmentation' && (
          <ZeroTrustMicroSegmentationView
            onCaptureFlag={handleCaptureFlag}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'threat-injector' && (
          <ThreatInjectorView onExecuteRemediation={handleExecuteRemediation} />
        )}

        {(activeTab === 'lab-builder' || keepBuilder) && (
          <div hidden={activeTab !== 'lab-builder'}>
            <CustomLabBuilderView onLoadCustomLab={lab => {
              setKeepBuilder(true);
              setCustomLabs(previous => [...previous.filter(item => item.id !== lab.id), lab]);
              handleSelectLab(lab.id);
            }} />
          </div>
        )}

        {activeTab === 'labs' && (
          <LabRunnerView
            key={activeLabId}
            activeLabId={activeLabId}
            labs={[...PRACTICAL_LABS, ...customLabs]}
            session={activeSession}
            onRetrySave={saveFailed ? () => setSaveRetry(previous => previous + 1) : undefined}
            storageNotice={saveFailed ? 'Não foi possível salvar a tentativa nesta aba. Exporte as evidências antes de recarregar.'
              : initialWorkspace.recoveryFailed ? 'Parte dos dados salvos estava indisponível. As tentativas intactas foram recuperadas.' : undefined}
            onSessionChange={onSessionChange}
            onOpenTool={setActiveTab}
            onSelectLab={handleSelectLab}
            onResetSession={() => {
              const previousLogs = [...activeSession.logs].reverse();
              setArchivedLogs(previous => [...previousLogs, ...previous]);
              setSessions(previous => ({ ...previous, [activeLabId]: createLabSession() }));
            }}
            onTaskCompleted={(id, flag) => {
              if (PRACTICAL_LABS.some(lab => lab.id === activeLabId) && !completedTasks.has(id)) {
                handleTaskCompleted(id, flag);
              }
            }}
            onLabFinished={(id, duration) => WinLinxEventBridge.getInstance().notifyLabFinished(id, duration)}
            completedTasks={completedTasks}
            onExecuteCommand={runSessionCommand}
            onRecordLogs={handleSessionLogs}
          />
        )}

        {activeTab === 'dual-lab' && (
          <DualTerminalPlayground
            onCaptureFlag={handleCaptureFlag}
            onRecordSyscalls={handleRecordSyscalls}
            onRecordEDRAlerts={handleRecordEDRAlerts}
            onRecordForensicLogs={handleRecordForensicLogs}
          />
        )}

        {activeTab === 'comparator' && (
          <CommandComparator />
        )}

        {activeTab === 'syscalls' && (
          <SyscallTracerView
            syscalls={syscalls}
            onClearSyscalls={() => setSyscalls([])}
          />
        )}

        {activeTab === 'edr' && (
          <EDRTelemetryView
            alerts={edrAlerts}
            onClearAlerts={() => setEdrAlerts([])}
          />
        )}
        </Suspense>
      </main>

      {/* Command Palette (Ctrl + K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectTab={setActiveTab}
      />

      {/* Relatório & Dossiê Forense SOC */}
      <SOCReportModal
        isOpen={isSOCReportOpen}
        onClose={() => setIsSOCReportOpen(false)}
        completedTasks={completedTasks}
        flagsFound={flagsFound}
        edrAlerts={edrAlerts}
        forensicLogs={forensicLogs}
      />

      {/* Modal de Certificado */}
      {isCertificateOpen && (
        <Suspense fallback={null}>
          <CertificateModal
            isOpen={isCertificateOpen}
            onClose={() => setIsCertificateOpen(false)}
            completedTasks={completedTasks}
            flagsFound={flagsFound}
          />
        </Suspense>
      )}

      {/* Rodapé Integrado */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-400">WinLinx OS Cybersecurity Simulator</span>
            <span>• Microfrontend Ready for CiberLab Ecosystem</span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setActiveTab('processes')}
              className="hover:text-slate-300 transition"
            >
              Processos do SO
            </button>
            <button
              onClick={() => setActiveTab('memory')}
              className="hover:text-slate-300 transition"
            >
              Memória (ASLR/DEP)
            </button>
            <button
              onClick={() => setActiveTab('registry')}
              className="hover:text-slate-300 transition"
            >
              Registro Windows
            </button>
            <button
              onClick={() => setActiveTab('firewall')}
              className="hover:text-slate-300 transition"
            >
              Firewall de Host
            </button>
            <button
              onClick={() => setIsCertificateOpen(true)}
              className="text-cyan-400 hover:text-cyan-300 transition"
            >
              Emitir Evidências
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
