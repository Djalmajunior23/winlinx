import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const profile = await mkdtemp(join(tmpdir(), 'winlinx-test-'));
const origin = 'http://127.0.0.1:4174';
const server = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4174', '--strictPort'
], { stdio: 'inherit' });
const browser = spawn(process.env.WINLINX_CHROME || 'google-chrome', [
  '--headless', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
  '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'
], { stdio: ['ignore', 'ignore', 'pipe'] });
let startupLog = '';
browser.stderr.on('data', chunk => { startupLog = (startupLog + chunk.toString()).slice(-1000); });
let socket;
let launchError;
browser.on('error', error => { launchError = error; });

async function waitFor(check, label, limit = 80) {
  for (let attempt = 0; attempt < limit; attempt++) {
    if (launchError) throw launchError;
    const result = await check();
    if (result) return result;
    await delay(125);
  }
  throw new Error(`Tempo esgotado: ${label}`);
}

try {
  const debugPort = await waitFor(async () => {
    const info = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
    return info.split('\n')[0];
  }, 'porta do Chromium', 240);
  await waitFor(async () => (await fetch(origin).catch(() => null))?.ok, 'servidor Vite');

  const pages = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
  socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, {once: true});
    socket.addEventListener('error', reject, {once: true});
  });

  let sequence = 0;
  const pending = new Map();
  const errors = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    pending.get(message.id)?.(message);
  };

  async function send(method, params = {}) {
    const id = ++sequence;
    const reply = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Sem resposta do Chromium para ${method}`));
      }, 5000);
      pending.set(id, message => { clearTimeout(timeout); resolve(message); });
      socket.send(JSON.stringify({id, method, params}));
    });
    pending.delete(id);
    assert.equal(reply.error, undefined);
    return reply.result;
  }

  async function evaluate(expression) {
    const reply = await send('Runtime.evaluate', {expression, returnByValue: true});
    if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.exception?.description ?? expression);
    return reply.result.value;
  }

  const text = phrase => waitFor(
    () => evaluate(`document.body.innerText.includes(${JSON.stringify(phrase)})`), phrase
  );

  async function click(label, parent) {
    const query = `[...document.querySelectorAll('button')].find(b =>
      b.innerText.trim().startsWith(${JSON.stringify(label)}) &&
      (!${JSON.stringify(parent ?? '')} || b.closest('div.rounded-lg')?.innerText.includes(${JSON.stringify(parent ?? '')})))`;
    await waitFor(() => evaluate(`Boolean(${query})`), label);
    await evaluate(`(${query}).click()`);
  }

  async function fill(selector, value) {
    const query = `document.querySelector(${JSON.stringify(selector)})`;
    await waitFor(() => evaluate(`Boolean(${query})`), selector);
    await evaluate(`(() => {
      const field = ${query};
      field.focus();
      field.select();
    })()`);
    await send('Input.insertText', {text: value});
  }

  async function terminal(command, os = 'Linux') {
    await fill(`[aria-label="Comando ${os}"]`, command);
    await send('Input.dispatchKeyEvent', {type: 'keyDown', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13});
  }

  async function submit(index, values) {
    for (let position = 0; position < values.length; position++) {
      await fill(`form[data-evidence-test="${index}"] input[name="${position}"]`, values[position]);
    }
    await evaluate(`document.querySelector('form[data-evidence-test="${index}"]').requestSubmit()`);
  }

  async function tagForms() {
    await evaluate(`document.querySelectorAll('form').forEach((form, index) => form.dataset.evidenceTest = index)`);
  }

  async function reload() {
    await evaluate('window.winlinxPreviousDocument = true');
    await send('Page.reload');
    await waitFor(async () => {
      try {
        return await evaluate('!window.winlinxPreviousDocument && document.readyState === "complete"');
      } catch {
        return false;
      }
    }, 'nova página após recarregar');
  }

  await send('Browser.setDownloadBehavior', {behavior: 'allow', downloadPath: join(profile, 'downloads')});
  await send('Runtime.enable');
  await send('Page.navigate', {url: origin});
  await click('Labs');
  await click('Lab 02');
  await text('Tentativa atual: 0/5');
  await tagForms();
  await submit(0, ['1337', 'kworker_rev']);
  await text('Consulte a fonte de evidência');
  await terminal('ps aux | grep /tmp');
  await text('Fonte de evidência consultada');
  await submit(0, ['9999', 'kworker_rev']);
  await text('Revise a evidência para: PID suspeito');
  await submit(0, ['1337', 'kworker_rev']);
  await text('Tentativa atual: 1/5');

  await terminal('ss -tulpn');
  await tagForms();
  await submit(0, ['4444', 'kworker_rev']);
  await text('Tentativa atual: 2/5');
  await click('Verificar estado do alvo', 'Tarefa 4');
  await text('4444/TCP aberta');
  await terminal('ufw deny 4445');
  await click('Verificar estado do alvo', 'Tarefa 4');
  await text('4444/TCP aberta');
  await terminal('ufw deny 4444');
  await click('Verificar estado do alvo', 'Tarefa 4');
  await text('Tentativa atual: 3/5');

  await click('Windows Host (PowerShell)');
  await terminal('netstat -ano', 'Windows');
  await tagForms();
  await submit(0, ['8089', '4992']);
  await text('Tentativa atual: 4/5');
  await click('Verificar estado do alvo', 'Tarefa 5');
  await text('8089/TCP aberta');
  await click('Firewall da sessão');
  await click('Windows (WFP / netsh)');
  await click('Testar Porta');
  await text('8089/TCP · Aberta');
  await click('Bloquear entrada TCP no simulador');
  await click('Testar Porta');
  await text('8089/TCP · Filtrada');
  await click('Labs');
  await click('Verificar estado do alvo', 'Tarefa 5');
  await text('Tentativa atual: 5/5');
  await text('Dossiê guardado no histórico deste navegador.');

  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.attemptExport = blob.text().then(JSON.parse);
      return create(blob);
    };
  })()`);
  await click('Exportar evidências da tentativa');
  await waitFor(() => evaluate('Boolean(window.attemptExport)'), 'exportação da tentativa');
  const exported = (await send('Runtime.evaluate', {expression: 'window.attemptExport', awaitPromise: true, returnByValue: true})).result.value;
  assert.equal(exported.labId, 'lab-processes-memory');
  assert.equal(exported.completedTasks.length, 5);
  assert.ok(exported.logs.some(log => log.details.includes('4444/TCP aberta')));
  assert.ok(exported.logs.some(log => log.details.includes('4444/TCP filtrada')));
  assert.ok(exported.logs.every(log => log.attemptId === exported.attemptId));
  await reload();
  await text('Tentativa atual: 5/5');
  await terminal('ufw status');
  await text('4444/tcp                     DENY');
  await click('Logs forenses');
  await click('Linux Auditd / Auth');
  await text('4444/TCP filtrada');
  await click('Labs');
  await text('Tentativa atual: 5/5');

  await click('Lab 03');
  await text('Tentativa atual: 0/3');
  await terminal('ufw status');
  assert.equal(await evaluate(`document.body.innerText.includes('4444/tcp                     DENY')`), false);
  await click('Lab 02');
  await text('Tentativa atual: 5/5');
  await click('Reiniciar máquinas');
  await text('Histórico: 5/5 · Tentativa atual: 0/5');
  await reload();
  await text('Histórico: 5/5 · Tentativa atual: 0/5');
  await terminal('echo registro-nova-tentativa');
  await click('Logs forenses');
  await click('Linux Auditd / Auth');
  await text('registro-nova-tentativa');
  await click('Limpar tentativa atual');
  await text('Nenhuma evidência corresponde aos filtros.');
  await evaluate(`(() => {
    const scope = [...document.querySelectorAll('select')].find(element => element.querySelector('option[value="generated"]'));
    scope.value = 'generated';
    scope.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await text('4444/TCP filtrada');
  assert.equal(await evaluate(`document.body.innerText.includes('registro-nova-tentativa')`), false);
  await click('Labs');
  await click('Abrir histórico de tentativas');
  await text('Histórico de tentativas concluídas');
  await text('Exportar dossiê arquivado');
  await fill('input[type="search"]', 'nao-existe-winlinx');
  await text('Nenhuma tentativa encontrada.');
  await evaluate(`(() => {
    const input = document.querySelector('input[type=search]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'Triagem');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await waitFor(() => evaluate(`document.querySelector('input[type=search]').closest('section').innerText.includes('Lab 02: Triagem')`), 'dossiê do Lab 02 no histórico filtrado');
  await click('Exportar dossiê arquivado');

  await click('Lab 03');
  await terminal('cat /etc/crontab');
  await tagForms();
  await submit(0, ['/opt/scripts/backup.sh', 'root']);
  await text('Tentativa atual: 1/3');
  await click('Windows Host (PowerShell)');
  await terminal('sc qc servico-inexistente', 'Windows');
  await text('Serviço não encontrado');
  await terminal('sc qc WinVulnerableUpdater', 'Windows');
  await tagForms();
  await submit(0, ['WinVulnerableUpdater', 'LocalSystem']);
  await text('Tentativa atual: 2/3');
  await click('Verificar estado do alvo');
  await text('Confira as aspas');
  await terminal(`sc config WinVulnerableUpdater binPath= '"C:\\Program Files\\Custom App\\service.exe"'`, 'Windows');
  await click('Verificar estado do alvo');
  await text('Tentativa atual: 3/3');

  await click('Lab 04');
  await terminal('cat /var/log/auth.log');
  await tagForms();
  await submit(0, ['203.0.113.55', 'root', '10:20:44']);
  await text('Revise a evidência');
  await submit(0, ['203.0.113.55', 'admin', '10:20:44']);
  await text('Tentativa atual: 1/2');
  await click('Windows Host (PowerShell)');
  await terminal('Get-EventLog -LogName Security', 'Windows');
  await tagForms();
  await submit(0, ['192.168.1.88', 'admin_ti', '4625', '10:22:13']);
  await text('Tentativa atual: 2/2');

  await click('Lab 05');
  await terminal('whoami /priv', 'Windows');
  await tagForms();
  await submit(0, ['SeChangeNotifyPrivilege']);
  await click('Linux Host (Bash)');
  await terminal('cat /etc/sudoers');
  await tagForms();
  await submit(0, ['aluno', '/usr/bin/apt-get']);
  await text('Tentativa atual: 2/4');
  await click('Verificar estado do alvo', 'Tarefa 3');
  await text('ainda não exige senha');
  await terminal('sudo visudo --require-password aluno');
  await click('Verificar estado do alvo', 'Tarefa 3');
  await text('Tentativa atual: 3/4');
  await click('Windows Host (PowerShell)');
  await terminal('reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Lsa" /v RunAsPPL /t REG_DWORD /d 1 /f', 'Windows');
  await click('Verificar estado do alvo', 'Tarefa 4');
  await text('Tentativa atual: 4/4');

  await click('Dashboard de Módulos');
  await click('Lab Builder (CTF)');
  await waitFor(() => evaluate(`[...document.querySelectorAll('select')].some(select => select.querySelector('option[value="tcp-filtered"]'))`), 'critério no construtor');
  await evaluate(`(() => {
    const select = [...document.querySelectorAll('select')].find(element => element.querySelector('option[value="tcp-filtered"]'));
    select.value = 'tcp-filtered';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await click('Compilar e Exportar Pacote de Laboratório');
  const generated = await evaluate('JSON.parse(document.querySelector("#lab-package").value)');
  assert.deepEqual(generated.lab.tasks[0].verify, { kind: 'tcp-filtered', port: 4444 });
  const registryKey = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Lsa';
  const packageData = {
    version: 1,
    lab: { title: 'Cenário importado', description: 'Validação no navegador', difficulty: 'Iniciante', tasks: [
      {title: 'Consultar identidade', targetOS: 'linux', validationCommand: 'whoami'},
      {title: 'Consultar diretório', targetOS: 'linux', validationCommand: 'pwd'},
      {title: 'Filtrar porta escolhida', targetOS: 'linux', verify: { kind: 'tcp-filtered', port: 9443 }},
      {title: 'Confirmar configuração Windows', targetOS: 'windows',
        verify: { kind: 'registry-value', key: registryKey, name: 'RunAsPPL', valueType: 'REG_DWORD', value: 1 }}
    ] }
  };
  await fill('#lab-package', '{');
  await click('Importar e abrir prévia');
  await text('JSON inválido.');
  await fill('#lab-package', JSON.stringify(packageData));
  await click('Importar para editar');
  await text('Editar tarefas importadas');
  await fill('#builder-task-1', JSON.stringify({id: 'tarefa-2', title: 'Consultar diretório revisado', targetOS: 'linux',
    validationCommand: 'pwd', requires: ['tarefa-1']}));
  await click('Subir tarefa 2');
  await click('Exportar revisão');
  await text('pré-requisitos da tarefa 1');
  await click('Descer tarefa 1');
  await click('Exportar revisão');
  const revision = await evaluate('JSON.parse(document.querySelector("#lab-package").value)');
  assert.equal(revision.lab.tasks[1].title, 'Consultar diretório revisado');
  await click('Testar revisão');
  await text('Cenário importado');
  await terminal('pwd');
  await text('Conclua as tarefas anteriores');
  await terminal('whoami');
  await terminal('pwd');
  await text('Tentativa atual: 2/4');
  await click('Verificar estado do alvo', 'Filtrar porta escolhida');
  await text('9443/TCP fechada');
  await terminal('ufw deny 9443');
  await click('Verificar estado do alvo', 'Filtrar porta escolhida');
  await text('Tentativa atual: 3/4');
  await click('Verificar estado do alvo', 'Confirmar configuração Windows');
  await text('ainda difere do objetivo');
  await click('Windows Host (PowerShell)');
  await terminal(`reg add "${registryKey}" /v RunAsPPL /t REG_DWORD /d 1 /f`, 'Windows');
  await click('Verificar estado do alvo', 'Confirmar configuração Windows');
  await text('Tentativa atual: 4/4');
  await text('Dossiê guardado no histórico deste navegador.');
  await reload();
  await text('Cenário importado');
  await text('Tentativa atual: 4/4');

  await evaluate(`(() => {
    const store = Storage.prototype.setItem;
    window.restoreWinlinxStorage = () => { Storage.prototype.setItem = store; };
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('winlinx_lab_workspace_v2:lab:')) throw new DOMException('Teste', 'QuotaExceededError');
      return store.call(this, key, value);
    };
  })()`);
  await terminal('echo registro-salvo-apos-repetir');
  await text('Não foi possível salvar a tentativa nesta aba');
  await evaluate('window.restoreWinlinxStorage()');
  await click('Tentar salvar novamente');
  await waitFor(() => evaluate(`!document.body.innerText.includes('Não foi possível salvar a tentativa nesta aba')`), 'salvamento repetido');

  await evaluate(`sessionStorage.setItem('winlinx_lab_workspace_v2:lab:lab-permissions-dacl', '{inválido')`);
  await reload();
  await text('Parte dos dados salvos estava indisponível');
  await text('Cenário importado');
  await text('Tentativa atual: 4/4');
  await click('Logs forenses');
  await click('Linux Auditd / Auth');
  await text('registro-salvo-apos-repetir');
  await evaluate('sessionStorage.clear()');
  await reload();
  await click('Labs');
  await click('Abrir histórico de tentativas');
  await waitFor(() => evaluate(`document.querySelector('input[type=search]').closest('section').innerText.includes('Cenário importado')`), 'dossiê importado no histórico após recarga');
  await click('Exportar dossiê arquivado');
  await click('Dashboard de Módulos');
  await click('Lab Builder (CTF)');
  const blueprint = {
    version: 1,
    lab: { title: 'Laboratório versionado', description: 'Controle de revisão', difficulty: 'Iniciante',
      tasks: [{id: 'tarefa', title: 'Executar comando esperado', targetOS: 'linux', validationCommand: 'pwd'}] }
  };
  await fill('#lab-package', JSON.stringify(blueprint));
  await click('Importar para editar');
  await click('Salvar rascunho local');
  await text('Rascunho salvo na biblioteca local.');
  await reload();
  await click('Dashboard de Módulos');
  await click('Lab Builder (CTF)');
  await click('Reabrir rascunho');
  await text('Editar tarefas importadas');
  await click('Publicar revisão local');
  await text('Versão 1 publicada no catálogo local.');
  await click('Executar versão 1');
  await text('Laboratório versionado · versão 1');
  await terminal('echo tentativa-iniciada-na-v1');

  await click('Dashboard de Módulos');
  await click('Lab Builder (CTF)');
  await fill('#builder-task-0', JSON.stringify({ ...blueprint.lab.tasks[0], validationCommand: 'whoami' }));
  await click('Publicar revisão local');
  await text('Versão 2 publicada no catálogo local.');
  await click('Executar versão 1');
  await text('Laboratório versionado · versão 1');
  await terminal('whoami');
  await text('Tentativa atual: 0/1');
  await terminal('pwd');
  await text('Tentativa atual: 1/1');
  await text('Dossiê guardado no histórico deste navegador.');
  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.libraryExport = blob.text().then(JSON.parse);
      return create(blob);
    };
  })()`);
  await click('Exportar evidências da tentativa');
  const libraryReport = (await send('Runtime.evaluate', {
    expression: 'window.libraryExport', awaitPromise: true, returnByValue: true
  })).result.value;
  assert.equal(libraryReport.publication.version, 1);
  assert.ok(libraryReport.logs.some(log => log.commandLine?.includes('tentativa-iniciada-na-v1')));

  await click('Dashboard de Módulos');
  await click('Lab Builder (CTF)');
  await click('Executar versão 2');
  await text('Laboratório versionado · versão 2');
  await text('Tentativa atual: 0/1');
  await terminal('pwd');
  await text('Tentativa atual: 0/1');
  await terminal('whoami');
  await text('Tentativa atual: 1/1');
  await click('Lab 06');
  await text('Da execução ao kernel · revisão 1');
  await terminal('cat /home/aluno/notas_aula.txt');
  await text('Rastros de execução desta tentativa');
  await tagForms();
  await submit(0, ['cat', '9', '0']);
  await text('Revise a evidência para: Descritor');
  await submit(0, ['cat', '3', '0']);
  await text('Tentativa atual: 1/4');
  await terminal('cat /home/aluno/arquivo-inexistente.txt');
  await tagForms();
  await submit(0, ['openat', 'ENOENT', '1']);
  await text('Tentativa atual: 2/4');

  await reload();
  await text('Tentativa atual: 2/4');
  await text('linux · cat /home/aluno/arquivo-inexistente.txt · saída 1');
  await click('Windows Host (PowerShell)');
  await terminal('Get-Content C:\\Users\\Aluno\\Desktop\\instrucoes_seguranca.txt', 'Windows');
  await tagForms();
  await submit(0, ['PowerShell', 'STATUS_SUCCESS', '0']);
  await text('Tentativa atual: 3/4');
  await terminal('Get-Content C:\\Users\\Aluno\\Desktop\\arquivo-inexistente.txt', 'Windows');
  await tagForms();
  await submit(0, ['NtOpenFile', 'STATUS_OBJECT_NAME_NOT_FOUND', '1']);
  await text('Tentativa atual: 4/4');

  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.kernelExport = blob.text().then(JSON.parse);
      return create(blob);
    };
  })()`);
  await click('Exportar evidências da tentativa');
  const kernelReport = (await send('Runtime.evaluate', {
    expression: 'window.kernelExport', awaitPromise: true, returnByValue: true
  })).result.value;
  assert.equal(kernelReport.labRevision, 1);
  assert.equal(kernelReport.completedTasks.length, 4);
  assert.equal(kernelReport.logs.filter(log => log.executionTrace?.length).length, 4);
  await click('Reiniciar máquinas');
  await text('Histórico: 4/4 · Tentativa atual: 0/4');
  assert.equal(await evaluate(`document.body.innerText.includes('linux · cat /home/aluno/arquivo-inexistente.txt · saída 1')`), false);
  await click('Lab 07');
  await text('Escalonamento e espera por I/O · revisão 1');
  await tagForms();
  await submit(0, ['4', '5', 'pronto']);
  await text('Conclua os cenários da linha do tempo');
  await click('Avançar um tick');
  await text('1 de 10 ticks observados');
  await reload();
  await text('1 de 10 ticks observados');
  await click('Concluir cenário');
  await text('10 de 10 ticks observados');
  await tagForms();
  await submit(0, ['4', '4', 'pronto']);
  await text('Revise a evidência');
  await submit(0, ['4', '5', 'pronto']);
  await text('Tentativa atual: 1/2');
  for (const scenario of ['priority', 'quantum']) {
    await evaluate(`(() => {
      const select = [...document.querySelectorAll('select')].find(field => field.querySelector('option[value="priority"]'));
      select.value = ${JSON.stringify(scenario)};
      select.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await text('0 de 10 ticks observados');
    await click('Concluir cenário');
    await text('10 de 10 ticks observados');
  }
  await tagForms();
  await submit(0, ['0', '0', '3']);
  await text('Tentativa atual: 2/2');
  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.schedulerExport = blob.text().then(JSON.parse);
      return create(blob);
    };
  })()`);
  await click('Exportar evidências da tentativa');
  const schedulerReport = (await send('Runtime.evaluate', {
    expression: 'window.schedulerExport', awaitPromise: true, returnByValue: true
  })).result.value;
  assert.equal(schedulerReport.labRevision, 1);
  assert.equal(schedulerReport.scheduling.baseline.metrics.postIOWait, 1);
  assert.equal(schedulerReport.scheduling.priority.metrics.postIOWait, 0);
  assert.equal(schedulerReport.scheduling.quantum.metrics.ioDuration, 3);
  await click('Reiniciar máquinas');
  await text('Tentativa atual: 0/2');
  await text('0 de 10 ticks observados');
  await click('Lab 08');
  await text('Memória virtual e proteção de páginas · revisão 1');
  await tagForms();
  await submit(0, ['0x1234', '1', 'sim']);
  await text('Registre uma previsão e execute o acesso correspondente');
  const chooseMemoryOption = async (option) => {
    await waitFor(() => evaluate(`[...document.querySelectorAll('select')].some(field => [...field.options].some(item => item.value === ${JSON.stringify(option)}))`), option);
    await evaluate(`(() => {
      const field = [...document.querySelectorAll('select')].find(select => [...select.options].some(item => item.value === ${JSON.stringify(option)}));
      field.value = ${JSON.stringify(option)};
      field.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
  };
  await chooseMemoryOption('immediate');
  await click('Executar acesso');
  await text('Resultado: Acesso imediato');
  await tagForms();
  await submit(0, ['0x1234', '2', 'sim']);
  await text('Revise a evidência');
  await submit(0, ['0x1234', '1', 'sim']);
  await text('Tentativa atual: 1/3');

  await chooseMemoryOption('nonresident');
  await chooseMemoryOption('immediate');
  await click('Executar acesso');
  await text('Resultado: Falha de página recuperável');
  await reload();
  await chooseMemoryOption('nonresident');
  await text('Resultado: Falha de página recuperável');
  await tagForms();
  await submit(0, ['0x2345', 'não', '0xC']);
  await text('Tentativa atual: 2/3');

  await chooseMemoryOption('protected');
  await chooseMemoryOption('denied');
  await click('Executar acesso');
  await text('Resultado: Violação de proteção');
  await tagForms();
  await submit(0, ['0x3456', 'R', 'não']);
  await text('Tentativa atual: 3/3');
  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.memoryExport = blob.text().then(JSON.parse);
      return create(blob);
    };
  })()`);
  await click('Exportar evidências da tentativa');
  const memoryReport = (await send('Runtime.evaluate', {
    expression: 'window.memoryExport', awaitPromise: true, returnByValue: true
  })).result.value;
  assert.equal(memoryReport.labRevision, 1);
  assert.equal(memoryReport.memory.nonresident.prediction, 'immediate');
  assert.equal(memoryReport.memory.nonresident.outcome, 'recovered');
  assert.equal(memoryReport.memory.protected.physicalAddress, null);
  await click('Reiniciar máquinas');
  await text('Tentativa atual: 0/3');
  assert.equal(await evaluate(`document.body.innerText.includes('Previsão registrada')`), false);
  await click('Lab 09');
  await text('Comunicação entre processos e ciclo de vida de recursos · revisão 1');
  await tagForms();
  await submit(0, ['vazio', 'Produtor', 'Alfa']);
  await text('Avance nos dois sistemas');
  const choosePipeOption = async (option) => {
    await waitFor(() => evaluate(`[...document.querySelectorAll('select')].some(field => [...field.options].some(item => item.value === ${JSON.stringify(option)}))`), option);
    await evaluate(`(() => {
      const field = [...document.querySelectorAll('select')].find(select => [...select.options].some(item => item.value === ${JSON.stringify(option)}));
      field.value = ${JSON.stringify(option)};
      field.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
  };
  await choosePipeOption('blocked');
  await click('Ler pipe vazio');
  await text('bloqueia: buffer vazio');
  await reload();
  await text('Previsão registrada: Leitura bloqueada');
  for (const action of ['Escrever Alfa', 'Escrever Beta', 'Fechar escrita do produtor', 'Ler dados restantes', 'Ler novamente']) {
    await click(action);
  }
  await click('Fechar referência do Produtor');
  await text('A escrita do produtor já está fechada.');
  await click('Fechar referência do Auxiliar');
  await text('0 bytes (EOF)');

  await choosePipeOption('windows');
  await choosePipeOption('blocked');
  for (const action of ['Ler pipe vazio', 'Escrever Alfa', 'Escrever Beta', 'Fechar escrita do produtor', 'Ler dados restantes', 'Ler novamente']) {
    await click(action);
  }
  await click('Fechar referência do Auxiliar');
  await text('ERROR_BROKEN_PIPE');
  await tagForms();
  await submit(0, ['vazio', 'Produtor', 'Alfa']);
  await text('Tentativa atual: 1/3');
  await tagForms();
  await submit(0, ['Beta', 'Produtor']);
  await text('Revise a evidência');
  await submit(0, ['Beta', 'Auxiliar']);
  await text('Tentativa atual: 2/3');
  await tagForms();
  await submit(0, ['0', 'ERROR_BROKEN_PIPE']);
  await text('Tentativa atual: 3/3');
  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.pipeExport = blob.text().then(JSON.parse);
      return create(blob);
    };
  })()`);
  await click('Exportar evidências da tentativa');
  const pipeReport = (await send('Runtime.evaluate', {
    expression: 'window.pipeExport', awaitPromise: true, returnByValue: true
  })).result.value;
  assert.equal(pipeReport.labRevision, 1);
  assert.equal(pipeReport.pipe.linux.prediction, 'blocked');
  assert.deepEqual(pipeReport.pipe.windows.timeline[5].writers, ['Auxiliar']);
  assert.equal(pipeReport.pipe.windows.timeline[5].pending, true);
  assert.equal(pipeReport.pipe.windows.timeline[6].pending, false);
  await click('Reiniciar máquinas');
  await text('Tentativa atual: 0/3');
  assert.equal(await evaluate(`document.body.innerText.includes('Previsão registrada:')`), false);
  await waitFor(() => evaluate(`(() => {
    const saved = JSON.parse(sessionStorage.getItem('winlinx_lab_workspace_v2:lab:lab-pipe-recursos-v1'));
    return saved?.session.id !== ${JSON.stringify(pipeReport.attemptId)} && saved?.session.completed.length === 0;
  })()`), 'gravação do reset antes de corromper o índice');
  await evaluate(`sessionStorage.setItem('winlinx_lab_workspace_v2', '{')`);
  await reload();
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
  const mobileLabs = 'button[aria-label="Labs"]';
  await waitFor(() => evaluate(`Boolean(document.querySelector('${mobileLabs}'))`), 'navegação de laboratórios em viewport móvel');
  await evaluate(`document.querySelector('${mobileLabs}').focus()`);
  await send('Input.dispatchKeyEvent', {type: 'keyDown', code: 'Space', key: ' ', windowsVirtualKeyCode: 32});
  await send('Input.dispatchKeyEvent', {type: 'keyUp', code: 'Space', key: ' ', windowsVirtualKeyCode: 32});
  await text('Parte dos dados salvos estava indisponível');
  assert.ok(await evaluate(`document.querySelector('${mobileLabs}').getAttribute('aria-current') === 'page'`));
  await click('Laboratório versionado · v1');
  await text('Laboratório versionado · versão 1');
  await text('Tentativa atual: 1/1');

  await click('Lab 10');
  await text('Concorrência e sincronização · revisão 1');
  const start = await evaluate(`Number(document.body.innerText.match(/Contador inicial: (\\d+)/)[1])`);
  for (const actor of ['A', 'B', 'A', 'A', 'B', 'B']) await click('Avançar tarefa ' + actor);
  await tagForms();
  await submit(0, [String(start + 2), 'B']);
  await text('Revise a evidência');
  await submit(0, [String(start + 1), 'B']);
  await text('Tentativa atual: 1/2');
  await evaluate(`(() => {
    const select = [...document.querySelectorAll('select')].find(field => field.querySelector('option[value="locked"]'));
    select.value = 'locked';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  for (const actor of ['A', 'B', 'A', 'A', 'B', 'B', 'B']) await click('Avançar tarefa ' + actor);
  await text('Aguarda o mutex com a tarefa A.');
  await tagForms();
  await submit(0, [String(start + 2), 'B']);
  await text('Tentativa atual: 2/2');
  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.concurrencyExport = blob.text().then(JSON.parse);
      return create(blob);
    };
    [...document.querySelectorAll('button')].find(button => button.innerText.includes('Exportar evidências da tentativa')).focus();
  })()`);
  await send('Input.dispatchKeyEvent', {type: 'keyDown', code: 'Space', key: ' ', windowsVirtualKeyCode: 32});
  await send('Input.dispatchKeyEvent', {type: 'keyUp', code: 'Space', key: ' ', windowsVirtualKeyCode: 32});
  assert.ok(await evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'));
  const concurrencyReport = (await send('Runtime.evaluate', {
    expression: 'window.concurrencyExport', awaitPromise: true, returnByValue: true
  })).result.value;
  assert.equal(concurrencyReport.concurrency.unlocked.counter, start + 1);
  assert.equal(concurrencyReport.concurrency.locked.counter, start + 2);
  await click('Lab 08');
  await click('Executar desafio variável');
  await text('Registrar resposta do desafio');
  const response = await evaluate(`(() => {
    const panel = [...document.querySelectorAll('section')].find(section => section.querySelector('h3')?.textContent === 'Desafio da tentativa');
    panel.querySelector('form').id = 'challenge-form';
    const trace = panel.querySelector('ol').innerText;
    return [trace.split('deslocamento ')[1].split('.')[0], trace.split('endereço físico ')[1].split('.')[0]];
  })()`);
  await fill('#challenge-form input[name="0"]', 'incorreto');
  await fill('#challenge-form input[name="1"]', response[1]);
  await click('Registrar resposta do desafio');
  await text('Confira no rastro');
  await fill('#challenge-form input[name="0"]', response[0]);
  await click('Registrar resposta do desafio');
  await text('Desafio concluído nesta tentativa.');
  await reload();
  await text('Desafio concluído nesta tentativa.');
  await evaluate(`(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = blob => {
      window.challengeExport = blob.text().then(JSON.parse);
      return create(blob);
    };
  })()`);
  await click('Exportar evidências da tentativa');
  const challengeReport = (await send('Runtime.evaluate', {
    expression: 'window.challengeExport', awaitPromise: true, returnByValue: true
  })).result.value;
  assert.equal(challengeReport.challenge.kind, 'virtual-memory');
  assert.equal(challengeReport.challenge.completed, true);
  assert.deepEqual(challengeReport.challenge.answers, response);
  assert.deepEqual(errors, []);
  console.log('Fluxos de laboratórios, biblioteca, escalonamento, memória e IPC verificados.');
} catch (error) {
  if (process.env.GITHUB_ACTIONS === 'true') {
    const details = error.message.includes('porta do Chromium') ? `${error.message} · ${startupLog}` : error.message;
    const message = String(details).replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
    console.log(`::error title=Teste Chromium::${message}`);
  }
  throw error;
} finally {
  socket?.close();
  browser.kill();
  server.kill();
  if (browser.pid && browser.exitCode === null && browser.signalCode === null) {
    await Promise.race([new Promise(resolve => browser.once('exit', resolve)), delay(2000)]);
  }
  await rm(profile, {recursive: true, force: true, maxRetries: 5});
}
