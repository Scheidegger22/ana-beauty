# ANA Beauty - Agenda e Controle de Caixa

Aplicativo web para designer de sobrancelhas gerenciar agenda e finanças.

## Funcionalidades

✅ **Agenda** - Visualizar agendamentos do dia, adicionar/editar/cancelar
✅ **Filtro por Data** - Selecione qualquer data para visualizar agenda e caixa
✅ **Controle de Caixa** - Ver faturamento diário, recebido e pendente
✅ **Balanço** - Estatísticas semanais/mensais com gráfico de evolução
✅ **Clientes** - Cadastro de clientes com telefone para WhatsApp
✅ **Categorias de Serviços** - Henna, Limpeza, Micropigmentação, Design de Sobrancelhas
✅ **Autenticação** - Login com senha para proteger dados
✅ **Tema Escuro** - Alterne entre tema claro e escuro
✅ **Backup/Export** - Exporte dados em JSON para segurança
✅ **Importar Dados** - Importe backup anterior  
✅ **Notificações Push** - Receba notificações ao criar agendamentos (até 50 por dia)
✅ **PWA** - Pode ser instalado na tela inicial do iPhone como app nativo
✅ **Offline** - Funciona sem internet após o primeiro carregamento
✅ **Persistência** - Dados salvos localmente no navegador

## Como usar

### ⚠️ Importante: Use um servidor HTTP local

Por questões de segurança, abra o app com um servidor HTTP, não como arquivo local.

**Opção 1: Com Node.js instalado**
```bash
cd "c:\Users\EDUARDO\Desktop\APP ANA"
npx http-server -p 8080
```
Depois abra `http://127.0.0.1:8080` no navegador.

**Opção 2: Com Python instalado**
```bash
cd "c:\Users\EDUARDO\Desktop\APP ANA"
python -m http.server 8080
```

### 1. Primeira execução
Ao abrir o app pela primeira vez:
1. Defina uma senha para proteger suas dados
2. O app irá pedir permissão para notificações (opcional)
3. Clique em "Entrar" para acessar a agenda

### 2. Cadastrar primeiro cliente
Vá na aba **Clientes** → **+ Cliente** e adicione pelo menos um cliente com telefone.

### 3. Criar agendamentos
Na aba **Agenda** → **+ Novo**, preencha:
- **Cliente** - selecione na lista
- **Data e Hora** - quando será o atendimento
- **Serviço** - descricção do serviço (ex: Design de sobrancelhas)
- **Categoria** - tipo de serviço (Henna, Micropigmentação, etc)
- **Valor** - preço em R$

### 4. Filtrar por data
Use o seletor de data na aba **Agenda** para visualizar agendamentos de qualquer dia.

### 5. Finalizar atendimento
Quando o cliente for atendido, clique em **Finalizar** e escolha:
- **Pago na hora** - pagamento recebido
- **Ficar para pagar depois** - pendente

### 6. Backup dos dados
- **Exportar dados** - baixa um arquivo JSON com todo histórico
- **Importar dados** - carrega um backup anterior (substitui dados atuais)

### 7. Tema e Autenticação
- 🌙 **Botão de tema** - alterna entre claro e escuro
- 🔒 **Botão de login** - muda para 🔓 quando autenticado (clique para sair)

## Estrutura de Arquivos

```
APP ANA/
├── index.html          # Página principal
├── styles.css          # Estilos responsivos
├── app.js              # Lógica da aplicação
├── manifest.json       # Configuração PWA
├── service-worker.js   # Cache para offline
├── icon.svg            # Ícone vetorial (opcional)
├── icon-192.png        # Ícone 192x192 (opcional)
├── icon-512.png        # Ícone 512x512 (opcional)
└── README.md           # Este arquivo
```

## Dados

Os dados são armazenados no **localStorage** do navegador. Isso significa:

- ✅ Persistem entre sessões
- ✅ Funcionam offline
- ⚠️ **Apenas locais** - não há backup na nuvem
- ⚠️ Ao limpar cache do navegador, os dados são perdidos

## WhatsApp Integration (Futuro)

Para integrar com WhatsApp para cobranças:

1. Cadastre o telefone do cliente (com DDD, sem espaços)
2. Use este formato para links:
   ```
   https://wa.me/55XXXXXXXXXXX?text=Olá%20[Nome],%20passando%20para%20cobrar%20o%20serviço%20de%20[serviço]%20no%20valor%20de%20R$%20[valor].
   ```

Exemplo de implementação futura:
```javascript
const mensagem = encodeURIComponent(`Olá ${cliente.nome}! Passando para cobrar o serviço ${servico} no valor de R$ ${valor.toFixed(2)}.`);
const waLink = `https://wa.me/55${cliente.telefone}?text=${mensagem}`;
window.open(waLink, '_blank');
```

## Personalização

Para mudar cores, edite as variáveis CSS no início do `styles.css`:

```css
:root {
    --primary: #ff6b9d;      /* Cor principal (rosa) */
    --secondary: #6b5b95;    /* Cor secundária (roxo) */
}
```

## Suporte

- iPhone Safari ✅
- Android Chrome ✅
- Desktop Chrome/Firefox/Safari ✅

## Desenvolvimento

### Requisitos
- Navegador moderno com suporte a ES6
- Servidor HTTP local (não funciona com file://)
- Recomendado: Chrome, Firefox ou Safari

### Como rodar localmente
```bash
npx http-server -p 8080 -o
# ou
python -m http.server 8080
```

### Estrutura do código
- **app.js** - Objeto principal com toda a lógica
- **styles.css** - Temas claro/escuro com variáveis CSS
- **index.html** - Estrutura semântica e modais
- **service-worker.js** - Cache offline e notificações

### Dados armazenados
- `ana_clientes` - Lista de clientes
- `ana_agendamentos` - Agendamentos (concluídos e pendentes)
- `ana_atendimentos` - Histórico de atendimentos
- `ana_senha` - Hash da senha de login
- `ana_tema` - Preferência de tema (light/dark)
- `ana_notificacao_data` e `ana_notificacao_contador` - Limite de notificações

## Atualizações recentes (v2.0)

- ✨ Sistema de login com senha
- 🌙 Tema escuro completo
- 📅 Filtro por data na agenda
- 💾 Exportar/Importar dados em JSON
- 📢 Notificações push com rate-limiting (50/dia)
- 🎯 Categorias de serviços

## Roadmap futuro

- [ ] Lembretes automáticos via WhatsApp
- [ ] Integração com Google Calendar
- [ ] Análise de serviços mais lucrativos
- [ ] Relatório mensal em PDF
- [ ] Backup automático em Google Drive
- [ ] Modo offline melhorado
- [ ] Suporte a múltiplas moedas

## Licença

Projeto criado para uso pessoal. Sinta-se livre para modificar.

---

**Versão:** 2.0  
**Data:** 12/04/2026  
**Mantido por:** ANA Beauty Team

