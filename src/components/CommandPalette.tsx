import React, { useState, useEffect } from 'react';
import { Search, Terminal, Shield, ArrowRight, X, Cpu, Layers, HardDrive, Key, Crosshair, Cloud, Radio, Network } from 'lucide-react';
import { ActiveTab } from './Navbar';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: ActiveTab) => void;
}

interface CommandItem {
  id: ActiveTab;
  title: string;
  category: string;
  keywords: string;
  icon: any;
}

const COMMANDS: CommandItem[] = [
  { id: 'dashboard', title: 'Dashboard Geral de Módulos', category: 'Navegação', keywords: 'home inicio painel modulos launcher', icon: Layers },
  { id: 'dual-lab', title: 'Dual-Terminal Interativo (Linux vs Windows)', category: 'Prática', keywords: 'terminal shell bash powershell lab', icon: Terminal },
  { id: 'comparator', title: 'Comparador de Comandos OS', category: 'Referência', keywords: 'comparar linux windows equivalencia', icon: Layers },
  { id: 'kernel', title: 'Anatomia do Kernel (Ring 0 vs Ring 3)', category: 'Arquitetura', keywords: 'kernel ring0 ring3 mmu syscalls monolítico hibrido', icon: Cpu },
  { id: 'processes', title: 'Árvore de Processos (pstree / tasklist)', category: 'Arquitetura', keywords: 'processos pstree tasklist masquerading kill', icon: Cpu },
  { id: 'memory', title: 'Memória Virtual, ASLR & DEP/NX', category: 'Arquitetura', keywords: 'memoria aslr dep nx rop shellcode buffer overflow', icon: Cpu },
  { id: 'filesystem', title: 'Sistemas de Arquivos (POSIX vs NTFS ADS)', category: 'Arquitetura', keywords: 'filesystem inodes permissions acl dacl mft ads alternate data streams', icon: HardDrive },
  { id: 'registry', title: 'Registro do Windows (RunAsPPL Hardening)', category: 'Arquitetura', keywords: 'registro regedit hklm runasppl lsass sam', icon: Shield },
  { id: 'firewall', title: 'Firewall de Host (Netfilter/UFW vs WFP/netsh)', category: 'Defesa', keywords: 'firewall iptables ufw netsh wfp portas c2 drop', icon: Shield },
  { id: 'forensics', title: 'Central Forense (Event Viewer & auditd)', category: 'SOC & Forense', keywords: 'logs forense eventvwr auditd 4688 4625 auth.log', icon: Shield },
  { id: 'edr', title: 'Console de Telemetria EDR SOC', category: 'SOC & Forense', keywords: 'edr soc alertas telemetria incidentes mitre', icon: Shield },
  { id: 'sandbox', title: 'Sandbox de Detonação de Malware', category: 'Engenharia Reversa', keywords: 'sandbox cuckoo detonação anti-vm score', icon: Crosshair },
  { id: 'reversing', title: 'Engenharia Reversa de Binários (PE vs ELF)', category: 'Engenharia Reversa', keywords: 'reversing ghidra ida pe elf dissasembly', icon: Key },
  { id: 'mem-forensics', title: 'Forense de Memória RAM (Volatility 3)', category: 'SOC & Forense', keywords: 'volatility malfind memory.raw dkom', icon: HardDrive },
  { id: 'yara-sigma', title: 'Detecção YARA & Regras SIGMA', category: 'Threat Hunting', keywords: 'yara sigma detection hunting regras rules', icon: Crosshair },
  { id: 'cloud-k8s', title: 'Segurança Cloud & Containers K8s', category: 'Cloud', keywords: 'docker k8s kubernetes escape container imds', icon: Cloud },
  { id: 'edr-evasion', title: 'Evasão de EDR (Direct Syscalls Hell\'s Gate)', category: 'Red Team', keywords: 'syscalls direto hells gate halos unhooking ntdll bypass', icon: Crosshair },
  { id: 'hashcat', title: 'Quebra de Credenciais (Hashcat GPU)', category: 'Red Team', keywords: 'hashcat shadow ntlm kerberoasting senhas crack', icon: Key },
  { id: 'threat-intel', title: 'Threat Intelligence (MISP & STIX 2.1)', category: 'SOC & Forense', keywords: 'misp cti ioc threat intel stix taxii', icon: Shield },
  { id: 'ics-ot', title: 'Sistemas Industriais OT (SCADA Modbus & Binwalk)', category: 'Sistemas Especiais', keywords: 'scada modbus plc siemens binwalk firmware ot', icon: Radio },
  { id: 'ebpf-tracer', title: 'eBPF Kernel Probes & Subsystems (Linux)', category: 'Observabilidade', keywords: 'ebpf bpftool kprobe tracepoint lsm bprm', icon: Cpu },
  { id: 'etw-ti', title: 'ETW-Ti Threat Intelligence (Windows NT)', category: 'Observabilidade', keywords: 'etw etw-ti logman threat intel kernel telemetria', icon: Shield },
  { id: 'container-runtime', title: 'Container Runtime Security (Falco & LSM)', category: 'Cloud', keywords: 'falco runtime container apparmor selinux', icon: Cloud },
  { id: 'deception', title: 'Cyber Deception & Honeytokens (Canary)', category: 'Defesa Ativa', keywords: 'canary honeytoken honeypot deception iscas', icon: Crosshair },
  { id: 'hypervisor-vbs', title: 'Hypervisor VBS & Credential Guard (NT)', category: 'Hardware Root of Trust', keywords: 'vbs hyper-v credential guard vtl0 vtl1 hvci mimikatz', icon: Shield },
  { id: 'zero-trust-kernel', title: 'Zero Trust Kernel (Linux IMA / dm-verity)', category: 'Hardware Root of Trust', keywords: 'ima evm dm-verity tpm attestation secure boot', icon: Shield },
  { id: 'confidential-computing', title: 'Confidential Computing (Intel SGX / AMD SEV)', category: 'Hardware Root of Trust', keywords: 'sgx sev enclave confidential computing tee mrenclave dma', icon: Cpu },
  { id: 'micro-segmentation', title: 'Zero Trust Micro-Segmentation (Cilium / SPIFFE)', category: 'Cloud & Redes', keywords: 'cilium spiffe spire microsegmentacao lateral movement ebpf mtls', icon: Network }
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onSelectTab }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = COMMANDS.filter(c => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return c.title.toLowerCase().includes(q) || 
           c.category.toLowerCase().includes(q) || 
           c.keywords.toLowerCase().includes(q);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div 
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/70 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Barra de Pesquisa */}
        <div className="p-4 border-b border-slate-800 flex items-center space-x-3 bg-slate-950/60">
          <Search className="w-5 h-5 text-cyan-400" />
          <input
            type="text"
            placeholder="Pesquisar módulo, técnica MITRE, ferramenta (ex: mimikatz, ebpf, vbs)..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            autoFocus
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lista de Resultados */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-slate-800/40">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              Nenhum módulo ou ferramenta encontrada para "{query}".
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition group ${
                    idx === selectedIndex ? 'bg-cyan-950/40 border border-cyan-800/60' : 'hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-cyan-400 group-hover:text-cyan-300">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-200 group-hover:text-cyan-300 transition">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-500 group-hover:text-slate-300">
                    <span className="hidden sm:inline">Pressionar</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Rodapé com Dicas */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center space-x-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300">ESC</span>
            <span>para fechar</span>
          </div>
          <div className="flex items-center space-x-2">
            <span>Atalho global:</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300">Ctrl + K</span>
          </div>
        </div>
      </div>
    </div>
  );
};