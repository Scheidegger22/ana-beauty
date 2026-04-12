        data.forEach((d, i) => {
            const x = padding + i * (chartWidth / data.length) + 2;
            const barHeight = (d.faturamento / maxValue) * chartHeight;
            const y = height - padding - barHeight;

            // Barra
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(x, y, barWidth, barHeight);

            // Valor
            ctx.fillStyle = '#333';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`R$ ${this.formatMoney(d.faturamento)}`, x + barWidth / 2, y - 5);

            // Data
            ctx.fillText(d.data, x + barWidth / 2, height - padding + 15);
        });
    },

    // Formatação de dinheiro
    formatMoney(value) {
        return value.toFixed(2).replace('.', ',');
    },

    // Tema
    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveTheme();
    },

    applyTheme() {
        document.body.classList.toggle('dark', this.theme === 'dark');
        localStorage.setItem('ana_theme', this.theme);
    },

    saveTheme() {
        localStorage.setItem('ana_theme', this.theme);
    },

    loadTheme() {
        const saved = localStorage.getItem('ana_theme');
        if (saved) {
            this.theme = saved;
            this.applyTheme();
        }
    },

    // Autenticação
    handleAuthClick() {
        if (this.autenticado) {
            this.logout();
        } else {
            this.showLoginModal();
        }
    },

    showLoginModal(forceSetup = false) {
        const modal = document.getElementById('loginModal');
        const title = document.getElementById('loginTitle');
        const form = document.getElementById('loginForm');
        const setupText = document.getElementById('setupText');

        if (forceSetup || !this.senhaSalva) {
            title.textContent = 'Configurar Senha';
            setupText.style.display = 'block';
        } else {
            title.textContent = 'Login';
            setupText.style.display = 'none';
        }

        modal.style.display = 'block';
        document.getElementById('senha').focus();
    },

    login() {
        const senha = document.getElementById('senha').value;
        if (!senha) return;

        if (!this.senhaSalva) {
            // Primeira vez - salvar senha
            this.senhaSalva = senha;
            localStorage.setItem('ana_senha', senha);
            this.autenticado = true;
            this.closeModal();
            this.requestNotificationPermission();
            this.render();
        } else if (senha === this.senhaSalva) {
            this.autenticado = true;
            this.closeModal();
            this.requestNotificationPermission();
            this.render();
        } else {
            alert('Senha incorreta!');
        }
    },

    logout() {
        this.autenticado = false;
        this.showLoginModal();
    },

    loadAuth() {
        this.senhaSalva = localStorage.getItem('ana_senha');
        this.autenticado = false; // Sempre começa desautenticado
        this.loadTheme();
    },

    // Backup e Restauração
    exportData() {
        const data = {
            clientes: this.clientes,
            agendamentos: this.agendamentos,
            atendimentos: this.atendimentos,
            senha: this.senhaSalva,
            theme: this.theme,
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ana-beauty-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },

    openImportDialog() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => this.importData(e.target.files[0]);
        input.click();
    },

    importData(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);

                if (confirm('Isso substituirá todos os dados atuais. Continuar?')) {
                    this.clientes = data.clientes || [];
                    this.agendamentos = data.agendamentos || [];
                    this.atendimentos = data.atendimentos || [];
                    this.senhaSalva = data.senha;
                    this.theme = data.theme || 'light';

                    this.saveData();
                    localStorage.setItem('ana_senha', this.senhaSalva);
                    this.applyTheme();
                    this.render();

                    alert('Dados importados com sucesso!');
                }
            } catch (error) {
                alert('Erro ao importar dados: ' + error.message);
            }
        };
        reader.readAsText(file);
    },

    // Filtro de data na agenda
    setAgendaDate(dateStr) {
        this.agendaDataSelecionada = dateStr;
        this.renderAgenda();
    },

    updateAgendaDatePicker() {
        const picker = document.getElementById('agendaDatePicker');
        if (picker) {
            picker.value = this.agendaDataSelecionada;
        }
    },

    // Notificações
    requestNotificationPermission() {
        if ('Notification' in window && navigator.serviceWorker) {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.scheduleNotifications();
                }
            });
        }
    },

    scheduleNotifications() {
        // Cancelar notificações anteriores
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistration().then(registration => {
                if (registration) {
                    registration.getNotifications().then(notifications => {
                        notifications.forEach(notification => notification.close());
                    });
                }
            });
        }

        // Agendar para amanhã às 9h
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(9, 0, 0, 0);

        if (tomorrow > new Date()) {
            const delay = tomorrow.getTime() - new Date().getTime();

            setTimeout(() => {
                this.showNotification();
            }, delay);
        }
    },

    showNotification() {
        if (Notification.permission === 'granted') {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);

            const agendamentos = this.agendamentos.filter(a => {
                const dataAgendamento = new Date(a.data);
                return dataAgendamento.toDateString() === tomorrow.toDateString() && !a.concluido;
            });

            if (agendamentos.length > 0) {
                const notification = new Notification('ANA Beauty - Lembrete', {
                    body: `Você tem ${agendamentos.length} agendamento(s) para amanhã`,
                    icon: '/icon-192.png',
                    badge: '/icon-192.png'
                });

                notification.onclick = () => {
                    window.focus();
                    this.agendaDataSelecionada = tomorrow.toISOString().split('T')[0];
                    this.render();
                };
            }
        }
    },

    loadNotificationState() {
        const saved = localStorage.getItem('ana_notification_date');
        if (saved) {
            this.notificationDate = saved;
        }
    },

    saveNotificationState() {
        localStorage.setItem('ana_notification_date', this.notificationDate);
    }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});