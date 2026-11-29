import { LabDefinition } from '../types/simulator';

export const PRACTICAL_LABS: LabDefinition[] = [
  {
    id: 'lab-permissions-dacl',
    moduleSlug: 'mod-2-permissoes-acesso',
    title: 'Lab 01: Caça e Remediação de Permissões Críticas (SUID vs DACL)',
    difficulty: 'Iniciante',
    category: 'Permissões & Acesso',
    durationMinutes: 25,
    description: 'Investigue permissões anômalas no Linux e no Windows que possibilitam escalação local de privilégios. Execute o reconhecimento e realize a remediação como um analista de defesa.',
    realWorldScenario: 'Durante um pentest interno, o atacante explorou um binário com bit SUID esquecido em um servidor Linux e uma pasta de aplicativo com permissões abertas para o grupo Users em uma estação Windows. Sua missão é identificar e corrigir ambas as brechas.',
    mitreTechniques: [
      { id: 'T1548.001', name: 'Abuse Elevation Control Mechanism: Setuid and Setgid' },
      { id: 'T1548.002', name: 'Bypass User Account Control' }
    ],
    learningGoals: [
      'Executar comandos de busca por arquivos com bit SUID no Linux (find -perm -4000).',
      'Analisar listas de controle de acesso NTFS no Windows utilizando o comando icacls.',
      'Remediar as permissões inseguras restaurando o princípio do menor privilégio.'
    ],
    tasks: [
      {
        id: 'task-1-linux-suid-find',
        title: 'Tarefa 1: Identificar o binário SUID vulnerável no Linux',
        targetOS: 'linux',
        instructions: 'No terminal Linux, procure por binários configurados com bit SUID ativo em todo o sistema. Dica: use o comando find filtrando por permissão -4000.',
        objective: 'Localizar o utilitário administrativo find com bit SUID habilitado indevidamente.',
        hint: 'Digite: find / -perm -4000 2>/dev/null',
        validateWithEngineFlag: true,
        flagReward: 'FLAG{WINLINX_LINUX_SUID_DISCOVERED}'
      },
      {
        id: 'task-2-linux-suid-fix',
        title: 'Tarefa 2: Remediar a permissão do binário no Linux',
        targetOS: 'linux',
        instructions: 'Remova a permissão SUID do binário /bin/find para que ele não execute mais com os privilégios do usuário root.',
        objective: 'Remover o bit SUID com o comando chmod.',
        hint: 'Execute: chmod 755 /bin/find ou chmod -s /bin/find',
        validateWithEngineFlag: true,
        flagReward: 'FLAG{WINLINX_LINUX_SUID_FIXED_DEFENDER_2026}'
      },
      {
        id: 'task-3-win-icacls-audit',
        title: 'Tarefa 3: Auditar a DACL da pasta do aplicativo no Windows',
        targetOS: 'windows',
        instructions: 'Alterne para o terminal Windows e inspecione as permissões de acesso da pasta "C:\\Program Files\\Custom App" com o comando icacls.',
        objective: 'Descobrir se o grupo Users possui permissão de modificação indevida.',
        hint: 'Execute: icacls "C:\\Program Files\\Custom App"',
        validateWithEngineFlag: true,
        flagReward: 'FLAG{WINLINX_WINDOWS_WEAK_DACL_AUDITED}'
      },
      {
        id: 'task-4-win-icacls-fix',
        title: 'Tarefa 4: Remediar a permissão permissiva no Windows',
        targetOS: 'windows',
        instructions: 'Remova a permissão de modificação do grupo BUILTIN\\Users da pasta Custom App.',
        objective: 'Remover o privilégio excessivo usando o parâmetro /remove no icacls.',
        hint: 'Execute: icacls "C:\\Program Files\\Custom App" /remove "BUILTIN\\Users"',
        validateWithEngineFlag: true,
        flagReward: 'FLAG{WINLINX_WINDOWS_ICACLS_REMEDIATED_2026}'
      }
    ]
  },
  {
    id: 'lab-processes-memory',
    moduleSlug: 'mod-1-arquitetura',
    title: 'Lab 02: Triagem de Processos & Detecção de Malware Oculto',
    difficulty: 'Intermediário',
    category: 'Processos & Memória',
    durationMinutes: 30,
    description: 'Aprenda a inspecionar processos ativos, identificar processos anômalos rodando em segundo plano e correlacionar processos com conexões de rede suspeitas tanto no Linux quanto no Windows.',
    realWorldScenario: 'O sistema de alerta reportou tráfego de saída incomum na rede. Você precisa determinar se existe um processo malicioso ou backdoor ativo em execução.',
    mitreTechniques: [
      { id: 'T1057', name: 'Process Discovery' },
      { id: 'T1036', name: 'Masquerading' },
      { id: 'T1049', name: 'System Network Connections Discovery' }
    ],
    learningGoals: [
      'Utilizar ps aux e ss no Linux para correlacionar PIDs a sockets de rede abertos.',
      'Usar Get-Process e netstat -ano no Windows para identificar processos anômalos.',
      'Identificar técnicas de mascaramento de processos (kworker falso).'
    ],
    tasks: [
      {
        id: 'task-proc-linux-ps',
        title: 'Tarefa 1: Identificar processo anômalo no Linux',
        targetOS: 'linux',
        instructions: 'Liste todos os processos em execução e filtre por processos executando a partir do diretório /tmp.',
        objective: 'Localizar o processo kworker_rev rodando a partir de /tmp/.hidden.',
        hint: 'Execute: ps aux | grep /tmp',
        evidence: [{"label": "PID suspeito", "expected": "1337"}, {"label": "Nome do processo", "expected": "kworker_rev"}],
        validationCommand: 'ps aux | grep /tmp',
        expectedOutputSubstring: 'kworker_rev',
        flagReward: 'FLAG{WINLINX_LINUX_MALICIOUS_PROCESS_SPOTTED}'
      },
      {
        id: 'task-proc-linux-net',
        title: 'Tarefa 2: Verificar conexões de rede associadas ao processo',
        targetOS: 'linux',
        instructions: 'Verifique quais portas e conexões ativas estão associadas ao PID suspeito (1337).',
        objective: 'Usar ss ou netstat para identificar a porta 4444 e IP remoto.',
        hint: 'Execute: ss -tulpn ou netstat -tulpn',
        evidence: [{"label": "Porta TCP em escuta", "expected": "4444"}, {"label": "Processo associado", "expected": "kworker_rev"}],
        alternativeCommands: ['netstat -tulpn'],
        validationCommand: 'ss -tulpn',
        expectedOutputSubstring: 'kworker_rev',
        flagReward: 'FLAG{WINLINX_REVERSE_SHELL_ESTABLISHED_PORT4444}'
      },
      {
        id: 'task-proc-win-ps',
        title: 'Tarefa 3: Investigar conexões ativas no Windows',
        targetOS: 'windows',
        instructions: 'Execute o comando netstat no PowerShell para verificar portas em estado LISTENING e identifique uma porta não padrão.',
        objective: 'Localizar a porta 8089 vinculada ao PID 4992.',
        hint: 'Execute: netstat -ano',
        evidence: [{"label": "Porta TCP em escuta", "expected": "8089"}, {"label": "PID associado", "expected": "4992"}],
        validationCommand: 'netstat -ano',
        expectedOutputSubstring: '8089',
        flagReward: 'FLAG{WINLINX_WINDOWS_SUSPICIOUS_PORT_8089}'
      },
      {
        id: "task-proc-linux-contain",
        title: "Tarefa 4: Conter o tráfego no Linux",
        targetOS: "linux",
        instructions: "Verifique a porta antes da contenção, aplique o bloqueio de entrada e repita a sonda.",
        objective: "A porta 4444/TCP deve ficar filtrada.",
        hint: "Execute ufw deny 4444 e verifique o estado.",
        requires: ["task-proc-linux-ps", "task-proc-linux-net"],
        verify: { kind: 'tcp-filtered', port: 4444 }
      },
      {
        id: "task-proc-win-contain",
        title: "Tarefa 5: Conter o tráfego no Windows",
        targetOS: "windows",
        instructions: "Verifique a porta antes da contenção, aplique o bloqueio e repita a sonda.",
        objective: "A porta 8089/TCP deve ficar filtrada.",
        hint: "Execute netsh advfirewall firewall add rule name=\"Block 8089\" dir=in action=block protocol=TCP localport=8089 e verifique o estado.",
        requires: ["task-proc-win-ps"],
        verify: { kind: 'tcp-filtered', port: 8089 }
      }
    ]
  },
  {
    id: 'lab-persistence-services',
    moduleSlug: 'mod-3-servicos-persistencia',
    title: 'Lab 03: Caça a Persistências em Serviços e Agendadores',
    difficulty: 'Intermediário',
    category: 'Persistência & Serviços',
    durationMinutes: 25,
    description: 'Analise mecanismos de persistência no Linux via Cron e scripts de inicialização, e no Windows via Unquoted Service Paths e Tarefas Agendadas.',
    realWorldScenario: 'Após um ataque simulado de equipe vermelha, seu objetivo é descobrir como os atacantes garantiram a sobrevivência de seus artefatos após o reboot da máquina.',
    mitreTechniques: [
      { id: 'T1053.003', name: 'Scheduled Task/Job: Cron' },
      { id: 'T1574.009', name: 'Hijack Execution Flow: Path Interception by Unquoted Path' }
    ],
    learningGoals: [
      'Inspecionar tabelas de agendamento do cron (/etc/crontab e /etc/cron.*).',
      'Diagnosticar e compreender a vulnerabilidade de Unquoted Service Path no Windows.',
      'Identificar o serviço de alta prioridade configurado para subir com o sistema.'
    ],
    tasks: [
      {
        id: 'task-persist-cron',
        title: 'Tarefa 1: Inspecionar o arquivo de crontab do Linux',
        targetOS: 'linux',
        instructions: 'Exiba o conteúdo do arquivo /etc/crontab e identifique scripts agendados com privilégios de root.',
        objective: 'Identificar a chamada para o script /opt/scripts/backup.sh a cada 10 minutos.',
        hint: 'Execute: cat /etc/crontab',
        evidence: [{"label": "Caminho do script agendado", "expected": "/opt/scripts/backup.sh"}, {"label": "Conta que executa o script", "expected": "root"}],
        validationCommand: 'cat /etc/crontab',
        expectedOutputSubstring: '/opt/scripts/backup.sh',
        flagReward: 'FLAG{WINLINX_LINUX_CRON_PERSISTENCE_AUDITED}'
      },
      {
        id: 'task-persist-win-qc',
        title: 'Tarefa 2: Inspecionar a configuração do serviço Windows',
        targetOS: 'windows',
        instructions: 'Consulte a configuração do serviço WinVulnerableUpdater usando o utilitário sc qc.',
        objective: 'Evidenciar o caminho binário sem aspas "C:\\Program Files\\Custom App\\service.exe".',
        hint: 'Execute: sc qc WinVulnerableUpdater',
        evidence: [{"label": "Nome do serviço", "expected": "WinVulnerableUpdater"}, {"label": "Conta configurada", "expected": "LocalSystem"}],
        alternativeCommands: ['sc.exe qc WinVulnerableUpdater'],
        validationCommand: 'sc qc WinVulnerableUpdater',
        expectedOutputSubstring: 'C:\\Program Files\\Custom App\\service.exe',
        flagReward: 'FLAG{WINLINX_UNQUOTED_PATH_IDENTIFIED}'
      },
      {
        id: "task-persist-win-fix",
        title: "Tarefa 3: Corrigir o caminho do serviço",
        targetOS: "windows",
        instructions: "Proteja o caminho do executável com aspas, preservando o executável configurado. Consulte a configuração e confira se o processo do serviço segue em execução.",
        objective: "O caminho registrado precisa conter o executável original entre aspas.",
        hint: "Execute sc config WinVulnerableUpdater binPath= '\"C:\\Program Files\\Custom App\\service.exe\"' e confira com sc qc e sc query para o mesmo serviço.",
        requires: ["task-persist-win-qc"],
        verify: { kind: 'windows-service-path' }
      }
    ]
  },
  {
    id: 'lab-logs-investigation',
    moduleSlug: 'mod-4-auditoria-logs',
    title: 'Lab 04: Investigação Forense de Logs & Rastreamento de Logins',
    difficulty: 'Avançado',
    category: 'Auditoria & Logs',
    durationMinutes: 35,
    description: 'Investigue tentativas de força bruta e elevação de privilégios consultando auth.log no Linux e os eventos de segurança (Event IDs 4624, 4625 e 4672) no Windows.',
    realWorldScenario: 'A equipe de SOC reportou múltiplos alertas de autenticação suspeita durante a madrugada. Você deve extrair o endereço IP atacante e as contas visadas.',
    mitreTechniques: [
      { id: 'T1110', name: 'Brute Force' },
      { id: 'T1078', name: 'Valid Accounts' }
    ],
    learningGoals: [
      'Filtrar falhas de login no Linux (/var/log/auth.log) identificando IPs externos.',
      'Consultar logs de segurança no Windows (.evtx) interpretando Event IDs do Active Directory e estações.',
      'Identificar a conta comprometida e horários do incidente.'
    ],
    tasks: [
      {
        id: 'task-log-linux-auth',
        title: 'Tarefa 1: Analisar tentativas de força bruta no auth.log',
        targetOS: 'linux',
        instructions: 'Exiba o arquivo /var/log/auth.log e procure por entradas de senhas com falha (Failed password).',
        objective: 'Identificar o IP de ataque 203.0.113.55 tentando autenticar como root e admin.',
        hint: 'Execute: cat /var/log/auth.log | grep "Failed password"',
        evidence: [{"label": "IP de origem", "expected": "203.0.113.55"}, {"label": "Conta da primeira falha", "expected": "admin"}, {"label": "Horário da primeira falha (HH:MM:SS)", "expected": "10:20:44"}],
        alternativeCommands: ['cat /var/log/auth.log | grep "Failed password"'],
        validationCommand: 'cat /var/log/auth.log',
        expectedOutputSubstring: 'Failed password',
        flagReward: 'FLAG{WINLINX_SSH_BRUTE_FORCE_DETECTED_203.0.113.55}'
      },
      {
        id: 'task-log-win-security',
        title: 'Tarefa 2: Analisar eventos no Security.evtx do Windows',
        targetOS: 'windows',
        instructions: 'Consulte os logs de segurança do Windows para identificar falhas de logon (Event 4625) e atribuição de privilégios especiais (Event 4672).',
        objective: 'Identificar as falhas de autenticação vindas de 192.168.1.88.',
        hint: 'Execute: Get-EventLog -LogName Security',
        evidence: [{"label": "IP de origem", "expected": "192.168.1.88"}, {"label": "Conta alvo", "expected": "admin_ti"}, {"label": "ID do evento de falha", "expected": "4625"}, {"label": "Horário da primeira falha (HH:MM:SS)", "expected": "10:22:13"}],
        alternativeCommands: ['Get-EventLog -LogName Security'],
        validationCommand: 'Get-EventLog',
        expectedOutputSubstring: 'Event 4625',
        flagReward: 'FLAG{WINLINX_WINDOWS_SECURITY_LOGS_CORRELATED}'
      }
    ]
  },
  {
    id: 'lab-hardening-audit',
    moduleSlug: 'mod-5-hardening',
    title: 'Lab 05: Hardening de Estação de Trabalho & Baselines CIS',
    difficulty: 'Avançado',
    category: 'Hardening',
    durationMinutes: 30,
    description: 'Execute uma varredura de conformidade, identifique configurações em desacordo com as melhores práticas CIS Benchmarks e valide os privilégios atribuídos aos usuários.',
    realWorldScenario: 'Como parte da preparação para uma auditoria ISO 27001, você deve verificar a postura de segurança e privilégios das contas de usuário locais.',
    mitreTechniques: [
      { id: 'T1087.001', name: 'Account Discovery: Local Account' },
      { id: 'T1069.001', name: 'Permission Groups Discovery: Local Groups' }
    ],
    learningGoals: [
      'Inspecionar permissões especiais do usuário corrente no Windows com whoami /priv.',
      'Verificar regras de sudoers no Linux para detectar comandos com NOPASSWD.',
      'Compreender o impacto de privilégios SeDebugPrivilege e SeImpersonatePrivilege.'
    ],
    tasks: [
      {
        id: 'task-hard-win-whoami',
        title: 'Tarefa 1: Inspecionar privilégios de token no Windows',
        targetOS: 'windows',
        instructions: 'Execute o comando whoami com o parâmetro de privilégios para inspecionar os direitos atribuídos ao token atual.',
        objective: 'Verificar os privilégios habilitados no token.',
        hint: 'Execute: whoami /priv',
        evidence: [{"label": "Privilégio habilitado de travessia de diretório", "expected": "SeChangeNotifyPrivilege"}],
        validationCommand: 'whoami /priv',
        expectedOutputSubstring: 'SeChangeNotifyPrivilege',
        flagReward: 'FLAG{WINLINX_WINDOWS_TOKEN_PRIVILEGES_AUDITED}'
      },
      {
        id: 'task-hard-linux-sudoers',
        title: 'Tarefa 2: Auditar regras de elevação no sudoers do Linux',
        targetOS: 'linux',
        instructions: 'Exiba o conteúdo de /etc/sudoers para descobrir quais comandos o usuário aluno pode executar sem senha (NOPASSWD).',
        objective: 'Identificar a permissão de restart do nginx e apt-get sem senha.',
        hint: 'Execute: cat /etc/sudoers',
        evidence: [{"label": "Conta com regra NOPASSWD", "expected": "aluno"}, {"label": "Executável do gerenciador de pacotes autorizado", "expected": "/usr/bin/apt-get"}],
        validationCommand: 'cat /etc/sudoers',
        expectedOutputSubstring: 'NOPASSWD',
        flagReward: 'FLAG{WINLINX_LINUX_SUDOERS_MISCONFIG_AUDITED}'
      },
      {
        id: "task-hard-linux-policy",
        title: "Tarefa 3: Exigir senha para a regra sudoers",
        targetOS: "linux",
        instructions: "Altere a política simulada da conta aluno e verifique o resultado.",
        objective: "A regra sudoers deve voltar a exigir senha sem remover a lista de comandos autorizados.",
        hint: "No simulador, execute sudo visudo --require-password aluno e confira o arquivo /etc/sudoers.",
        requires: ["task-hard-linux-sudoers"],
        verify: { kind: 'linux-sudo-policy' }
      },
      {
        id: "task-hard-win-ppl",
        title: "Tarefa 4: Configurar a proteção LSA",
        targetOS: "windows",
        instructions: "Configure RunAsPPL no Registro virtual e verifique o valor configurado.",
        objective: "RunAsPPL deve estar configurado como 1 no Registro simulado.",
        hint: "Execute reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\Lsa\" /v RunAsPPL /t REG_DWORD /d 1 /f.",
        requires: ["task-hard-win-whoami"],
        verify: { kind: 'registry-value', key: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Lsa', name: 'RunAsPPL', valueType: 'REG_DWORD', value: 1 }
      }
    ]
  },
  {
    id: 'lab-execucao-kernel-v1',
    revision: 1,
    moduleSlug: 'mod-1-arquitetura',
    title: 'Lab 06: Da execução ao kernel',
    difficulty: 'Iniciante',
    category: 'Processos & Memória',
    durationMinutes: 25,
    description: 'Compare os rastros de leitura de arquivos no Linux e no Windows.',
    realWorldScenario: 'Você recebeu a tarefa de verificar, em dois sistemas, como uma solicitação de leitura chega ao kernel e em que etapa um caminho inexistente interrompe o fluxo.',
    learningGoals: [
      'Identificar em qual processo o comando é executado.',
      'Correlacionar abertura, leitura e código de saída.',
      'Distinguir o retorno da operação de arquivo do resultado final do comando.'
    ],
    mitreTechniques: [],
    tasks: [
      {
        id: 'kernel-linux-read',
        title: 'Linux · Leitura válida',
        targetOS: 'linux',
        instructions: 'Leia o arquivo de aula. No rastro, identifique o programa, o descritor da abertura e o código de saída.',
        objective: 'Preveja o retorno de openat e compare com o retorno de read.',
        hint: 'cat /home/aluno/notas_aula.txt',
        validationCommand: 'cat /home/aluno/notas_aula.txt',
        traceEvidence: { exitCode: 0, operation: 'openat(', returnCode: 3 },
        evidence: [
          { label: 'Programa carregado por execve', expected: 'cat' },
          { label: 'Descritor devolvido por openat', expected: '3' },
          { label: 'Código de saída do comando', expected: '0' }
        ]
      },
      {
        id: 'kernel-linux-missing',
        title: 'Linux · Arquivo inexistente',
        targetOS: 'linux',
        instructions: 'Tente ler o caminho inexistente. Confira a operação e o retorno que interrompem o fluxo antes da leitura.',
        objective: 'Distinga a falha na abertura de uma falha ao carregar o programa.',
        hint: 'cat /home/aluno/arquivo-inexistente.txt',
        validationCommand: 'cat /home/aluno/arquivo-inexistente.txt',
        requires: ['kernel-linux-read'],
        traceEvidence: { exitCode: 1, operation: 'openat(', returnCode: 'ENOENT' },
        evidence: [
          { label: 'Operação de arquivo que falhou', expected: 'openat' },
          { label: 'Retorno da operação', expected: 'ENOENT' },
          { label: 'Código de saída do comando', expected: '1' }
        ]
      },
      {
        id: 'kernel-windows-read',
        title: 'Windows · Leitura válida',
        targetOS: 'windows',
        instructions: 'Leia o arquivo de instruções. Identifique no rastro o processo que hospeda o cmdlet e o resultado da operação de abertura.',
        objective: 'Compare a execução no PowerShell e o handle com o cenário Linux.',
        hint: 'Get-Content C:\\Users\\Aluno\\Desktop\\instrucoes_seguranca.txt',
        validationCommand: 'Get-Content C:\\Users\\Aluno\\Desktop\\instrucoes_seguranca.txt',
        traceEvidence: { exitCode: 0, operation: 'NtOpenFile(', returnCode: 'STATUS_SUCCESS' },
        evidence: [
          { label: 'Processo que hospeda o cmdlet', expected: 'PowerShell' },
          { label: 'Retorno de NtOpenFile', expected: 'STATUS_SUCCESS' },
          { label: 'Código de saída do comando', expected: '0' }
        ]
      },
      {
        id: 'kernel-windows-missing',
        title: 'Windows · Arquivo inexistente',
        targetOS: 'windows',
        instructions: 'Tente ler o caminho inexistente. Identifique o status retornado antes de qualquer leitura.',
        objective: 'Compare o NTSTATUS de arquivo inexistente com ENOENT.',
        hint: 'Get-Content C:\\Users\\Aluno\\Desktop\\arquivo-inexistente.txt',
        validationCommand: 'Get-Content C:\\Users\\Aluno\\Desktop\\arquivo-inexistente.txt',
        requires: ['kernel-windows-read'],
        traceEvidence: { exitCode: 1, operation: 'NtOpenFile(', returnCode: 'STATUS_OBJECT_NAME_NOT_FOUND' },
        evidence: [
          { label: 'Operação de arquivo que falhou', expected: 'NtOpenFile' },
          { label: 'Retorno da operação', expected: 'STATUS_OBJECT_NAME_NOT_FOUND' },
          { label: 'Código de saída do comando', expected: '1' }
        ]
      }
    ]
  },
  {
    id: 'lab-escalonamento-io-v1',
    revision: 1,
    simulation: 'scheduler',
    moduleSlug: 'mod-1-arquitetura',
    title: 'Lab 07: Escalonamento e espera por I/O',
    difficulty: 'Iniciante',
    category: 'Processos & Memória',
    durationMinutes: 25,
    description: 'Observe duas tarefas competindo por uma CPU enquanto uma delas espera por I/O.',
    realWorldScenario: 'Investigue por que uma tarefa interativa demora a voltar à CPU mesmo depois de terminar a operação de I/O.',
    learningGoals: [
      'Distinguir bloqueio por I/O de espera na fila de prontos.',
      'Comparar prioridade e quantum em execuções controladas.',
      'Citar eventos do rastro ao justificar uma diferença de espera.'
    ],
    mitreTechniques: [],
    tasks: [
      {
        id: 'scheduler-read-baseline',
        title: 'Ler o cenário de referência',
        targetOS: 'both',
        instructions: 'Observe todos os ticks da referência. Localize a conclusão do I/O e a próxima execução da tarefa.',
        objective: 'Diferencie o evento de conclusão do I/O do momento em que a tarefa recebe CPU.',
        hint: 'Procure o evento de retorno à fila de prontos e a linha em que a tarefa volta a executar.',
        schedulerEvidence: 'baseline',
        evidence: [
          { label: 'Tick em que o I/O termina', expected: '4' },
          { label: 'Tick em que a tarefa I/O volta a executar', expected: '5' },
          { label: 'Estado da tarefa I/O no tick 4', expected: 'pronto' }
        ]
      },
      {
        id: 'scheduler-compare-policy',
        title: 'Comparar prioridade e quantum',
        targetOS: 'both',
        instructions: 'Conclua os três cenários. Compare o intervalo após o I/O e o tempo da operação entre as políticas.',
        objective: 'Identifique quais tempos dependem da decisão do escalonador.',
        hint: 'Compare as métricas de duração de I/O e espera pronta após o I/O.',
        schedulerEvidence: 'comparison',
        evidence: [
          { label: 'Espera pronta após o I/O com prioridade (ticks)', expected: '0' },
          { label: 'Espera pronta após o I/O com quantum 1 (ticks)', expected: '0' },
          { label: 'Duração da operação de I/O em todos os cenários (ticks)', expected: '3' }
        ]
      }
    ]
  },
  {
    id: 'lab-memoria-virtual-v1',
    revision: 1,
    simulation: 'virtual-memory',
    moduleSlug: 'mod-1-arquitetura',
    title: 'Lab 08: Memória virtual e proteção de páginas',
    difficulty: 'Iniciante',
    category: 'Processos & Memória',
    durationMinutes: 25,
    description: 'Use o mapa de memória para prever o resultado de três acessos e compare suas previsões com o rastro da MMU.',
    realWorldScenario: 'Uma leitura funciona, outra faz o kernel disponibilizar uma página e uma escrita é recusada. Investigue o que diferencia os três casos.',
    learningGoals: [
      'Identificar página e deslocamento em um endereço virtual.',
      'Distinguir presença da página de permissão de acesso.',
      'Explicar quando o kernel pode retomar a instrução.'
    ],
    mitreTechniques: [],
    tasks: [
      {
        id: 'memory-resident',
        title: 'A · Explicar o acesso imediato',
        targetOS: 'both',
        memoryEvidence: 'resident',
        instructions: 'No cenário A, preveja e execute a leitura. Relacione o endereço à página indicada no mapa.',
        objective: 'Explique por que a leitura já pode avançar.',
        hint: 'O mapa mostra se a página está presente. Para dividir endereço e deslocamento, comece pelo limite de 4 KiB.',
        evidence: [
          { label: 'Endereço virtual acessado', expected: '0x1234' },
          { label: 'Número da página virtual', expected: '1' },
          { label: 'A página já estava presente? (sim ou não)', expected: 'sim' }
        ]
      },
      {
        id: 'memory-recovered',
        title: 'B · Explicar a retomada após a falha de página',
        targetOS: 'both',
        memoryEvidence: 'nonresident',
        instructions: 'No cenário B, preveja e execute a leitura. Identifique o estado inicial e a etapa que permite a retomada.',
        objective: 'Diferencie a falta de um quadro inicial de uma operação sem permissão.',
        hint: 'A leitura já é permitida pela entrada. Compare o campo Presente com a ação do kernel no rastro.',
        evidence: [
          { label: 'Endereço virtual acessado', expected: '0x2345' },
          { label: 'A página já estava presente? (sim ou não)', expected: 'não' },
          { label: 'Quadro disponibilizado antes da retomada', expected: '0xC' }
        ]
      },
      {
        id: 'memory-denied',
        title: 'C · Explicar a violação de proteção',
        targetOS: 'both',
        memoryEvidence: 'protected',
        instructions: 'No cenário C, preveja e execute a escrita. Use a presença e a permissão para explicar a negativa.',
        objective: 'Mostre por que disponibilizar um quadro não resolveria o problema.',
        hint: 'Compare a operação solicitada com as letras R e W na entrada da página.',
        evidence: [
          { label: 'Endereço virtual acessado', expected: '0x3456' },
          { label: 'Permissão da página (R ou R/W)', expected: 'R' },
          { label: 'O kernel retomou a escrita? (sim ou não)', expected: 'não' }
        ]
      }
    ]
  },
  {
    id: 'lab-pipe-recursos-v1',
    revision: 1,
    simulation: 'pipe',
    moduleSlug: 'mod-1-arquitetura',
    title: 'Lab 09: Comunicação entre processos e ciclo de vida de recursos',
    difficulty: 'Iniciante',
    category: 'Processos & Memória',
    durationMinutes: 25,
    description: 'Compare como o Linux e o Windows tratam leituras de um pipe vazio, dados pendentes e fim de fluxo.',
    realWorldScenario: 'Um consumidor fica esperando após o produtor fechar sua ponta de escrita. Siga o rastro para descobrir qual processo ainda mantém o canal aberto.',
    learningGoals: [
      'Explicar por que uma leitura pode bloquear com buffer vazio.',
      'Identificar os processos que mantêm referências para o pipe.',
      'Distinguir EOF no Linux da indicação de pipe encerrado no Windows.'
    ],
    mitreTechniques: [],
    tasks: [
      {
        id: 'pipe-block-and-wake',
        title: 'Explicar o bloqueio e a retomada',
        targetOS: 'both',
        pipeEvidenceAt: 2,
        instructions: 'Registre uma previsão e observe as etapas 1 e 2 nos dois sistemas.',
        objective: 'Identifique de qual evento a primeira leitura depende.',
        hint: 'Compare a quantidade de dados no buffer e as referências de escrita. Veja quem envia o primeiro dado.',
        evidence: [
          { label: 'Estado do buffer antes da primeira leitura (vazio ou cheio)', expected: 'vazio' },
          { label: 'Processo que escreve para retomar a leitura', expected: 'Produtor' },
          { label: 'Dado entregue à leitura pendente', expected: 'Alfa' }
        ]
      },
      {
        id: 'pipe-drain',
        title: 'Investigar dados restantes e nova espera',
        targetOS: 'both',
        pipeEvidenceAt: 6,
        instructions: 'Avance até a segunda leitura com o produtor fechado nos dois sistemas.',
        objective: 'Explique por que o consumidor ainda não recebeu fim de fluxo.',
        hint: 'Confira o dado que ainda é lido após fechar o produtor e quais referências de escrita continuam abertas.',
        evidence: [
          { label: 'Dado lido depois de fechar a escrita do produtor', expected: 'Beta' },
          { label: 'Processo que ainda possui uma referência de escrita', expected: 'Auxiliar' }
        ]
      },
      {
        id: 'pipe-eof',
        title: 'Confirmar fim de fluxo nos dois sistemas',
        targetOS: 'both',
        pipeEvidenceAt: 7,
        instructions: 'Escolha a referência que resta e feche-a em cada sistema. Compare os resultados.',
        objective: 'Confirme a transição de bloqueio para fim de fluxo no rastro.',
        hint: 'O EOF depende de todas as referências de escrita serem fechadas e do buffer já estar vazio.',
        evidence: [
          { label: 'Número de bytes retornado na leitura Linux', expected: '0' },
          { label: 'Erro informado por ReadFile no Windows', expected: 'ERROR_BROKEN_PIPE' }
        ]
      }
    ]
  },
  {
    id: 'lab-concorrencia-v1',
    revision: 1,
    simulation: 'concurrency',
    moduleSlug: 'mod-1-arquitetura',
    title: 'Lab 10: Concorrência e sincronização',
    difficulty: 'Intermediário',
    category: 'Processos & Memória',
    durationMinutes: 25,
    description: 'Controle a ordem de duas tarefas que incrementam um contador compartilhado.',
    realWorldScenario: 'Um contador registra menos operações do que o esperado. Reproduza uma atualização perdida e teste uma correção por exclusão mútua.',
    learningGoals: [
      'Separar leitura, incremento local e gravação.',
      'Localizar uma atualização perdida no rastro.',
      'Explicar o efeito da espera por um mutex no resultado.'
    ],
    mitreTechniques: [],
    tasks: [
      {
        id: 'concurrency-lost-update',
        title: 'Reproduzir uma atualização perdida',
        targetOS: 'both',
        concurrencyEvidence: 'unlocked',
        instructions: 'Sem proteção, controle a ordem das operações até concluir as duas tarefas com um único incremento no contador.',
        objective: 'Observe o valor que cada tarefa lê e qual delas grava por último.',
        hint: 'Faça as duas tarefas lerem antes da primeira gravação. Depois avance ambas até terminar.'
      },
      {
        id: 'concurrency-mutex',
        title: 'Preservar os dois incrementos com mutex',
        targetOS: 'both',
        concurrencyEvidence: 'locked',
        instructions: 'Com mutex, tente avançar a segunda tarefa enquanto a primeira ainda está na seção crítica. Depois, conclua as duas.',
        objective: 'Mostre no rastro quem aguardou o mutex e confirme o valor final.',
        hint: 'Depois que uma tarefa lê, tente avançar a outra. Conclua a que tem o mutex para liberar a entrada.'
      }
    ]
  }
];
