const servicosDisponiveis = [
    {id: 'alongamento_gel', nome: 'Alongamento em gel', valor: 150.00},
    {id: 'songamonga', nome: 'Esmaltação em gel', valor: 50.00}


];


const dadosAgendamento = {
    nome:'',
    servicoTexto:'',
    data:'',
    hora:''
}

const form = document.getElementById('agendamentoForm')
const inputCliente = document.getElementById('cliente')
const selectServico = document.getElementById('servico')
const inputData = document.getElementById('data')
const inputHora = document.getElementById('hora')

const etapa1 = document.getElementById('etapa1')
const etapa2 = document.getElementById('etapa2')
const btnProximo = document.getElementById('btnProximo')
const btnVoltar = document.getElementById('btnVoltar')

const msgPreview = document.getElementById('msgPreview')
const previewCard = document.getElementById('preview')

function carregarServicos(){
    selectServico.innerHTML = '<option value="" disabled selected>Escolha um serviço...</option>'

    servicosDisponiveis.forEach(servico =>{
        const option = document.createElement('option')
        option.value = servico.id
        option.textContent = `${servico.nome} - R$ ${servico.valor.toFixed(2)}`
        selectServico.appendChild(option)
    })
}

function atualizarPreview(){
    dadosAgendamento.nome = inputCliente.value.trim()
    dadosAgendamento.servicoTexto = selectServico.options[selectServico.selectedIndex]?.text || ''
    dadosAgendamento.data = inputData.value
    dadosAgendamento.hora = inputHora.value

    let dataFormatada = ''
    if(dadosAgendamento.data){
        dataFormatada = dadosAgendamento.data.split('-').reverse().join('/')
    }

    if(dadosAgendamento.nome || selectServico.value || dadosAgendamento.data || dadosAgendamento.hora){
        msgPreview.innerHTML = `
            <strong> Cliente:</strong> ${dadosAgendamento.nome || '...'}<br><br>
            <strong>Serviço:</strong> ${selectServico.value ? dadosAgendamento.servicoTexto : '...'}<br><br>
            <strong>Data:</strong> ${dataFormatada ||  '...'}<br><br>
            <strong>Horario:</strong> ${dadosAgendamento.hora || '...'}<br><br>

        `
        previewCard.style.borderLeft = "4px solid #28a745"
    } else {
        msgPreview.textContent = "Aguardando dados..."
        previewCard.style.borderLeft = 'none'
    }
}

inputCliente.addEventListener('input',atualizarPreview)
selectServico.addEventListener('change',atualizarPreview)
inputData.addEventListener('change',atualizarPreview)
inputHora.addEventListener('change',atualizarPreview)

btnProximo.addEventListener('click', ()=>{
    if(!inputCliente.value.trim() || !selectServico.value){
        alert("Por favor, preencha o nome e escolha o serviço antes de avançar")
        return
    }

    etapa1.style.display = 'none'
    etapa2.style.display = 'block'
})

btnVoltar.addEventListener('click',()=>{
    etapa2.style.display = 'none'
    etapa1.style.display = 'block'
})

form.addEventListener('submit',function(event){
    event.preventDefault()
    form.style.display = 'none'
    gerarArquivoJSON()
    const nomeServicoLimpo = dadosAgendamento.servicoTexto.split('-')[0].trim()
    const dataFormatadaFinal = dadosAgendamento.data.split('-').reverse().join('/')
    msgPreview.innerHTML = `
        <h3 style="color: #28a745;">Tudo certo!</h3>
        <p>E aí, <strong>${dadosAgendamento.nome}</strong>!
        Seu horário para <strong> ${nomeServicoLimpo}</strong>
        está garantido.</p>
        <hr style="margin: 10px 0; border:0; border-top:1px solid #ccc;">
        <p><strong>Quando:</strong> ${dataFormatadaFinal} ás ${dadosAgendamento.hora}</p>
        <p style="font-size: 0.9em; color: #666;"><em>O arquivo agendamento.json foi baixado!</em></p>
        <button id="btnNovo" style="margin-top:20px; padding:10px; width: 100%;">Agendar outro cliente</button>
    `
        const btnNovo = document.getElementById('btnNovo')
        
        btnNovo.addEventListener('click',()=>{
            form.reset()
            atualizarPreview()
            etapa2.style.display = 'none'
            etapa1.style.display = 'block'
            form.style.display = 'block'
            inputCliente.focus()
        })
})


function gerarArquivoJSON(){
    const dadosString = JSON.stringify(dadosAgendamento,null,2)
    const blob = new Blob([dadosString],{type:'application/json'})
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'agendamento.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}

carregarServicos()