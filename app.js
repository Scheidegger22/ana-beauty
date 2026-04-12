// ANA Beauty - Agenda e Controle de Caixa
// Design de Sobrancelhas App

let pendingNotifications = 0;
let dailyNotifications = 0;
const MAX_NOTIFICATIONS_PER_DAY = 50;

const app = {
    // Dados
    clientes: [],
    agendamentos: [],
    atendimentos: [],
    // Controle de edição
    agendamentoEditandoId: null,
    clienteEditandoId: null,
    // Data selecionada na agenda (YYYY-MM-DD)
    agendaDataSelecionada: null,

    // Inicialização
    init() {
        this.loadData();
        this.setupEventListeners();
        this.updateDate();
        this.agendaDataSelecionada = new Date().toISOString().split('T')[0]; // hoje
        this.render();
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

        // Period selector
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchPeriod(btn.dataset.period));
        });

        // Close modals on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.remove('active');
            });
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

    // Retorna data no formato YYYY-MM-DD
    getDataSelecionada() {
        return this.agendaDataSelecionada;
    },

    // Agenda
    renderAgenda() {
        const dataSel = this.agendaDataSelecionada;
        const agendamentosDia = this.agendamentos
            .filter(a => a.data.startsWith(dataSel) && !a.concluido)
            .sort((a, b) => new Date(a.data) - new Date(b.data));

        // Atualizar título da agenda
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

        // Título do dia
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

        const totalDia = agendamentosDia.reduce((sum, a) => sum + a.valor, 0);
        const recebido = agendamentosDia.filter(a => a.pago === true).reduce((sum, a) => sum + a.valor, 0);
        const pendente = totalDia - recebido;

        document.getElementById('totalDia').textContent = `R$ ${this.formatMoney(totalDia)}`;
        document.getElementById('recebido').textContent = `R$ ${this.formatMoney(recebido)}`;
        document.getElementById('pendente').textContent = `R$ ${this.formatMoney(pendente)}`;

        // Lista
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

    // Balanço - calcula baseado em agendamentos concluídos e pagos
    renderBalanco() {
        const period = document.querySelector('.period-btn.active').dataset.period;
        const days = period === 'semana' ? 7 : 30;
        const data = [];

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            // Usar agendamentos concluídos e pagos
            const faturamento = this.agendamentos
                .filter(a => a.concluido && a.pago && a.data.startsWith(dateStr))
                .reduce((sum, a) => sum + a.valor, 0);

            data.push({ data: dateStr, faturamento });
        }

        const totalFaturamento = data.reduce((sum, d) => sum + d.faturamento, 0);
        // Clientes atendidos = agendamentos concluídos no período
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

    // Gráfico simples
    drawChart(data) {
        const canvas = document.getElementById('grafico');
        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = canvas.offsetHeight;

        ctx.clearRect(0, 0, width, height);

        if (data.length === 0) {
            ctx.fillStyle = '#999';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Sem dados para exibir', width / 2, height / 2);
            return;
        }

        const maxValue = Math.max(...data.map(d => d.faturamento)) || 1;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        const barWidth = chartWidth / data.length - 4;

        // Eixos
        ctx.strokeStyle = '#e0e0e0';
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Barras
        data.forEach((d, i) => {
            const barHeight = (d.faturamento / maxValue) * chartHeight;
            const x = padding + i * (chartWidth / data.length) + 2;
            const y = height - padding - barHeight;

            ctx.fillStyle = d.faturamento > 0 ? '#ff6b9d' : '#e0e0e0';
            ctx.fillRect(x, y, barWidth - 4, barHeight);

            // Labels de data (apenas alguns)
            if (i % Math.ceil(data.length / 7) === 0) {
                ctx.fillStyle = '#666';
                ctx.font = '10px sans-serif';
                ctx.textAlign = 'center';
                const date = new Date(d.data);
                ctx.fillText(date.getDate() + '/' + (date.getMonth() + 1), x + barWidth / 2, height - padding + 15);
            }

            // Labels de valor
            if (d.faturamento > 0) {
                ctx.fillStyle = '#333';
                ctx.font = 'bold 10px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('R$' + this.formatMoney(d.faturamento), x + barWidth / 2, y - 5);
            }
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

    // CRUD Clientes
    addCliente() {
        this.clienteEditandoId = null;
        document.getElementById('clienteForm').reset();
        document.querySelector('#clienteModal h3').textContent = 'Novo Cliente';
        document.getElementById('clienteModal').classList.add('active');
        document.getElementById('clienteNome').focus();
    },

    editarCliente(id) {
        const cliente = this.clientes.find(c => c.id === id);
        if (!cliente) return;

        this.clienteEditandoId = id;
        document.getElementById('clienteForm').reset();
        document.querySelector('#clienteModal h3').textContent = 'Editar Cliente';
        document.getElementById('clienteNome').value = cliente.nome;
        document.getElementById('clienteTelefone').value = cliente.telefone || '';
        document.getElementById('clienteModal').classList.add('active');
    },

    handleClienteSubmit(e) {
        e.preventDefault();

        const nome = document.getElementById('clienteNome').value.trim();
        const telefone = document.getElementById('clienteTelefone').value.trim();

        if (!nome) return alert('Nome é obrigatório');

        if (this.clienteEditandoId) {
            // Editar cliente existente
            const cliente = this.clientes.find(c => c.id === this.clienteEditandoId);
            if (cliente) {
                cliente.nome = nome;
                cliente.telefone = telefone;
            }
        } else {
            // Criar novo cliente
            this.clientes.push({
                id: Date.now().toString(),
                nome,
                telefone,
                criadoEm: new Date().toISOString()
            });
        }

        this.saveData();
        this.renderClientes();
        this.closeModal('clienteModal');
    },

    deleteCliente(id) {
        if (!confirm('Tem certeza que deseja excluir este cliente?')) return;

        this.clientes = this.clientes.filter(c => c.id !== id);
        this.saveData();
        this.renderClientes();
    },

    // WhatsApp
    whatsappCliente(telefone, nome) {
        // Remover caracteres não numéricos
        const telLimpo = telefone.replace(/\D/g, '');
        const mensagem = encodeURIComponent(`Olá ${nome}! Tudo bem? Estou entrando em contato sobre seu atendimento.`);
        const waLink = `https://wa.me/55${telLimpo}?text=${mensagem}`;
        window.open(waLink, '_blank');
    },

    // CRUD Agendamentos
    addAgendamento() {
        if (this.clientes.length === 0) {
            alert(' Cadastre pelo menos um cliente primeiro!');
            this.switchTab('clientes');
            return;
        }

        this.agendamentoEditandoId = null;
        document.getElementById('agendamentoForm').reset();
        document.querySelector('#agendamentoModal h3').textContent = 'Novo Agendamento';

        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        document.getElementById('agendamentoData').value = now.toISOString().slice(0, 16);

        // Preencher select
        const select = document.getElementById('clienteSelect');
        select.innerHTML = this.clientes.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');

        document.getElementById('agendamentoModal').classList.add('active');
        document.getElementById('clienteSelect').focus();
    },

    editarAgendamento(id) {
        const ag = this.agendamentos.find(a => a.id === id);
        if (!ag) return;

        this.agendamentoEditandoId = id;
        document.getElementById('agendamentoForm').reset();
        document.querySelector('#agendamentoModal h3').textContent = 'Editar Agendamento';

        // Preencher formulário
        document.getElementById('clienteSelect').value = ag.clienteId;
        document.getElementById('agendamentoData').value = ag.data;
        document.getElementById('servico').value = ag.servico;
        document.getElementById('categoria').value = ag.categoria || '';
        document.getElementById('valor').value = ag.valor;

        document.getElementById('agendamentoModal').classList.add('active');
    },

    handleAgendamentoSubmit(e) {
        e.preventDefault();

        const clienteId = document.getElementById('clienteSelect').value;
        const data = document.getElementById('agendamentoData').value;
        const servico = document.getElementById('servico').value.trim();
        const valor = parseFloat(document.getElementById('valor').value) || 0;

        if (!clienteId || !data || !servico || valor <= 0) {
            alert('Preencha todos os campos corretamente');
            return;
        }

        // Verificar conflito de horário (ignorar o próprio agendamento se for edição)
        const conflito = this.agendamentos.find(a =>
            a.data === data &&
            !a.concluido &&
            a.id !== this.agendamentoEditandoId
        );
        if (conflito) {
            alert('Já existe um agendamento neste horário!');
            return;
        }

        if (this.agendamentoEditandoId) {
            // Editar agendamento existente
            const ag = this.agendamentos.find(a => a.id === this.agendamentoEditandoId);
            if (ag) {
                ag.clienteId = clienteId;
                ag.data = data;
                ag.servico = servico;
                ag.categoria = document.getElementById('categoria').value;
                ag.valor = valor;
            }
        } else {
            // Criar novo agendamento
            this.agendamentos.push({
                id: Date.now().toString(),
                clienteId,
                data,
                servico,
                categoria: document.getElementById('categoria').value,
                valor,
                pago: false,
                concluido: false,
                criadoEm: new Date().toISOString()
            });
        }

        this.saveData();
        this.render();
        this.closeModal('agendamentoModal');

        // Agendar notificações para o agendamento (novo ou editado)
        const agendamento = this.agendamentos.find(a => a.id === (this.agendamentoEditandoId || Date.now().toString()));
        if (agendamento) {
            setTimeout(() => {
    this.scheduleNewAppointmentNotifications(agendamento);
}, 1000);
        }
    },

    // Finalizar atendimento
    finalizarAtendimento(agendamentoId) {
        const ag = this.agendamentos.find(a => a.id === agendamentoId);
        if (!ag) return;

        const cliente = this.clientes.find(c => c.id === ag.clienteId);

        document.getElementById('finalizarInfo').innerHTML = `
            <p><strong>Cliente:</strong> ${cliente ? cliente.nome : 'N/A'}</p>
            <p><strong>Serviço:</strong> ${ag.servico}</p>
            <p><strong>Valor:</strong> R$ ${this.formatMoney(ag.valor)}</p>
        `;
        document.getElementById('finalizarId').value = agendamentoId;
        document.getElementById('finalizarModal').classList.add('active');
    },

    handleFinalizarSubmit(e) {
        e.preventDefault();

        const id = document.getElementById('finalizarId').value;
        const pago = document.getElementById('formaPagamento').value === 'avista';

        const agendamento = this.agendamentos.find(a => a.id === id);
        if (agendamento) {
            agendamento.concluido = true;
            agendamento.pago = pago;
            agendamento.finalizadoEm = new Date().toISOString();

            // Mover para atendimentos para o histórico
            this.atendimentos.push({...agendamento});

            this.saveData();
            this.render();
            this.closeModal('finalizarModal');
        }
    },

    cancelarAgendamento(id) {
        if (!confirm('Cancelar este agendamento?')) return;

        this.agendamentos = this.agendamentos.filter(a => a.id !== id);
        this.saveData();
        this.render();
    },

    // Marcar como pago
    marcarComoPago(id) {
        const agendamento = this.agendamentos.find(a => a.id === id);
        if (agendamento && agendamento.concluido) {
            agendamento.pago = true;

            // Atualizar também o registro em atendimentos
            const atendimento = this.atendimentos.find(a => a.id === id);
            if (atendimento) {
                atendimento.pago = true;
            }

            this.saveData();
            this.renderCaixa();
            this.renderBalanco();
            alert('✅ Pagamento registrado!');
        }
    },

    // Utilitários
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    },

    // Navegação da Agenda
    agendaHoje() {
        this.agendaDataSelecionada = new Date().toISOString().split('T')[0];
        this.renderAgenda();
        this.renderCaixa();
    },

    agendaDiaAnterior() {
        const data = new Date(this.agendaDataSelecionada + 'T00:00:00');
        data.setDate(data.getDate() - 1);
        this.agendaDataSelecionada = data.toISOString().split('T')[0];
        this.renderAgenda();
        this.renderCaixa();
    },

    agendaDiaSeguinte() {
        const data = new Date(this.agendaDataSelecionada + 'T00:00:00');
        data.setDate(data.getDate() + 1);
        this.agendaDataSelecionada = data.toISOString().split('T')[0];
        this.renderAgenda();
        this.renderCaixa();
    },

    // Navegação da Caixa (compartilha mesma data da agenda)
    caixaHoje() {
        this.agendaDataSelecionada = new Date().toISOString().split('T')[0];
        this.renderCaixa();
        this.renderAgenda();
    },

    caixaDiaAnterior() {
        const data = new Date(this.agendaDataSelecionada + 'T00:00:00');
        data.setDate(data.getDate() - 1);
        this.agendaDataSelecionada = data.toISOString().split('T')[0];
        this.renderCaixa();
        this.renderAgenda();
    },

    caixaDiaSeguinte() {
        const data = new Date(this.agendaDataSelecionada + 'T00:00:00');
        data.setDate(data.getDate() + 1);
        this.agendaDataSelecionada = data.toISOString().split('T')[0];
        this.renderCaixa();
        this.renderAgenda();
    },

    switchPeriod(period) {
        document.querySelectorAll('.period-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-period="${period}"]`).classList.add('active');
        this.renderBalanco();
    },

    // Limpar todos os dados
    limparTudo() {
        if (!confirm('⚠️ Tem certeza? Isso vai apagar TODOS os dados (clientes, agendamentos e histórico). Essa ação não pode ser desfeita.')) {
            return;
        }

        if (!confirm('🔄 Confirmar: Digite "LIMPAR" para prosseguir:')) {
            return;
        }

        // Simples confirmação extra
        const input = prompt('Digite "LIMPAR" para confirmar:');
        if (input !== 'LIMPAR') {
            alert('Cancelado.');
            return;
        }

        this.clientes = [];
        this.agendamentos = [];
        this.atendimentos = [];
        this.saveData();
        this.render();
        alert('✅ Todos os dados foram apagados!');
    }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => app.init());
