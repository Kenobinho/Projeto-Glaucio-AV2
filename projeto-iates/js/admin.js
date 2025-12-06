$(document).ready(function() {
    // Lógica para a página de Login (admin.html)
    if ($("#btnLogin").length) {
        $("#btnLogin").click(function() {
            var emailVal = $("#adminEmail").val();
            var senhaVal = $("#adminSenha").val();

            var objLoginSenha = {
                email: emailVal,
                senha: senhaVal
            };

            // Validar usuário (função de api.js)
            var isValido = validarUsuario(objLoginSenha);

            if (isValido) {
                // Redirecionar se correto
                window.location.href = "mensagens.html";
            } else {
                // Alertar se incorreto
                alert("E-mail e Senha inválidos");
            }
        });
    }

    // Lógica para a página de Mensagens (mensagens.html)
    if ($("#tabelaMensagens").length) {
        carregarMensagens();
    }
});

// Funções auxiliares para mensagens.html

function carregarMensagens() {
    // 1. Recuperar mensagens do LocalStorage
    var mensagensLocais = JSON.parse(localStorage.getItem('mensagens_app')) || [];

    // 2. Obter mensagens da API
    var mensagensApi = obterMensagens();

    // 3. Sincronizar: Adicionar novas mensagens da API ao LocalStorage
    var houveAlteracao = false;
    
    mensagensApi.forEach(function(msgApi) {
        // Verifica se a mensagem já existe localmente
        var existe = mensagensLocais.some(function(msgLocal) {
            return msgLocal.nome === msgApi.nome && 
                   msgLocal.email === msgApi.email && 
                   msgLocal.mensagem === msgApi.mensagem;
        });

        if (!existe) {
            // Adiciona nova mensagem com status de não lida
            // Copia o objeto para não alterar a referência original
            var novaMsg = Object.assign({}, msgApi);
            novaMsg.lida = false; 
            mensagensLocais.push(novaMsg);
            houveAlteracao = true;
        }
    });

    // Se houve novas mensagens, salva no LocalStorage
    if (houveAlteracao) {
        localStorage.setItem('mensagens_app', JSON.stringify(mensagensLocais));
    }

    // 4. Renderizar a tabela com base no LocalStorage
    renderizarTabela(mensagensLocais);
}

function renderizarTabela(mensagens) {
    var tbody = $("#tabelaMensagens tbody");
    tbody.empty();

    mensagens.forEach(function(msg, index) {
        // Define a classe baseada no status 'lida'
        var classeLinha = msg.lida ? "lida" : "nao-lida";
        var tr = $("<tr>").addClass(classeLinha);
        
        tr.append($("<td>").text(msg.nome));
        tr.append($("<td>").text(msg.email));
        tr.append($("<td>").text(msg.mensagem));

        var tdAcoes = $("<td>");

        var btnVisualizada = $("<button>")
            .text("Mensagem Visualizada")
            .addClass("acao-btn")
            .click(function() {
                marcarComoLida(index);
            });

        var btnExcluir = $("<button>")
            .text("Excluir Mensagem")
            .addClass("acao-btn")
            .css("background-color", "#ffcccc")
            .click(function() {
                if(confirm("Tem certeza que deseja excluir esta mensagem?")) {
                    excluirMensagem(index);
                }
            });

        tdAcoes.append(btnVisualizada);
        tdAcoes.append(btnExcluir);
        tr.append(tdAcoes);

        tbody.append(tr);
    });
}

function marcarComoLida(index) {
    var mensagensLocais = JSON.parse(localStorage.getItem('mensagens_app')) || [];
    // Verifica se o índice é válido
    if (index >= 0 && index < mensagensLocais.length) {
        mensagensLocais[index].lida = true;
        localStorage.setItem('mensagens_app', JSON.stringify(mensagensLocais));
        renderizarTabela(mensagensLocais);
    }
}

function excluirMensagem(index) {
    var mensagensLocais = JSON.parse(localStorage.getItem('mensagens_app')) || [];
    // Verifica se o índice é válido
    if (index >= 0 && index < mensagensLocais.length) {
        mensagensLocais.splice(index, 1);
        localStorage.setItem('mensagens_app', JSON.stringify(mensagensLocais));
        renderizarTabela(mensagensLocais);
    }
}
