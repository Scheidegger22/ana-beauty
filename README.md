# ANA Beauty - Agenda e Controle de Caixa

Aplicativo web para designer de sobrancelhas gerenciar agenda e finanças.

## Funcionalidades

✅ **Agenda** - Visualizar agendamentos do dia, adicionar/editar/cancelar
✅ **Controle de Caixa** - Ver faturamento diário, recebido e pendente
✅ **Balanço** - Estatísticas semanais/mensais com gráfico de evolução
✅ **Clientes** - Cadastro de clientes com telefone para WhatsApp
✅ **PWA** - Pode ser instalado na tela inicial do iPhone como app nativo
✅ **Offline** - Funciona sem internet após o primeiro carregamento
✅ **Persistência** - Dados salvos localmente no navegador

## Como usar

### 1. Abrir no navegador
Abra o arquivo `index.html` no navegador do celular (Safari no iPhone) ou computador.

### 2. Adicionar ícone (opcional)
Para que o app apareça na tela inicial com ícone bonito:

1. Converta o arquivo `icon.svg` para PNG nos tamanhos 192x192 e 512x512 pixels
2. Salve como `icon-192.png` e `icon-512.png` na mesma pasta
3. Use qualquer conversor online ou ferramenta como ImageMagick

**Atalho rápido:** Envie o `icon.svg` para seu iPhone e use um app conversor, ou baixe uma imagem 512x512 com fundo gradiente rosa e a letra "A" e salve como ícone.

### 3. Instalar no iPhone (PWA)
1. Abra o app no Safari
2. Toque no botão **Compartilhar** (ícone de quadrado com seta para cima)
3. Selecione **"Adicionar à Tela de Início"**
4. Pronto! Vai aparecer um ícone na sua tela inicial

### 4. Cadastrar primeiro cliente
Vá na aba **Clientes** → **+ Cliente** e adicione pelo menos um cliente.

### 5. Criar agendamentos
Na aba **Agenda** → **+ Novo**, selecione cliente, data/hora, serviço e valor.

### 6. Finalizar atendimento
Quando o cliente for atendido, clique em **Finalizar** e escolha se pagou na hora ou ficou pendente.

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

## Licença

Projeto criado para uso pessoal. Sinta-se livre para modificar.

---

**Versão:** 1.0
**Data:** 07/04/2026
