import React, { useState } from 'react';
import { 
  Network, 
  Terminal, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  Lock, 
  Layers, 
  Play, 
  RotateCcw
} from 'lucide-react';

interface NetworkWorkload {
  id: string;
  name: string;
  zone: 'DB-PAYMENTS' | 'API-GATEWAY' | 'FRONTEND' | 'DMZ';
  ip: string;
  identitySpiffeId: string;
  mtlsStatus: 'ENFORCED' | 'PLAIN_REJECTED';
}

interface ZeroTrustFlowRule {
  id: string;
  source: string;
  destination: string;
  allowedPort: number;
  action: 'ALLOW_IDENTITY_VERIFIED' | 'BLOCK_DEFAULT_DENY';
  reason: string;
}

export const ZeroTrustMicroSegmentationView: React.FC<{
  onCaptureFlag?: (flag: string) => void;
  onRecordForensicLogs?: (newLogs: any[]) => void;
}> = ({ onCaptureFlag, onRecordForensicLogs }) => {
  const [workloads] = useState<NetworkWorkload[]>([
    { id: 'wl-1', name: 'payment-processor-pod-8b', zone: 'DB-PAYMENTS', ip: '10.244.3.14', identitySpiffeId: 'spiffe://corp.local/ns/prod/sa/payment-sa', mtlsStatus: 'ENFORCED' },
    { id: 'wl-2', name: 'public-api-gateway-01', zone: 'API-GATEWAY', ip: '10.244.1.8', identitySpiffeId: 'spiffe://corp.local/ns/prod/sa/api-gateway-sa', mtlsStatus: 'ENFORCED' },
    { id: 'wl-3', name: 'compromised-jump-box', zone: 'DMZ', ip: '10.244.5.99', identitySpiffeId: 'spiffe://corp.local/ns/dmz/sa/untrusted-box', mtlsStatus: 'PLAIN_REJECTED' }
  ]);

  const [rules, setRules] = useState<ZeroTrustFlowRule[]>([
    { id: 'r-1', source: 'API-GATEWAY', destination: 'DB-PAYMENTS', allowedPort: 5432, action: 'ALLOW_IDENTITY_VERIFIED', reason: 'mTLS com certificado X.509 homologado via Istio/Cilium eBPF.' },
    { id: 'r-2', source: 'DMZ', destination: 'DB-PAYMENTS', allowedPort: 5432, action: 'BLOCK_DEFAULT_DENY', reason: 'Tentativa de movimentação lateral bloqueada por política Zero Trust padrão Deny-All.' }
  ]);

  const [flagUnlocked, setFlagUnlocked] = useState<boolean>(false);
  const [trafficLogs, setTrafficLogs] = useState<string[]>([
    '[eBPF Cilium Mesh] Micro-segmentação na camada L7/L4 ativa sem overhead de proxy iptables.',
    '[SPIFFE/SPIRE] Rotação periódica de certificados mTLS X.509 SVID (Validade: 60 minutos).'
  ]);

  const simulateLateralMovement = () => {
    setTrafficLogs(l => [
      `[LATERAL MOVEMENT ATTACK] Host 10.244.5.99 (DMZ) tentando conectar em 10.244.3.14:5432 (DB-PAYMENTS)...`,
      `[ENFORCEMENT ACTION] eBPF XDP Hook: Pacote TCP descartado! Nenhuma identidade SPIFFE válida apresentada.`,
      `[ALERTA SOC] Tentativa de bypass de micro-segmentação abortada na camada de Kernel.`,
      ...l
    ]);

    if (!flagUnlocked) {
      setFlagUnlocked(true);
      const flag = 'FLAG{WINLINX_ZEROTRUST_MICROSEGMENTATION_CILIUM_2026}';
      onCaptureFlag?.(flag);
      onRecordForensicLogs?.([{
        id: Math.random().toString(),
        timestamp: new Date().toLocaleTimeString(),
        os: 'linux',
        source: 'audit.log',
        severity: 'CRITICAL',
        user: 'system',
        computer: 'K8S-CILIUM-NODE',
        details: 'Movimentação lateral bloqueada por política de Micro-Segmentação Zero Trust L7 (Cilium eBPF).',
        mitreRef: 'T1021'
      }]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-950/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-purple-500/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20 text-purple-400">
              <Network className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-100">Zero Trust Micro-Segmentation & SPIFFE Identity (eBPF Mesh)</h2>
                <span className="px-2 py-0.5 text-[10px] bg-purple-950 text-purple-300 border border-purple-800 rounded font-mono font-semibold">
                  CILIUM / SPIRE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Substituição de firewalls legados baseados em IP por identidade criptográfica SPIFFE com bloqueio nativo de movimentação lateral.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={simulateLateralMovement}
              className="px-3.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Simular Movimentação Lateral da DMZ</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <Lock className="w-4 h-4 text-purple-400" />
              <span>Workloads & Identidades SPIFFE</span>
            </h3>

            <div className="space-y-2.5">
              {workloads.map(w => (
                <div key={w.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{w.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${w.mtlsStatus === 'ENFORCED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'}`}>
                      {w.mtlsStatus}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">Zona: <span className="text-purple-300">{w.zone}</span> (IP: {w.ip})</div>
                  <div className="text-[10px] text-slate-500 break-all">{w.identitySpiffeId}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Regras de Fluxo de Rede L7/L4 (CiliumNetworkPolicy)</span>
            </h3>

            <div className="space-y-3">
              {rules.map(r => (
                <div key={r.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{r.source} ➔ {r.destination}:{r.allowedPort}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${r.action.startsWith('ALLOW') ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'}`}>
                      {r.action}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-sans">{r.reason}</p>
                </div>
              ))}
            </div>

            {flagUnlocked && (
              <div className="p-3 bg-purple-950/30 border border-purple-900/60 rounded-xl flex items-center justify-between animate-in fade-in">
                <div className="flex items-center space-x-2 text-xs text-purple-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Movimentação lateral bloqueada e micro-segmentação Zero Trust validada com sucesso!</span>
                </div>
                <div className="px-2.5 py-1 bg-purple-900 border border-purple-700 text-purple-200 text-xs font-mono font-bold rounded">
                  FLAG&#123;WINLINX_ZEROTRUST_MICROSEGMENTATION_CILIUM_2026&#125;
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <Terminal className="w-3.5 h-3.5 text-purple-400" />
              <span>Log de Pacotes e Inspeção eBPF L7 em Tempo Real</span>
            </span>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1 max-h-40 overflow-y-auto">
              {trafficLogs.map((log, i) => (
                <div key={i} className="text-slate-400">{log}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
