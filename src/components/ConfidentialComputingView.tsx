import React, { useState } from 'react';
import { 
  Lock, 
  Cpu, 
  Terminal, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Play, 
  Key, 
  Layers, 
  Eye, 
  FileCheck
} from 'lucide-react';

interface EnclaveMeasurement {
  mrenclave: string;
  mrsigner: string;
  isvprodid: number;
  isvsvn: number;
}

interface SecretVaultItem {
  id: string;
  label: string;
  enclaveEncryptedData: string;
  plaintextSecret: string;
  unlocked: boolean;
}

export const ConfidentialComputingView: React.FC<{
  onCaptureFlag?: (flag: string) => void;
  onRecordForensicLogs?: (newLogs: any[]) => void;
}> = ({ onCaptureFlag, onRecordForensicLogs }) => {
  const [enclaveActive, setEnclaveActive] = useState<boolean>(true);
  const [attestationStatus, setAttestationStatus] = useState<'PENDING' | 'ATTESTED' | 'INVALID'>('ATTESTED');
  const [measurement] = useState<EnclaveMeasurement>({
    mrenclave: 'e83a991f82c40b8a1c92019b703e4981fa0e219488310ba249cf24d1a499ef1a',
    mrsigner: 'd1902837bc4491902a731ef84029103948192a019482930491029304928192a1',
    isvprodid: 1,
    isvsvn: 3
  });

  const [secrets, setSecrets] = useState<SecretVaultItem[]>([
    {
      id: 'sec-1',
      label: 'Chave Privada CA Corporativa (RSA-4096)',
      enclaveEncryptedData: 'AES-GCM-256(EPC_PAGE_0x7FFF004128... [Hardware Memory Encryption Key: MEK-01])',
      plaintextSecret: '-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA0987... [PROTEGIDO NO ENCLAVE]\n-----END RSA PRIVATE KEY-----',
      unlocked: false
    },
    {
      id: 'sec-2',
      label: 'Token de Acesso Mestre Cloud HSM',
      enclaveEncryptedData: 'AES-GCM-256(EPC_PAGE_0x7FFF004180... [Hardware Memory Encryption Key: MEK-02])',
      plaintextSecret: 'hsm_live_sec_9941a8fd902b489c1901a84f',
      unlocked: false
    }
  ]);

  const [flagUnlocked, setFlagUnlocked] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    '[Intel SGX/AMD SEV Driver] EPC (Enclave Page Cache) 128MB alocada em Ring -1.',
    '[Hardware Memory Encryption] TME-MK ativo com chaves AES-XTS geradas pelo gerador de números aleatórios de hardware.',
    '[Remote Attestation] IAS / DCAP Quoting Enclave validou a medição MRENCLAVE com sucesso.'
  ]);

  const testDMAReadAttack = () => {
    setConsoleLogs(l => [
      `[DMA ATTACK SIMULATION] Tentativa de leitura física da RAM via PCIe bus (Direct Memory Access)...`,
      `[HARDWARE INTERCEPTION] CPU Memory Encryption Engine (MEE) detectou leitura fora do Enclave seguro!`,
      `[PROTEÇÃO SGX/SEV] Dados retornados: 0xFFFFFFFFFFFFFFFF (Cifrado em hardware, zero dados vazados!).`,
      ...l
    ]);
  };

  const unlockSecret = (secId: string) => {
    setSecrets(prev => prev.map(s => s.id === secId ? { ...s, unlocked: true } : s));
    setConsoleLogs(l => [
      `[EENTER / ECALL] Transição segura para dentro do enclave autenticada.`,
      `[SEALED DATA] Descriptografia de página EPC em texto claro dentro da CPU.`,
      ...l
    ]);
    if (!flagUnlocked) {
      setFlagUnlocked(true);
      const flag = 'FLAG{WINLINX_CONFIDENTIAL_COMPUTING_SGX_ATTESTED_2026}';
      onCaptureFlag?.(flag);
      onRecordForensicLogs?.([{
        id: Math.random().toString(),
        timestamp: new Date().toLocaleTimeString(),
        os: 'linux',
        source: 'audit.log',
        severity: 'INFO',
        user: 'root',
        computer: 'SECURE-ENCLAVE-NODE',
        details: 'Attestation SGX DCAP / AMD SEV-SNP verificada com sucesso em hardware protegido.',
        mitreRef: 'T1552'
      }]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-cyan-500/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20 text-cyan-400">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-100">Confidential Computing & Secure Enclaves (Intel SGX / AMD SEV)</h2>
                <span className="px-2 py-0.5 text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 rounded font-mono font-semibold">
                  RING -1 / TEE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Isolamento criptográfico de memória em hardware contra rootkits de Kernel (Ring 0), hypervisors maliciosos e ataques físicos DMA.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={testDMAReadAttack}
              className="px-3.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Simular Ataque DMA na RAM</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-cyan-400" />
              <span>Medições Criptográficas (MRENCLAVE)</span>
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">MRENCLAVE (Hash do Código):</span>
                <span className="text-cyan-300 text-[11px] break-all bg-slate-950 p-2 rounded border border-slate-800 block mt-1">
                  {measurement.mrenclave}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">MRSIGNER (Assinatura do Autor):</span>
                <span className="text-slate-300 text-[11px] break-all bg-slate-950 p-2 rounded border border-slate-800 block mt-1">
                  {measurement.mrsigner}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-slate-950 p-2 rounded border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">ISV PROD ID</span>
                  <span className="text-emerald-400 font-bold">{measurement.isvprodid}</span>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">ISV SVN</span>
                  <span className="text-emerald-400 font-bold">{measurement.isvsvn}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-xl flex items-center space-x-2 text-xs text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Atestação Remota DCAP validada pela Raiz de Confiança da CPU Intel/AMD.</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              <span>Cofre de Dados Selados em Hardware (Sealed Data Pages)</span>
            </h3>

            <div className="space-y-3">
              {secrets.map(sec => (
                <div key={sec.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{sec.label}</span>
                    <button
                      onClick={() => unlockSecret(sec.id)}
                      className="px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 rounded text-xs transition"
                    >
                      {sec.unlocked ? 'Descriptografado via Enclave' : 'Acessar com EENTER (Ring -1)'}
                    </button>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 break-all bg-slate-900/60 p-2.5 rounded border border-slate-800/80">
                    {sec.unlocked ? (
                      <span className="text-emerald-300 font-semibold">{sec.plaintextSecret}</span>
                    ) : (
                      <span className="text-slate-500">{sec.enclaveEncryptedData}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {flagUnlocked && (
              <div className="p-3 bg-emerald-950/30 border border-emerald-900/60 rounded-xl flex items-center justify-between animate-in fade-in">
                <div className="flex items-center space-x-2 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Transição e atestação remota de Confidential Computing executadas com sucesso!</span>
                </div>
                <div className="px-2.5 py-1 bg-emerald-900 border border-emerald-700 text-emerald-200 text-xs font-mono font-bold rounded">
                  FLAG&#123;WINLINX_CONFIDENTIAL_COMPUTING_SGX_ATTESTED_2026&#125;
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>Console de Telemetria do TEE / Enclave Driver</span>
            </span>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1 max-h-40 overflow-y-auto">
              {consoleLogs.map((log, i) => (
                <div key={i} className="text-slate-400">{log}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
