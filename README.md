# ⚡ gather-tools-v2

Um painel de controle flutuante, arrastável e injetável via console para o **Gather.town (Versão 2)**. Este script burla restrições de colisão de interface e utiliza o pacote oficial de teleporte do cliente (`window.pm`) empacotado para passar pelas rigorosas validações de Zod do servidor atual.

## 🚀 Funcionalidades

* 🖱️ **Interface Arrastável (Drag & Drop):** Uma UI em modo escuro que pode ser movida livremente pela tela do jogo para não atrapalhar sua visão.
* 🏃 **Modo Dash (Pulo Ninja):** Cansado de andar devagar? Ative o Dash e segure `SHIFT + Setas (ou WASD)` para se teleportar 4 blocos instantaneamente na direção desejada. Ignora colisões de móveis e paredes finas.
* 🗺️ **Sistema de Waypoints:** Salve suas coordenadas atuais (ex: "Minha Mesa", "Porta", "Sala de Reunião"). Os locais ficam salvos no seu `localStorage` (não somem ao atualizar a página) e permitem *Fast Travel* (viagem rápida) com 1 clique.

## 🛠️ Como Usar

Como a arquitetura do Gather V2 é fortemente encapsulada em React e MobX, este mod funciona como um injetor de script via console do navegador (Developer Tools).

1. Entre no seu escritório/espaço no [Gather.town](https://app.gather.town/) usando o navegador (Chrome, Edge, Brave, Firefox).
2. Abra o **Developer Tools** apertando `F12` (ou `Ctrl + Shift + I` no Windows / `Cmd + Option + I` no Mac).
3. Acesse a aba **Console**.
4. Copie todo o código do arquivo `gather-tools.js`.
5. Cole no console, aperte `Enter` e divirta-se! A janela aparecerá flutuando na tela.

## 🧠 Como Funciona (Under the Hood)

A arquitetura do Gather V2 é blindada com **Zod Schemas** no lado do servidor e **MobX** no gerenciamento de estado do React local. Modificar variáveis de interface (`isPermittedToMoveTo` ou `speed`) não surte efeito real no servidor.

A "chave" deste mod é o uso da função nativa `window.pm.spaceUser.teleport()`. O script formata um payload exato que o Zod do servidor espera para validar a movimentação:

```javascript
// Exemplo do payload reverso-engenhado:
user.teleport({ 
    x: targetX, 
    y: targetY, 
    mapId: user.mapId, 
    direction: 'Down' // A chave obrigatória que o Zod exige!
});
```
⚠️ Aviso / Disclaimer
Este script foi criado para fins educacionais e de qualidade de vida (QoL) em espaços virtuais.

O Gather atualiza constantemente suas APIs (especialmente os validadores Zod e os esquemas de Websocket). Se a estrutura do window.pm mudar no futuro, o script pode parar de funcionar silenciosamente ou estourar erros no console.

Não abuse do teleporte com taxas de requisição absurdamente altas (menos de 100ms), pois o sistema de proteção contra DDoS do Gather pode desconectar sua sessão temporariamente (ping timeout).
