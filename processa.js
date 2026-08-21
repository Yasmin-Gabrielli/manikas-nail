let listaDeAgendamentos = JSON.parse(localStorage.getItem('bd_agendamentos')) || [];

const inputUpload = document.getElementById('uploadJson');
const ulLista = document.getElementById('listaAgendamentos');

const telaPrincipal = document.getElementById('telaPrincipal');
const telaEdicao = document.getElementById('telaEdicao');
const formEdicao = document.getElementById('formEdicao');

function salvarNoBancoLocal() {
    localStorage.setItem('bd_agendamentos', JSON.stringify(listaDeAgendamentos));
}

inputUpload.addEventListener('change', function (event) {
    const arquivo = event.target.files[0];

    if (arquivo) {
        const leitor = new FileReader();
        
        leitor.onload = function (e) {
            try {
                const dadosImportados = JSON.parse(e.target.result);
                
                // Se o JSON for uma lista de agendamentos, junta com a atual; se for único, insere
                if (Array.isArray(dadosImportados)) {
                    listaDeAgendamentos.push(...dadosImportados);
                } else {
                    listaDeAgendamentos.push(dadosImportados);
                }

                salvarNoBancoLocal();
                renderizarLista();
                inputUpload.value = '';
                alert('Agendamento importado com sucesso!');
            } catch (error) {
                alert("Erro ao ler arquivo JSON.");
            }
        };

        // CORREÇÃO 1: Colocado dentro do bloco 'if(arquivo)' para efetivamente ler o arquivo
        leitor.readAsText(arquivo);
    }
});

function renderizarLista() {
    ulLista.innerHTML = '';

    if (listaDeAgendamentos.length === 0) {
        ulLista.innerHTML = '<li style="color:#666;">Nenhum agendamento carregado.</li>';
        return;
    }

    listaDeAgendamentos.forEach(agendamento => {
        // Trata a exibição da data caso venha no formato YYYY-MM-DD
        const dataFormatada = agendamento.data && agendamento.data.includes('-') 
            ? agendamento.data.split('-').reverse().join('/') 
            : agendamento.data;

        const li = document.createElement('li');
        
        // CORREÇÃO 5: Corrigido os erros de digitação CSS (background, font-size, #)
        li.style.background = "#f4f4f9";
        li.style.margin = "10px 0";
        li.style.padding = "15px";
        li.style.borderRadius = "8px";
        li.style.borderLeft = "4px solid #333";
        li.style.display = "flex";
        li.style.justifyContent = "space-between";
        li.style.alignItems = "center";
        
        li.innerHTML = `
            <div>
                <strong>${agendamento.nome || 'Sem nome'}</strong><br>
                <span style="color:#555; font-size: 0.9em;">${agendamento.servicoTexto || ''}</span><br>
                <small style="color:#666;">${dataFormatada || ''} às ${agendamento.hora || ''}</small>
            </div>
            <div style="display:flex; gap:8px;">
                <button class="btn-editar" style="cursor:pointer; background:#ffc107; border:none; padding: 5px 10px; border-radius:4px;">Editar</button>
                <button class="btn-excluir" style="cursor:pointer; background:#dc3545; color:white; border:none; padding: 5px 10px; border-radius:4px;">Deletar</button>
            </div>
        `;

        const btnEditar = li.querySelector('.btn-editar');
        // CORREÇÃO 2: Alterado de .btn-deletar para .btn-excluir para corresponder ao HTML da li
        const btnDeletar = li.querySelector('.btn-excluir');

        btnEditar.addEventListener('click', () => abrirEdicao(agendamento.id));
        btnDeletar.addEventListener('click', () => deletarAgendamento(agendamento.id));

        ulLista.appendChild(li);
    });
}

function deletarAgendamento(id) {
    if (confirm("Tem certeza que deseja deletar este agendamento?")) {
        listaDeAgendamentos = listaDeAgendamentos.filter(item => item.id !== id);
        salvarNoBancoLocal();
        renderizarLista();
    }
}

function abrirEdicao(id) {
    // Procura por ID comparando sem restrição de tipo estrita para evitar falhas entre String e Number
    const agendamento = listaDeAgendamentos.find(item => item.id == id);
    
    if (agendamento) {
        document.getElementById('edicaoId').value = agendamento.id;
        document.getElementById('editNome').value = agendamento.nome || '';
        document.getElementById('editData').value = agendamento.data || '';
        document.getElementById('editHora').value = agendamento.hora || '';

        telaPrincipal.style.display = 'none';
        telaEdicao.style.display = 'block';
    }
}

formEdicao.addEventListener('submit', function (event) {
    event.preventDefault();
    
    const idEditado = document.getElementById('edicaoId').value;

    // CORREÇÃO 3 e 4: Corrigido nome da variável para listaDeAgendamentos e alterada comparação de ID com '=='
    listaDeAgendamentos = listaDeAgendamentos.map(item => {
        if (item.id == idEditado) {
            return {
                ...item,
                nome: document.getElementById('editNome').value,
                data: document.getElementById('editData').value,
                hora: document.getElementById('editHora').value
            };
        }
        return item;
    });

    salvarNoBancoLocal();
    renderizarLista();
    telaEdicao.style.display = 'none';
    telaPrincipal.style.display = 'block';
});

document.getElementById('btnCancelarEdicao').addEventListener('click', () => {
    telaEdicao.style.display = 'none';
    telaPrincipal.style.display = 'block';
});

// Chamada inicial
renderizarLista();