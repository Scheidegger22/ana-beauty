// ANA Beauty - Agenda e Controle de Caixa
// Design de Sobrancelhas App - VERSÃO SIMPLIFICADA

const app = {
    // Dados
    clientes: [],
    agendamentos: [],
    atendimentos: [],
    agendamentoEditandoId: null,
    clienteEditandoId: null,
    agendaDataSelecionada: null,
    notificationDate: null,
    notificationCount: 0,
    isSubmitting: false,
    initialized: false,

    // Inicialização
    init() {
        if (this.initialized) return;
        this.initialized = true;

        this.loadData();
        this.loadNotificationState();
        this.setupEventListeners();
        this.updateDate();
        this.agendaDataSelecionada = new Date().toISOString().split('T')[0];
        this.render();
        this.requestNotificationPermission();
    },

    // Carregar dados do localStorage
    loadData() {
        const savedClientes = localStorage.getItem('ana_clientes');
        const savedAgendamentos = localStorage.getItem('ana_agendamentos');
        const savedAtendimentos = localStorage.getItem('ana_atendimentos');

        if (savedClientes) this.clientes = JSON.parse(savedClientes);
        if (savedAgendamentos) this.agendamentos = JSON.parse(savedAgendamentos);
        if (savedAtendimentos) this.atendimentos = JSON.parse(savedAtendimentos);
    },

    // Salvar dados
    saveData() {
        localStorage.setItem('ana_clientes', JSON.stringify(this.clientes));
        localStorage.setItem('ana_agendamentos', JSON.stringify(this.agendamentos));
        localStorage.setItem('ana_atendimentos', JSON.stringify(this.atendimentos));
        this.saveBackup();
    },

    saveBackup() {
        const backup = {
            timestamp: new Date().toISOString(),
            clientes: this.clientes,
            agendamentos: this.agendamentos,
            atendimentos: this.atendimentos
        };
        localStorage.setItem('ana_backup', JSON.stringify(backup));
    },

    loadNotificationState() {
        const dataSalva = localStorage.getItem('ana_notificacao_data');
        const contadorSalvo = localStorage.getItem('ana_notificacao_contador');
        const hoje = new Date().toISOString().split('T')[0];

        if (dataSalva === hoje) {
            this.notificationDate = dataSalva;
            this.notificationCount = parseInt(contadorSalvo, 10) || 0;
        } else {
            this.notificationDate = hoje;
            this.notificationCount = 0;
            this.saveNotificationState();
        }
    },

    saveNotificationState() {
        localStorage.setItem('ana_notificacao_data', this.notificationDate);
        localStorage.setItem('ana_notificacao_contador', String(this.notificationCount));
    },

    requestNotificationPermission() {
        if (!('Notification' in window)) return;
        if (Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.saveNotificationState();
                }
            });
        }
    },

    // Event Listeners
    setupEventListeners() {
        // Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Forms
        document.getElementById('agendamentoForm').addEventListener('submit', (e) => this.handleAgendamentoSubmit(e));
        document.getElementById('clienteForm').addEventListener('submit', (e) => this.handleClienteSubmit(e));
        document.getElementById('finalizarForm').addEventListener('submit', (e) => this.handleFinalizarSubmit(e));
        
        const agendaPicker = document.getElementById('agendaDatePicker');
        if (agendaPicker) {
            agendaPicker.addEventListener('change', (e) => this.setAgendaDate(e.target.value));
        }

        const caixaPicker = document.getElementById('caixaDatePicker');
        if (caixaPicker) {
            caixaPicker.addEventListener('change', (e) => this.setAgendaDate(e.target.value));
        }

        const caixaPrev = document.getElementById('caixaPrevDay');
        if (caixaPrev) {
            caixaPrev.addEventListener('click', () => this.changeAgendaDate(-1));
        }

        const caixaNext = document.getElementById('caixaNextDay');
        if (caixaNext) {
            caixaNext.addEventListener('click', () => this.changeAgendaDate(1));
        }

        const agendaPrev = document.getElementById('agendaPrevDay');
        if (agendaPrev) {
            agendaPrev.addEventListener('click', () => this.changeAgendaDate(-1));
        }

        const agendaNext = document.getElementById('agendaNextDay');
        if (agendaNext) {
            agendaNext.addEventListener('click', () => this.changeAgendaDate(1));
        }

        // Period selector
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchPeriod(btn.dataset.period));
        });

        // Redimensionar gráfico quando a janela for redimensionada
        window.addEventListener('resize', () => {
            if (document.getElementById('balanco').classList.contains('active')) {
                this.renderBalanco();
            }
        });
    },

    // Navegação
    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).classList.add('active');

        this.render();
    },

    switchPeriod(period) {
        document.querySelectorAll('.period-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-period="${period}"]`).classList.add('active');
        this.renderBalanco();
    },

    // Data atual
    updateDate() {
        const hoje = new Date();
        const opcoes = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        const dataFormatada = hoje.toLocaleDateString('pt-BR', opcoes);
        document.getElementById('currentDate').textContent = dataFormatada.charAt(0).toUpperCase() + dataFormatada.slice(1);
    },

    // Renderização principal
    render() {
        this.renderAgenda();
        this.renderCaixa();
        this.renderClientes();
        this.renderBalanco();
    },

    // Filtro de data
    setAgendaDate(dateStr) {
        this.agendaDataSelecionada = dateStr;
        this.renderAgenda();
        this.renderCaixa();
    },

    updateAgendaDatePicker() {
        const picker = document.getElementById('agendaDatePicker');
        if (picker) {
            picker.value = this.agendaDataSelecionada;
        }
    },

    updateCaixaDatePicker() {
        const picker = document.getElementById('caixaDatePicker');
        if (picker) {
            picker.value = this.agendaDataSelecionada;
        }
    },

    changeAgendaDate(offset) {
        const dataAtual = new Date(this.agendaDataSelecionada + 'T00:00:00');
        dataAtual.setDate(dataAtual.getDate() + offset);
        this.setAgendaDate(dataAtual.toISOString().split('T')[0]);
    },

    // Agenda
    renderAgenda() {
        const dataSel = this.agendaDataSelecionada;
        const agendamentosDia = this.agendamentos
            .filter(a => a.data.startsWith(dataSel) && !a.concluido)
            .sort((a, b) => new Date(a.data) - new Date(b.data));

        // Atualizar título
        const dataObj = new Date(dataSel + 'T00:00:00');
        const hoje = new Date();
        hoje.setHours(0,0,0,0);
        const amanha = new Date(hoje);
        amanha.setDate(hoje.getDate() + 1);
        const ontem = new Date(hoje);
        ontem.setDate(hoje.getDate() - 1);

        let titulo = 'Agenda de ';
        if (dataSel === hoje.toISOString().split('T')[0]) {
            titulo += 'Hoje';
        } else if (dataSel === amanha.toISOString().split('T')[0]) {
            titulo += 'Amanhã';
        } else if (dataSel === ontem.toISOString().split('T')[0]) {
            titulo += 'Ontem';
        } else {
            titulo += dataObj.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
        }
        document.getElementById('agendaTitle').textContent = titulo;
        this.updateAgendaDatePicker();

        const container = document.getElementById('agendaList');

        if (agendamentosDia.length === 0) {
            container.innerHTML = `<div class="empty-state"><p>Nenhum agendamento para ${titulo.replace('Agenda de ', '')}</p><button class="btn-primary" onclick="app.addAgendamento()">Agendar Cliente</button></div>`;
            return;
        }

        container.innerHTML = agendamentosDia.map(ag => {
            const cliente = this.clientes.find(c => c.id === ag.clienteId);
            return `
                <div class="agenda-item">
                    <div class="agenda-header">
                        <span class="agenda-cliente">${cliente ? cliente.nome : 'Cliente não encontrado'}</span>
                        <span class="agenda-time">${this.formatTime(ag.data)}</span>
                    </div>
                    <div class="agenda-servico">${ag.servico} ${ag.categoria ? `(${ag.categoria})` : ''} - R$ ${this.formatMoney(ag.valor)}</div>
                    <div class="agenda-actions">
                        <button class="btn-small btn-completar" onclick="app.finalizarAtendimento('${ag.id}')">Finalizar</button>
                        <button class="btn-small btn-secondary" onclick="app.editarAgendamento('${ag.id}')">Editar</button>
                        <button class="btn-small btn-cancelar" onclick="app.cancelarAgendamento('${ag.id}')">Cancelar</button>
                    </div>
                </div>
            `;
        }).join('');
    },

    // Caixa
    renderCaixa() {
        const dataSel = this.agendaDataSelecionada;
        const agendamentosDia = this.agendamentos.filter(a => a.data.startsWith(dataSel));

        // Título
        const dataObj = new Date(dataSel + 'T00:00:00');
        const hoje = new Date();
        hoje.setHours(0,0,0,0);
        const amanha = new Date(hoje);
        amanha.setDate(hoje.getDate() + 1);
        const ontem = new Date(hoje);
        ontem.setDate(hoje.getDate() - 1);

        let tituloCaixa = 'Atendimentos do ';
        if (dataSel === hoje.toISOString().split('T')[0]) {
            tituloCaixa += 'Dia';
        } else if (dataSel === amanha.toISOString().split('T')[0]) {
            tituloCaixa += 'Amanhã';
        } else if (dataSel === ontem.toISOString().split('T')[0]) {
            tituloCaixa += 'Ontem';
        } else {
            tituloCaixa += dataObj.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
        }
        document.getElementById('caixaTitle').textContent = tituloCaixa;
        this.updateCaixaDatePicker();

        const totalDia = agendamentosDia.reduce((sum, a) => sum + a.valor, 0);
        const recebido = agendamentosDia.filter(a => a.pago === true).reduce((sum, a) => sum + a.valor, 0);
        const pendente = totalDia - recebido;

        document.getElementById('totalDia').textContent = `R$ ${this.formatMoney(totalDia)}`;
        document.getElementById('recebido').textContent = `R$ ${this.formatMoney(recebido)}`;
        document.getElementById('pendente').textContent = `R$ ${this.formatMoney(pendente)}`;

        const container = document.getElementById('caixaList');
        if (agendamentosDia.length === 0) {
            container.innerHTML = `<div class="empty-state"><p>Nenhum atendimento ${tituloCaixa.replace('Atendimentos do ', '').toLowerCase()}</p></div>`;
            return;
        }

        container.innerHTML = agendamentosDia.map(ag => {
            const cliente = this.clientes.find(c => c.id === ag.clienteId);
            const status = ag.concluido ? (ag.pago ? 'pago' : 'pendente') : 'agendado';
            return `
                <div class="caixa-item">
                    <div class="agenda-header">
                        <span class="agenda-cliente">${cliente ? cliente.nome : 'Cliente'}</span>
                        <span class="agenda-time">${this.formatTime(ag.data)}</span>
                    </div>
                    <div class="agenda-servico">${ag.servico} ${ag.categoria ? `(${ag.categoria})` : ''} - R$ ${this.formatMoney(ag.valor)}</div>
                    ${ag.concluido ? `<span class="status-badge status-${status}">${status === 'pago' ? 'Pago' : 'Pendente'}</span>` : ''}
                    ${ag.concluido && !ag.pago ? `<div style="margin-top: 10px;"><button class="btn-small btn-completar" onclick="app.marcarComoPago('${ag.id}')">✅ Marcar como Pago</button></div>` : ''}
                </div>
            `;
        }).join('');
    },

    // Clientes
    renderClientes() {
        const container = document.getElementById('clientesList');

        if (this.clientes.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>Nenhum cliente cadastrado</p><button class="btn-primary" onclick="app.addCliente()">Adicionar Cliente</button></div>';
            return;
        }

        container.innerHTML = this.clientes.map(cliente => `
            <div class="cliente-item">
                <div class="cliente-info">
                    <div class="cliente-nome">${cliente.nome}</div>
                    ${cliente.telefone ? `<div class="cliente-telefone">${cliente.telefone}</div>` : ''}
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    ${cliente.telefone ? `<button class="btn-small" style="background: #25D366; color: white;" onclick="app.whatsappCliente('${cliente.telefone}', '${cliente.nome}')">WhatsApp</button>` : ''}
                    <button class="btn-small btn-secondary" onclick="app.editarCliente('${cliente.id}')">Editar</button>
                    <button class="btn-delete" onclick="app.deleteCliente('${cliente.id}')">Excluir</button>
                </div>
            </div>
        `).join('');
    },

    // Balanço
    renderBalanco() {
        const period = document.querySelector('.period-btn.active')?.dataset.period || 'semana';
        const days = period === 'semana' ? 7 : 30;
        const data = [];

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            const faturamento = this.agendamentos
                .filter(a => a.concluido && a.pago && a.data.startsWith(dateStr))
                .reduce((sum, a) => sum + a.valor, 0);

            data.push({ data: dateStr, faturamento });
        }

        const totalFaturamento = data.reduce((sum, d) => sum + d.faturamento, 0);
        const clientesAtendidos = this.agendamentos.filter(a => {
            const date = new Date(a.data);
            const cutoff = new Date();
            cutoff.setDate(cutoff.getDate() - days);
            return a.concluido && new Date(a.data) >= cutoff;
        }).length;
        const ticketMedio = clientesAtendidos > 0 ? totalFaturamento / clientesAtendidos : 0;

        document.getElementById('faturamento').textContent = `R$ ${this.formatMoney(totalFaturamento)}`;
        document.getElementById('clientesAtendidos').textContent = clientesAtendidos;
        document.getElementById('ticketMedio').textContent = `R$ ${this.formatMoney(ticketMedio)}`;

        this.drawChart(data);
    },

    // Gráfico
    drawChart(data) {
        const canvas = document.getElementById('grafico');
        const ctx = canvas.getContext('2d');

        // Obter dimensões reais do container considerando device pixel ratio
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        // Definir dimensões do canvas considerando alta resolução
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        // Escalar o contexto para que o desenho seja feito na escala correta
        ctx.scale(dpr, dpr);

        // Definir dimensões CSS para manter o tamanho visual
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';

        ctx.clearRect(0, 0, rect.width, rect.height);

        if (data.length === 0 || data.every(d => d.faturamento === 0)) {
            ctx.fillStyle = '#999';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Sem dados para exibir', rect.width / 2, rect.height / 2);
            return;
        }

        const maxValue = Math.max(...data.map(d => d.faturamento)) || 1;
        const padding = 40;
        const chartWidth = rect.width - padding * 2;
        const chartHeight = rect.height - padding * 2;
        const barWidth = chartWidth / data.length - 4;

        data.forEach((d, i) => {
            const x = padding + i * (chartWidth / data.length) + 2;
            const barHeight = (d.faturamento / maxValue) * chartHeight;
            const y = rect.height - padding - barHeight;

            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(x, y, barWidth, barHeight);

            ctx.fillStyle = '#333';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`R$ ${this.formatMoney(d.faturamento)}`, x + barWidth / 2, y - 5);

            ctx.fillText(d.data.split('-').slice(1).join('/'), x + barWidth / 2, rect.height - padding + 15);
        });
    },

    // Formatações
    formatMoney(value) {
        return value.toFixed(2).replace('.', ',');
    },

    formatTime(datetime) {
        const date = new Date(datetime);
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    },

    formatDate(datetime) {
        const date = new Date(datetime);
        return date.toLocaleDateString('pt-BR');
    },

    generateId() {
        return '_' + Math.random().toString(36).substr(2, 9);
    },

    // Clientes
    addCliente() {
        document.getElementById('clienteFormTitle').textContent = 'Novo Cliente';
        document.getElementById('clienteForm').reset();
        this.clienteEditandoId = null;
        document.getElementById('clienteModal').classList.add('active');
        document.getElementById('clienteNome').focus();
    },

    editarCliente(id) {
        const cliente = this.clientes.find(c => c.id === id);
        if (!cliente) return;

        document.getElementById('clienteFormTitle').textContent = 'Editar Cliente';
        document.getElementById('clienteNome').value = cliente.nome;
        document.getElementById('clienteTelefone').value = cliente.telefone || '';
        document.getElementById('clienteObservacoes').value = cliente.observacoes || '';

        this.clienteEditandoId = id;
        document.getElementById('clienteModal').classList.add('active');
    },

    handleClienteSubmit(e) {
        e.preventDefault();
        
        if (this.isSubmitting) return;
        this.isSubmitting = true;

        const nome = document.getElementById('clienteNome').value.trim();
        const telefone = document.getElementById('clienteTelefone').value.trim();
        const observacoes = document.getElementById('clienteObservacoes').value.trim();

        if (!nome) {
            alert('Nome é obrigatório');
            this.isSubmitting = false;
            return;
        }

        if (this.clienteEditandoId) {
            const cliente = this.clientes.find(c => c.id === this.clienteEditandoId);
            if (cliente) {
                cliente.nome = nome;
                cliente.telefone = telefone;
                cliente.observacoes = observacoes;
            }
        } else {
            this.clientes.push({
                id: this.generateId(),
                nome,
                telefone,
                observacoes,
                criadoEm: new Date().toISOString()
            });
        }

        this.clienteEditandoId = null;
        this.saveData();
        this.closeModal('clienteModal');
        this.renderClientes();
        this.isSubmitting = false;
    },

    deleteCliente(id) {
        if (!confirm('Deletar este cliente?')) return;

        this.clientes = this.clientes.filter(c => c.id !== id);
        this.agendamentos = this.agendamentos.filter(a => a.clienteId !== id);
        this.atendimentos = this.atendimentos.filter(a => a.clienteId !== id);

        this.saveData();
        this.render();
    },

    whatsappCliente(telefone, nome) {
        const msg = `Olá ${nome}, tudo bem? 😊`;
        const url = `https://wa.me/55${telefone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');
    },

    // Agendamentos
    addAgendamento() {
        document.getElementById('agendamentoFormTitle').textContent = 'Novo Agendamento';
        document.getElementById('agendamentoForm').reset();
        this.agendamentoEditandoId = null;
        
        // Preencher select de clientes
        const clienteSelect = document.getElementById('agendamentoCliente');
        clienteSelect.innerHTML = '<option value="">Selecione um cliente</option>';
        this.clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id;
            option.textContent = cliente.nome;
            clienteSelect.appendChild(option);
        });
        
        // Definir data e hora para agora
        const agora = new Date();
        const dataParte = agora.toISOString().split('T')[0];
        const horaParte = agora.toTimeString().slice(0, 5);
        document.getElementById('agendamentoData').value = dataParte;
        document.getElementById('agendamentoHora').value = horaParte;
        
        document.getElementById('agendamentoModal').classList.add('active');
    },

    editarAgendamento(id) {
        const agendamento = this.agendamentos.find(a => a.id === id);
        if (!agendamento) return;

        document.getElementById('agendamentoFormTitle').textContent = 'Editar Agendamento';
        
        // Preencher select de clientes
        const clienteSelect = document.getElementById('agendamentoCliente');
        clienteSelect.innerHTML = '<option value="">Selecione um cliente</option>';
        this.clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id;
            option.textContent = cliente.nome;
            if (cliente.id === agendamento.clienteId) option.selected = true;
            clienteSelect.appendChild(option);
        });
        
        document.getElementById('agendamentoData').value = agendamento.data.slice(0, 10);
        document.getElementById('agendamentoHora').value = agendamento.data.slice(11, 16);
        document.getElementById('agendamentoServico').value = agendamento.servico;
        document.getElementById('agendamentoCategoria').value = agendamento.categoria || '';
        document.getElementById('agendamentoValor').value = agendamento.valor;

        this.agendamentoEditandoId = id;
        document.getElementById('agendamentoModal').classList.add('active');
    },

    handleAgendamentoSubmit(e) {
        e.preventDefault();
        
        if (this.isSubmitting) return;
        this.isSubmitting = true;

        const clienteId = document.getElementById('agendamentoCliente').value;
        const data = document.getElementById('agendamentoData').value;
        const hora = document.getElementById('agendamentoHora').value;
        const servico = document.getElementById('agendamentoServico').value.trim();
        const categoria = document.getElementById('agendamentoCategoria').value.trim();
        const valor = parseFloat(document.getElementById('agendamentoValor').value);

        if (!clienteId || !data || !hora || !servico || !valor) {
            alert('Preencha todos os campos obrigatórios');
            this.isSubmitting = false;
            return;
        }

        const dataHora = `${data}T${hora}`;

        if (this.agendamentoEditandoId) {
            const agendamento = this.agendamentos.find(a => a.id === this.agendamentoEditandoId);
            if (agendamento) {
                agendamento.clienteId = clienteId;
                agendamento.data = dataHora;
                agendamento.servico = servico;
                agendamento.categoria = categoria;
                agendamento.valor = valor;
            }
        } else {
            this.agendamentos.push({
                id: this.generateId(),
                clienteId,
                data: dataHora,
                servico,
                categoria,
                valor,
                concluido: false,
                pago: false,
                criadoEm: new Date().toISOString()
            });
            this.scheduleNewAppointmentNotifications({servico, categoria});
        }

        this.agendamentoEditandoId = null;
        this.saveData();
        this.closeModal('agendamentoModal');
        this.render();
        this.isSubmitting = false;
    },

    cancelarAgendamento(id) {
        if (!confirm('Cancelar este agendamento?')) return;

        this.agendamentos = this.agendamentos.filter(a => a.id !== id);
        this.saveData();
        this.render();
    },

    finalizarAtendimento(id) {
        const agendamento = this.agendamentos.find(a => a.id === id);
        if (!agendamento) return;

        document.getElementById('finalizarAgendamentoId').value = id;
        document.getElementById('finalizarServico').textContent = agendamento.servico;
        document.getElementById('finalizarValor').textContent = `R$ ${this.formatMoney(agendamento.valor)}`;
        document.getElementById('pagamentoSim').checked = false;
        document.getElementById('pagamentoNao').checked = true;

        document.getElementById('finalizarModal').classList.add('active');
    },

    handleFinalizarSubmit(e) {
        e.preventDefault();
        
        if (this.isSubmitting) return;
        this.isSubmitting = true;

        const id = document.getElementById('finalizarAgendamentoId').value;
        const pago = document.getElementById('pagamentoSim').checked;

        const agendamento = this.agendamentos.find(a => a.id === id);
        if (agendamento) {
            agendamento.concluido = true;
            agendamento.pago = pago;
            agendamento.finalizadoEm = new Date().toISOString();

            this.atendimentos.push({...agendamento});
        }

        this.saveData();
        this.closeModal('finalizarModal');
        this.render();
        this.isSubmitting = false;
    },

    marcarComoPago(id) {
        const agendamento = this.agendamentos.find(a => a.id === id);
        if (agendamento) {
            agendamento.pago = true;
            this.saveData();
            this.render();
        }
    },

    scheduleNewAppointmentNotifications(agendamento) {
        if (!('Notification' in window) || Notification.permission !== 'granted') return;

        const hoje = new Date().toISOString().split('T')[0];
        if (this.notificationDate !== hoje) {
            this.notificationDate = hoje;
            this.notificationCount = 0;
        }
        if (this.notificationCount >= 50) return;

        const titulo = 'Agendamento registrado';
        const corpo = `${agendamento.servico} ${agendamento.categoria ? `(${agendamento.categoria})` : ''}`;

        if (navigator.serviceWorker && navigator.serviceWorker.ready) {
            navigator.serviceWorker.ready.then(reg => {
                reg.showNotification(titulo, {
                    body: corpo,
                    icon: 'icon-192.png',
                    badge: 'icon-192.png'
                });
            });
        }

        this.notificationCount += 1;
        this.saveNotificationState();
    },

    // Exportar e Importar dados
    exportData() {
        const backup = {
            timestamp: new Date().toISOString(),
            clientes: this.clientes,
            agendamentos: this.agendamentos,
            atendimentos: this.atendimentos
        };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ana-beauty-backup-${new Date().toISOString().slice(0,10)}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    openImportDialog() {
        const input = document.getElementById('importDataFile');
        if (input) {
            input.value = '';
            input.click();
        }
    },

    handleImportFile(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const data = JSON.parse(reader.result);
                if (!data || !data.clientes || !data.agendamentos || !data.atendimentos) {
                    throw new Error('Arquivo inválido');
                }
                if (!confirm('Importar os dados deste arquivo irá substituir os dados atuais. Continuar?')) {
                    return;
                }
                this.clientes = data.clientes;
                this.agendamentos = data.agendamentos;
                this.atendimentos = data.atendimentos;
                this.saveData();
                this.render();
                alert('Dados importados com sucesso!');
            } catch (error) {
                alert('Não foi possível importar o arquivo: ' + error.message);
            }
        };
        reader.readAsText(file);
    },

    // Limpar todos os dados
    limparTudo() {
        if (!confirm('Tem certeza? Isto vai deletar TODOS os dados da aplicação!')) return;
        if (!confirm('Clique novamente para confirmar')) return;

        this.clientes = [];
        this.agendamentos = [];
        this.atendimentos = [];
        localStorage.clear();
        this.saveData();
        this.render();
        alert('Todos os dados foram deletados!');
    },

    // Modais
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
        document.body.classList.remove('locked');
    }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
