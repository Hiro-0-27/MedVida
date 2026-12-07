/* =========================================
   MEDVIDA - NAVEGAÇÃO
========================================= */

const menuButtons = document.querySelectorAll("[data-page]");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("page-title");

function abrirPagina(nome) {
    pages.forEach(page => page.classList.remove("active"));
    menuButtons.forEach(button => button.classList.remove("active"));

    const pagina = document.getElementById(nome);

    if (!pagina) return;

    pagina.classList.add("active");

    pageTitle.textContent =
        pagina.querySelector("h2")?.textContent || "MedVida";

    document.querySelectorAll(`[data-page="${nome}"]`)
        .forEach(button => button.classList.add("active"));

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

menuButtons.forEach(button => {
    button.addEventListener("click", () => {
        abrirPagina(button.dataset.page);
    });
});


/* =========================================
   MEDVIDA - MODO CLARO E ESCURO
========================================= */

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

function atualizarTema() {
    const escuro = document.body.classList.contains("dark-mode");

    themeIcon.textContent = escuro ? "☀️" : "🌙";
    themeText.textContent = escuro ? "Modo claro" : "Modo escuro";
}

try {
    if (localStorage.getItem("medvida-theme") === "dark") {
        document.body.classList.add("dark-mode");
    }
} catch (erro) {
    console.warn("Não foi possível recuperar o tema salvo.");
}

atualizarTema();

themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const escuro = document.body.classList.contains("dark-mode");

    try {
        localStorage.setItem(
            "medvida-theme",
            escuro ? "dark" : "light"
        );
    } catch (erro) {
        console.warn("Não foi possível salvar a preferência de tema.");
    }

    atualizarTema();
});


/* =========================================
   MEDVIDA - CADASTRO DE PACIENTES
========================================= */

const patientForm = document.getElementById("patient-form");
const patientFormContainer = document.getElementById("patient-form-container");

const newPatientButton = document.getElementById("new-patient");
const closePatientButton = document.getElementById("close-patient-form");
const cancelPatientButton = document.getElementById("cancel-patient");

const patientList = document.getElementById("patient-list");
const patientSearch = document.getElementById("patient-search");
const patientCount = document.getElementById("patient-count");
const totalPacientes = document.getElementById("total-pacientes");

const STORAGE_KEY = "medvida-pacientes";

/* Recuperar cadastros */

let pacientes = [];

try {
    const dadosSalvos = localStorage.getItem(STORAGE_KEY);
    pacientes = dadosSalvos ? JSON.parse(dadosSalvos) : [];

    if (!Array.isArray(pacientes)) {
        pacientes = [];
    }
} catch (erro) {
    console.warn("Não foi possível recuperar os cadastros.");
    pacientes = [];
}

/* Salvar cadastros */

function salvarPacientes() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pacientes));
        return true;
    } catch (erro) {
        alert("Não foi possível salvar os dados neste navegador.");
        return false;
    }
}

/* Abrir formulário */

function abrirFormulario() {
    patientFormContainer.hidden = false;
    document.getElementById("patient-name").focus();

    patientFormContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

/* Fechar formulário */

function fecharFormulario() {
    patientFormContainer.hidden = true;
    patientForm.reset();
}

newPatientButton?.addEventListener("click", abrirFormulario);
closePatientButton?.addEventListener("click", fecharFormulario);
cancelPatientButton?.addEventListener("click", fecharFormulario);


/* =========================================
   SALVAR NOVO PACIENTE
========================================= */

patientForm?.addEventListener("submit", event => {
    event.preventDefault();

    const nome = document.getElementById("patient-name").value.trim();
    const nascimento = document.getElementById("patient-birth").value;

    if (!nome || !nascimento) {
        alert("Preencha o nome e a data de nascimento.");
        return;
    }

    if (nascimento > new Date().toISOString().slice(0, 10)) {
        alert("A data de nascimento não pode ser futura.");
        return;
    }

    const paciente = {
        id: Date.now().toString(),
        nome,
        cpf: document.getElementById("patient-cpf").value.trim(),
        nascimento,
        sexo: document.getElementById("patient-sex").value,
        telefone: document.getElementById("patient-phone").value.trim(),
        endereco: document.getElementById("patient-address").value.trim(),
        alergias: document.getElementById("patient-allergies").value.trim(),
        sintomas: document.getElementById("patient-symptoms").value.trim(),
        observacoes: document.getElementById("patient-notes").value.trim()
    };

    pacientes.push(paciente);

    if (!salvarPacientes()) {
        pacientes.pop();
        return;
    }

    patientForm.reset();
    patientFormContainer.hidden = true;

    renderizarPacientes();

    alert("Paciente cadastrado com sucesso!");

});


/* =========================================
   EXIBIR PACIENTES
========================================= */

function criarElemento(tag, texto, classe) {
    const elemento = document.createElement(tag);

    if (texto !== undefined) {
        elemento.textContent = texto;
    }

    if (classe) {
        elemento.className = classe;
    }

    return elemento;
}

function renderizarPacientes() {

    const pesquisa = patientSearch.value.trim().toLowerCase();

    const filtrados = pacientes.filter(paciente => {
        const nome = (paciente.nome || "").toLowerCase();
        const cpf = (paciente.cpf || "").toLowerCase();

        return nome.includes(pesquisa) || cpf.includes(pesquisa);
    });

    patientList.replaceChildren();

    patientCount.textContent =
        `${filtrados.length} de ${pacientes.length} registros`;

    totalPacientes.textContent = pacientes.length;

    if (filtrados.length === 0) {
        const vazio = criarElemento("div", undefined, "empty-state");

        vazio.appendChild(criarElemento("div", "👤"));
        vazio.appendChild(criarElemento(
            "h3",
            pesquisa ? "Nenhum resultado encontrado" : "Nenhum cadastro ainda"
        ));
        vazio.appendChild(criarElemento(
            "p",
            pesquisa
                ? "Tente pesquisar por outro nome ou CPF."
                : "Comece adicionando um paciente."
        ));

        patientList.appendChild(vazio);
        return;
    }

    filtrados.forEach(paciente => {

        const card = criarElemento("div", undefined, "patient-card");

        const avatar = criarElemento("div", "👤", "patient-avatar");

        const info = criarElemento("div", undefined, "patient-info");

        info.appendChild(criarElemento("strong", paciente.nome));

        info.appendChild(criarElemento(
            "span",
            `CPF: ${paciente.cpf || "Não informado"}`
        ));

        info.appendChild(criarElemento(
            "span",
            `Nascimento: ${formatarData(paciente.nascimento)}`
        ));

        const actions = criarElemento("div", undefined, "patient-actions");

        const detailsButton = criarElemento("button", "Ver detalhes");
        detailsButton.type = "button";

        const deleteButton = criarElemento("button", "Excluir");
        deleteButton.type = "button";

        const details = criarElemento(
            "div",
            undefined,
            "patient-details"
        );

        details.hidden = true;

        detailsButton.addEventListener("click", () => {
            details.hidden = !details.hidden;
            detailsButton.textContent =
                details.hidden ? "Ver detalhes" : "Ocultar detalhes";
        });

        deleteButton.addEventListener("click", () => {
            excluirPaciente(paciente.id);
        });

        const campos = [
            ["Telefone", paciente.telefone],
            ["Sexo", paciente.sexo],
            ["Endereço", paciente.endereco],
            ["Alergias", paciente.alergias],
            ["Sintomas", paciente.sintomas],
            ["Observações", paciente.observacoes]
        ];

        campos.forEach(([titulo, valor]) => {
            const paragrafo = document.createElement("p");
            const rotulo = document.createElement("strong");

            rotulo.textContent = `${titulo}: `;
            paragrafo.appendChild(rotulo);
            paragrafo.appendChild(
                document.createTextNode(valor || "Não informado")
            );

            details.appendChild(paragrafo);
        });

        actions.appendChild(detailsButton);
        actions.appendChild(deleteButton);

        card.appendChild(avatar);
        card.appendChild(info);
        card.appendChild(actions);
        card.appendChild(details);

        patientList.appendChild(card);
    });
}


/* =========================================
   FORMATAR DATA
========================================= */

function formatarData(data) {
    if (!data) return "Não informada";

    const partes = data.split("-");

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


/* =========================================
   EXCLUIR PACIENTE
========================================= */

function excluirPaciente(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir este cadastro?"
    );

    if (!confirmar) return;

    const listaAnterior = pacientes;

    pacientes = pacientes.filter(paciente => paciente.id !== id);

    if (!salvarPacientes()) {
        pacientes = listaAnterior;
        return;
    }

    renderizarPacientes();
}


/* =========================================
   PESQUISAR PACIENTES
========================================= */

patientSearch?.addEventListener("input", renderizarPacientes);


/* =========================================
   INICIALIZAÇÃO
========================================= */

renderizarPacientes();

/* =========================================
   MEDVIDA - MÓDULO DE TRIAGEM
========================================= */

const triagemForm = document.getElementById("triagem-form");
const triagemLista = document.getElementById("triagem-lista");
const triagemBusca = document.getElementById("triagem-busca");

const TRIAGEM_STORAGE_KEY = "medvida-triagens";

let triagens = [];

try {
    const dados = localStorage.getItem(TRIAGEM_STORAGE_KEY);
    triagens = dados ? JSON.parse(dados) : [];

    if (!Array.isArray(triagens)) {
        triagens = [];
    }
} catch (erro) {
    console.warn("Não foi possível recuperar as triagens.");
    triagens = [];
}


/* SALVAR TRIAGENS */

function salvarTriagens() {
    try {
        localStorage.setItem(
            TRIAGEM_STORAGE_KEY,
            JSON.stringify(triagens)
        );
        return true;
    } catch (erro) {
        alert("Não foi possível salvar a triagem.");
        return false;
    }
}


/* CADASTRAR TRIAGEM */

triagemForm?.addEventListener("submit", event => {
    event.preventDefault();

    const nome = document
        .getElementById("triagem-paciente")
        .value.trim();

    const pressao = document
        .getElementById("triagem-pressao")
        .value.trim();

    const temperatura = document
        .getElementById("triagem-temperatura")
        .value;

    const frequencia = document
        .getElementById("triagem-frequencia")
        .value;

    const saturacao = document
        .getElementById("triagem-saturacao")
        .value;

    const queixa = document
        .getElementById("triagem-queixa")
        .value.trim();

    const classificacao = document
        .getElementById("triagem-classificacao")
        .value;

    if (!nome || !queixa || !classificacao) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    if (
        (temperatura && Number(temperatura) <= 0) ||
        (frequencia && Number(frequencia) <= 0) ||
        (saturacao && (
            Number(saturacao) < 0 ||
            Number(saturacao) > 100
        ))
    ) {
        alert("Confira os valores dos sinais vitais.");
        return;
    }

    const novaTriagem = {
        id: Date.now().toString(),
        nome,
        pressao,
        temperatura,
        frequencia,
        saturacao,
        queixa,
        classificacao,
        data: new Date().toISOString()
    };

    triagens.unshift(novaTriagem);

    if (!salvarTriagens()) {
        triagens.shift();
        return;
    }

    triagemForm.reset();
    renderizarTriagens();

    alert("Triagem registrada com sucesso!");
});


/* EXIBIR TRIAGENS */

function renderizarTriagens() {

    if (!triagemLista) return;

    const pesquisa = triagemBusca?.value
        .trim()
        .toLowerCase() || "";

    const filtradas = triagens.filter(triagem =>
        (triagem.nome || "").toLowerCase().includes(pesquisa)
    );

    triagemLista.replaceChildren();

    if (filtradas.length === 0) {

        const vazio = criarElemento("div", undefined, "empty-state");

        vazio.appendChild(criarElemento("div", "📋"));

        vazio.appendChild(criarElemento(
            "h3",
            pesquisa
                ? "Nenhuma triagem encontrada"
                : "Nenhuma triagem registrada"
        ));

        vazio.appendChild(criarElemento(
            "p",
            "As triagens cadastradas aparecerão aqui."
        ));

        triagemLista.appendChild(vazio);
        return;
    }

    filtradas.forEach(triagem => {

        const card = criarElemento(
            "div",
            undefined,
            "triagem-registro"
        );

        const topo = criarElemento(
            "div",
            undefined,
            "triagem-registro-topo"
        );

        const informacoes = criarElemento(
            "div",
            undefined,
            "triagem-registro-info"
        );

        informacoes.appendChild(
            criarElemento("h3", triagem.nome)
        );

        informacoes.appendChild(
            criarElemento(
                "small",
                new Date(triagem.data).toLocaleString("pt-BR")
            )
        );

        const etiqueta = criarElemento(
            "span",
            triagem.classificacao,
            `triagem-etiqueta ${triagem.classificacao.toLowerCase()}`
        );

        topo.appendChild(informacoes);
        topo.appendChild(etiqueta);

        const queixa = document.createElement("p");
        queixa.className = "triagem-queixa";

        const rotulo = document.createElement("strong");
        rotulo.textContent = "Queixa: ";

        queixa.appendChild(rotulo);
        queixa.appendChild(
            document.createTextNode(triagem.queixa)
        );

        const sinais = criarElemento(
            "div",
            undefined,
            "triagem-sinais"
        );

        const campos = [
            ["Pressão", triagem.pressao],
            ["Temperatura", triagem.temperatura ? `${triagem.temperatura} °C` : ""],
            ["Frequência", triagem.frequencia ? `${triagem.frequencia} bpm` : ""],
            ["Saturação", triagem.saturacao ? `${triagem.saturacao}%` : ""]
        ];

        campos.forEach(([nome, valor]) => {
            if (valor) {
                sinais.appendChild(
                    criarElemento("span", `${nome}: ${valor}`)
                );
            }
        });

        const excluir = criarElemento(
            "button",
            "Excluir registro",
            "secondary-button triagem-excluir"
        );

        excluir.type = "button";

        excluir.addEventListener("click", () => {

            if (!confirm("Deseja excluir esta triagem?")) return;

            const anteriores = triagens;

            triagens = triagens.filter(
                item => item.id !== triagem.id
            );

            if (!salvarTriagens()) {
                triagens = anteriores;
                return;
            }

            renderizarTriagens();
        });

        card.appendChild(topo);
        card.appendChild(queixa);
        card.appendChild(sinais);
        card.appendChild(excluir);

        triagemLista.appendChild(card);
    });
}


/* PESQUISAR TRIAGENS */

triagemBusca?.addEventListener("input", renderizarTriagens);


/* INICIALIZAR TRIAGEM */

renderizarTriagens();


/* =========================================
   MEDVIDA - MÓDULO DE ATENDIMENTO
========================================= */

const atendimentoForm = document.getElementById("atendimento-form");
const atendimentoPaciente = document.getElementById("atendimento-paciente");
const atendimentoBusca = document.getElementById("atendimento-busca");
const atendimentoLista = document.getElementById("atendimento-lista");
const atendimentoContagem = document.getElementById("atendimento-contagem");

const ATENDIMENTO_STORAGE_KEY = "medvida-atendimentos";

let atendimentos = [];


/* RECUPERAR ATENDIMENTOS */

try {
    const dados = localStorage.getItem(ATENDIMENTO_STORAGE_KEY);
    atendimentos = dados ? JSON.parse(dados) : [];

    if (!Array.isArray(atendimentos)) {
        atendimentos = [];
    }
} catch (erro) {
    console.warn("Não foi possível recuperar os atendimentos.");
    atendimentos = [];
}


/* SALVAR ATENDIMENTOS */

function salvarAtendimentos() {
    try {
        localStorage.setItem(
            ATENDIMENTO_STORAGE_KEY,
            JSON.stringify(atendimentos)
        );

        return true;
    } catch (erro) {
        alert("Não foi possível salvar o atendimento.");
        return false;
    }
}


/* CARREGAR PACIENTES NO SELECT */

function atualizarPacientesAtendimento() {
    if (!atendimentoPaciente) return;

    const valorAtual = atendimentoPaciente.value;

    atendimentoPaciente.replaceChildren();

    const opcaoInicial = criarElemento(
        "option",
        "Selecione um paciente"
    );

    opcaoInicial.value = "";
    atendimentoPaciente.appendChild(opcaoInicial);

    pacientes.forEach(paciente => {
        const opcao = criarElemento(
            "option",
            paciente.nome
        );

        opcao.value = paciente.id;
        atendimentoPaciente.appendChild(opcao);
    });

    if (pacientes.some(p => p.id === valorAtual)) {
        atendimentoPaciente.value = valorAtual;
    }
}


/* REGISTRAR ATENDIMENTO */

atendimentoForm?.addEventListener("submit", event => {
    event.preventDefault();

    const pacienteId = atendimentoPaciente.value;

    const paciente = pacientes.find(
        item => item.id === pacienteId
    );

    const profissional = document
        .getElementById("atendimento-profissional")
        .value.trim();

    const tipo = document
        .getElementById("atendimento-tipo")
        .value;

    const relato = document
        .getElementById("atendimento-relato")
        .value.trim();

    const avaliacao = document
        .getElementById("atendimento-avaliacao")
        .value.trim();

    const conduta = document
        .getElementById("atendimento-conduta")
        .value.trim();

    const status = document
        .getElementById("atendimento-status")
        .value;

    if (!paciente) {
        alert("Selecione um paciente cadastrado.");
        return;
    }

    if (!profissional || !tipo || !relato) {
        alert("Preencha todos os campos obrigatórios.");
        return;
    }

    const novoAtendimento = {
        id: Date.now().toString(),
        pacienteId: paciente.id,
        pacienteNome: paciente.nome,
        profissional,
        tipo,
        relato,
        avaliacao,
        conduta,
        status,
        data: new Date().toISOString()
    };

    atendimentos.unshift(novoAtendimento);

    if (!salvarAtendimentos()) {
        atendimentos.shift();
        return;
    }

    atendimentoForm.reset();

    renderizarAtendimentos();

    alert("Atendimento registrado com sucesso!");
});


/* EXIBIR HISTÓRICO */

function renderizarAtendimentos() {
    if (!atendimentoLista) return;

    const pesquisa = atendimentoBusca?.value
        .trim()
        .toLowerCase() || "";

    const filtrados = atendimentos.filter(atendimento => {
        const nome = (
            atendimento.pacienteNome || ""
        ).toLowerCase();

        const profissional = (
            atendimento.profissional || ""
        ).toLowerCase();

        return nome.includes(pesquisa) ||
               profissional.includes(pesquisa);
    });

    atendimentoLista.replaceChildren();

    if (atendimentoContagem) {
        atendimentoContagem.textContent =
            `${filtrados.length} de ${atendimentos.length} registros`;
    }

    if (filtrados.length === 0) {
        const vazio = criarElemento(
            "div",
            undefined,
            "empty-state"
        );

        vazio.appendChild(criarElemento("div", "🩺"));

        vazio.appendChild(criarElemento(
            "h3",
            pesquisa
                ? "Nenhum atendimento encontrado"
                : "Nenhum atendimento registrado"
        ));

        vazio.appendChild(criarElemento(
            "p",
            pesquisa
                ? "Tente pesquisar por outro nome."
                : "Os atendimentos aparecerão aqui."
        ));

        atendimentoLista.appendChild(vazio);
        return;
    }

    filtrados.forEach(atendimento => {
        const card = criarElemento(
            "article",
            undefined,
            "atendimento-card"
        );

        const topo = criarElemento(
            "div",
            undefined,
            "atendimento-card-topo"
        );

        const informacoes = criarElemento(
            "div",
            undefined,
            "atendimento-card-info"
        );

        informacoes.appendChild(
            criarElemento("h3", atendimento.pacienteNome)
        );

        const data = new Date(atendimento.data);

        informacoes.appendChild(
            criarElemento(
                "small",
                Number.isNaN(data.getTime())
                    ? "Data não disponível"
                    : data.toLocaleString("pt-BR")
            )
        );

        const status = criarElemento(
            "span",
            atendimento.status,
            "atendimento-status " +
            (atendimento.status === "Concluído"
                ? "concluido"
                : "andamento")
        );

        topo.appendChild(informacoes);
        topo.appendChild(status);

        const detalhes = criarElemento(
            "div",
            undefined,
            "atendimento-detalhes"
        );

        const campos = [
            ["Profissional", atendimento.profissional],
            ["Tipo", atendimento.tipo],
            ["Relato", atendimento.relato],
            ["Avaliação", atendimento.avaliacao],
            ["Conduta", atendimento.conduta]
        ];

        campos.forEach(([titulo, valor]) => {
            if (!valor) return;

            const paragrafo = document.createElement("p");
            const rotulo = document.createElement("strong");

            rotulo.textContent = titulo + ": ";

            paragrafo.appendChild(rotulo);
            paragrafo.appendChild(
                document.createTextNode(valor)
            );

            detalhes.appendChild(paragrafo);
        });

        const acoes = criarElemento(
            "div",
            undefined,
            "atendimento-acoes"
        );

        const botaoStatus = criarElemento(
            "button",
            atendimento.status === "Concluído"
                ? "Reabrir atendimento"
                : "Concluir atendimento",
            "secondary-button"
        );

        botaoStatus.type = "button";

        botaoStatus.addEventListener("click", () => {
            const statusAnterior = atendimento.status;

            atendimento.status =
                statusAnterior === "Concluído"
                    ? "Em andamento"
                    : "Concluído";

            if (!salvarAtendimentos()) {
                atendimento.status = statusAnterior;
                return;
            }

            renderizarAtendimentos();
        });

        const botaoExcluir = criarElemento(
            "button",
            "Excluir registro",
            "secondary-button atendimento-excluir"
        );

        botaoExcluir.type = "button";

        botaoExcluir.addEventListener("click", () => {
            if (!confirm("Deseja excluir este atendimento?")) {
                return;
            }

            const listaAnterior = atendimentos;

            atendimentos = atendimentos.filter(
                item => item.id !== atendimento.id
            );

            if (!salvarAtendimentos()) {
                atendimentos = listaAnterior;
                return;
            }

            renderizarAtendimentos();
        });

        acoes.appendChild(botaoStatus);
        acoes.appendChild(botaoExcluir);

        card.appendChild(topo);
        card.appendChild(detalhes);
        card.appendChild(acoes);

        atendimentoLista.appendChild(card);
    });
}


/* PESQUISAR ATENDIMENTOS */

atendimentoBusca?.addEventListener(
    "input",
    renderizarAtendimentos
);


/* ATUALIZAR PACIENTES AO ABRIR A PÁGINA */

document.querySelectorAll(
    '[data-page="atendimento"]'
).forEach(botao => {
    botao.addEventListener(
        "click",
        atualizarPacientesAtendimento
    );
});


/* INICIALIZAR ATENDIMENTO */

atualizarPacientesAtendimento();
renderizarAtendimentos();

/* =========================================
   MEDVIDA - MÓDULO DE PRONTUÁRIOS
========================================= */

const prontuarioPaciente = document.getElementById("prontuario-paciente");
const prontuarioConteudo = document.getElementById("prontuario-conteudo");
const prontuarioVazio = document.getElementById("prontuario-vazio");
const prontuarioHistorico = document.getElementById("prontuario-historico");
const prontuarioForm = document.getElementById("prontuario-form");
const prontuarioTotal = document.getElementById("prontuario-total");

const PRONTUARIO_STORAGE_KEY = "medvida-prontuarios";

let evolucoesClinicas = [];


/* RECUPERAR EVOLUÇÕES */

try {
    const dados = localStorage.getItem(PRONTUARIO_STORAGE_KEY);

    evolucoesClinicas = dados ? JSON.parse(dados) : [];

    if (!Array.isArray(evolucoesClinicas)) {
        evolucoesClinicas = [];
    }
} catch (erro) {
    console.warn("Não foi possível recuperar os prontuários.");
    evolucoesClinicas = [];
}


/* SALVAR EVOLUÇÕES */

function salvarEvolucoesClinicas() {
    try {
        localStorage.setItem(
            PRONTUARIO_STORAGE_KEY,
            JSON.stringify(evolucoesClinicas)
        );

        return true;
    } catch (erro) {
        alert("Não foi possível salvar a evolução.");
        return false;
    }
}


/* ATUALIZAR LISTA DE PACIENTES */

function atualizarListaProntuarios() {
    if (!prontuarioPaciente) return;

    const valorAtual = prontuarioPaciente.value;

    prontuarioPaciente.replaceChildren();

    const opcaoInicial = criarElemento(
        "option",
        "Selecione um paciente"
    );

    opcaoInicial.value = "";
    prontuarioPaciente.appendChild(opcaoInicial);

    pacientes.forEach(paciente => {
        const opcao = criarElemento(
            "option",
            paciente.nome
        );

        opcao.value = paciente.id;
        prontuarioPaciente.appendChild(opcao);
    });

    if (pacientes.some(p => p.id === valorAtual)) {
        prontuarioPaciente.value = valorAtual;
    } else {
        prontuarioPaciente.value = "";
        exibirProntuarioVazio();
    }
}


/* EXIBIR ESTADO INICIAL */

function exibirProntuarioVazio() {
    if (prontuarioConteudo) {
        prontuarioConteudo.hidden = true;
    }

    if (prontuarioVazio) {
        prontuarioVazio.hidden = false;
    }
}


/* FORMATAR DATA E HORA */

function formatarDataProntuario(data) {
    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
        return "Data não disponível";
    }

    return dataConvertida.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


/* CARREGAR DADOS DO PACIENTE */

function carregarDadosProntuario(paciente) {
    document.getElementById("prontuario-nome").textContent =
        paciente.nome || "Nome não informado";

    const nascimento = paciente.nascimento
        ? formatarData(paciente.nascimento)
        : "Não informado";

    document.getElementById("prontuario-dados").textContent =
        `Nascimento: ${nascimento} | CPF: ${paciente.cpf || "Não informado"} | Telefone: ${paciente.telefone || "Não informado"}`;

    document.getElementById("prontuario-alergias").textContent =
        paciente.alergias || "Não informado";

    document.getElementById("prontuario-observacoes").textContent =
        paciente.observacoes || "Não informado";
}


/* MONTAR HISTÓRICO DO PACIENTE */

function obterHistoricoProntuario(paciente) {
    const historico = [];

    /* ATENDIMENTOS */

    atendimentos.forEach(atendimento => {
        const pertenceAoPaciente =
            atendimento.pacienteId === paciente.id ||
            (
                !atendimento.pacienteId &&
                atendimento.pacienteNome === paciente.nome
            );

        if (!pertenceAoPaciente) return;

        historico.push({
            id: atendimento.id,
            origem: "Atendimento",
            icone: "🩺",
            titulo: atendimento.tipo || "Atendimento",
            profissional: atendimento.profissional || "Não informado",
            descricao: atendimento.relato || "Sem relato registrado.",
            avaliacao: atendimento.avaliacao || "",
            conduta: atendimento.conduta || "",
            status: atendimento.status || "",
            data: atendimento.data
        });
    });

    /* TRIAGENS */

    triagens.forEach(triagem => {
        if (
            (triagem.nome || "").trim().toLowerCase() !==
            (paciente.nome || "").trim().toLowerCase()
        ) {
            return;
        }

        const sinais = [
            triagem.pressao ? `Pressão: ${triagem.pressao}` : "",
            triagem.temperatura ? `Temperatura: ${triagem.temperatura} °C` : "",
            triagem.frequencia ? `Frequência: ${triagem.frequencia} bpm` : "",
            triagem.saturacao ? `Saturação: ${triagem.saturacao}%` : ""
        ].filter(Boolean);

        historico.push({
            id: triagem.id,
            origem: "Triagem",
            icone: "❤️",
            titulo: `Triagem - ${triagem.classificacao || "Sem classificação"}`,
            profissional: "",
            descricao: triagem.queixa || "Sem queixa registrada.",
            avaliacao: sinais.join(" | "),
            conduta: "",
            status: "",
            data: triagem.data
        });
    });

    /* EVOLUÇÕES CLÍNICAS */

    evolucoesClinicas.forEach(evolucao => {
        if (evolucao.pacienteId !== paciente.id) return;

        historico.push({
            id: evolucao.id,
            origem: "Evolução",
            icone: "📝",
            titulo: evolucao.tipo || "Evolução clínica",
            profissional: evolucao.profissional || "Não informado",
            descricao: evolucao.descricao || "",
            avaliacao: "",
            conduta: "",
            status: "",
            data: evolucao.data
        });
    });

    /* ORDENAR DO MAIS RECENTE PARA O MAIS ANTIGO */

    historico.sort((a, b) => {
        return new Date(b.data).getTime() -
               new Date(a.data).getTime();
    });

    return historico;
}


/* EXIBIR HISTÓRICO */

function renderizarHistoricoProntuario(paciente) {
    if (!prontuarioHistorico) return;

    const historico = obterHistoricoProntuario(paciente);

    prontuarioHistorico.replaceChildren();

    prontuarioTotal.textContent =
        `${historico.length} registros`;

    if (historico.length === 0) {
        const vazio = criarElemento(
            "div",
            undefined,
            "empty-state"
        );

        vazio.appendChild(criarElemento("div", "📂"));

        vazio.appendChild(criarElemento(
            "h3",
            "Nenhum histórico encontrado"
        ));

        vazio.appendChild(criarElemento(
            "p",
            "Os atendimentos, triagens e evoluções aparecerão aqui."
        ));

        prontuarioHistorico.appendChild(vazio);
        return;
    }

    historico.forEach(registro => {
        const card = criarElemento(
            "article",
            undefined,
            "prontuario-registro"
        );

        const topo = criarElemento(
            "div",
            undefined,
            "prontuario-registro-topo"
        );

        const tituloArea = criarElemento(
            "div",
            undefined,
            "prontuario-registro-titulo"
        );

        tituloArea.appendChild(
            criarElemento(
                "span",
                registro.icone,
                "prontuario-registro-icone"
            )
        );

        const tituloTexto = criarElemento(
            "div",
            undefined,
            "prontuario-registro-texto"
        );

        tituloTexto.appendChild(
            criarElemento("h3", registro.titulo)
        );

        tituloTexto.appendChild(
            criarElemento("small", registro.origem)
        );

        tituloArea.appendChild(tituloTexto);

        topo.appendChild(tituloArea);

        topo.appendChild(
            criarElemento(
                "time",
                formatarDataProntuario(registro.data)
            )
        );

        card.appendChild(topo);

        if (registro.profissional) {
            const profissional = criarElemento("p");

            const rotulo = criarElemento(
                "strong",
                "Profissional: "
            );

            profissional.appendChild(rotulo);
            profissional.appendChild(
                document.createTextNode(registro.profissional)
            );

            card.appendChild(profissional);
        }

        const descricao = criarElemento("p");

        const rotuloDescricao = criarElemento(
            "strong",
            "Registro: "
        );

        descricao.appendChild(rotuloDescricao);
        descricao.appendChild(
            document.createTextNode(registro.descricao)
        );

        card.appendChild(descricao);

        if (registro.avaliacao) {
            const avaliacao = criarElemento("p");

            avaliacao.appendChild(
                criarElemento("strong", "Avaliação / sinais: ")
            );

            avaliacao.appendChild(
                document.createTextNode(registro.avaliacao)
            );

            card.appendChild(avaliacao);
        }

        if (registro.conduta) {
            const conduta = criarElemento("p");

            conduta.appendChild(
                criarElemento("strong", "Conduta: ")
            );

            conduta.appendChild(
                document.createTextNode(registro.conduta)
            );

            card.appendChild(conduta);
        }

        if (registro.status) {
            card.appendChild(
                criarElemento(
                    "span",
                    registro.status,
                    "prontuario-registro-status"
                )
            );
        }

        /* EXCLUIR SOMENTE EVOLUÇÕES CRIADAS NO PRONTUÁRIO */

        if (registro.origem === "Evolução") {
            const botaoExcluir = criarElemento(
                "button",
                "Excluir evolução",
                "secondary-button prontuario-excluir"
            );

            botaoExcluir.type = "button";

            botaoExcluir.addEventListener("click", () => {
                const confirmar = confirm(
                    "Deseja excluir esta evolução?"
                );

                if (!confirmar) return;

                const listaAnterior = evolucoesClinicas;

                evolucoesClinicas = evolucoesClinicas.filter(
                    item => item.id !== registro.id
                );

                if (!salvarEvolucoesClinicas()) {
                    evolucoesClinicas = listaAnterior;
                    return;
                }

                renderizarProntuarioAtual();
            });

            card.appendChild(botaoExcluir);
        }

        prontuarioHistorico.appendChild(card);
    });
}


/* RENDERIZAR PRONTUÁRIO SELECIONADO */

function renderizarProntuarioAtual() {
    if (!prontuarioPaciente) return;

    const paciente = pacientes.find(
        item => item.id === prontuarioPaciente.value
    );

    if (!paciente) {
        exibirProntuarioVazio();
        return;
    }

    prontuarioVazio.hidden = true;
    prontuarioConteudo.hidden = false;

    carregarDadosProntuario(paciente);
    renderizarHistoricoProntuario(paciente);
}


/* SELECIONAR PACIENTE */

prontuarioPaciente?.addEventListener(
    "change",
    renderizarProntuarioAtual
);


/* SALVAR NOVA EVOLUÇÃO */

prontuarioForm?.addEventListener("submit", event => {
    event.preventDefault();

    const paciente = pacientes.find(
        item => item.id === prontuarioPaciente.value
    );

    if (!paciente) {
        alert("Selecione um paciente.");
        return;
    }

    const profissional = document
        .getElementById("prontuario-profissional")
        .value.trim();

    const tipo = document
        .getElementById("prontuario-tipo")
        .value;

    const descricao = document
        .getElementById("prontuario-descricao")
        .value.trim();

    if (!profissional || !tipo || !descricao) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    const novaEvolucao = {
        id: Date.now().toString(),
        pacienteId: paciente.id,
        pacienteNome: paciente.nome,
        profissional,
        tipo,
        descricao,
        data: new Date().toISOString()
    };

    evolucoesClinicas.unshift(novaEvolucao);

    if (!salvarEvolucoesClinicas()) {
        evolucoesClinicas.shift();
        return;
    }

    prontuarioForm.reset();

    renderizarProntuarioAtual();

    alert("Evolução registrada com sucesso!");
});


/* ATUALIZAR AO ABRIR A PÁGINA */

document.querySelectorAll(
    '[data-page="prontuarios"]'
).forEach(botao => {
    botao.addEventListener("click", () => {
        atualizarListaProntuarios();
        renderizarProntuarioAtual();
    });
});


/* INICIALIZAR PRONTUÁRIOS */

atualizarListaProntuarios();
exibirProntuarioVazio();

/* =========================================
   MEDVIDA - MÓDULO DE RECEITAS
========================================= */

const receitaForm = document.getElementById("receita-form");
const receitaPaciente = document.getElementById("receita-paciente");
const receitaItensContainer = document.getElementById("receita-itens");
const receitaLista = document.getElementById("receita-lista");
const receitaBusca = document.getElementById("receita-busca");
const receitaContagem = document.getElementById("receita-contagem");
const receitaImpressao = document.getElementById("receita-impressao");

const RECEITA_STORAGE_KEY = "medvida-receitas";

let receitas = [];
let itensReceitaTemporarios = [];

/* RECUPERAR RECEITAS */

try {
    const dados = localStorage.getItem(RECEITA_STORAGE_KEY);
    receitas = dados ? JSON.parse(dados) : [];

    if (!Array.isArray(receitas)) {
        receitas = [];
    }
} catch (erro) {
    console.warn("Não foi possível recuperar as receitas.");
    receitas = [];
}

/* SALVAR RECEITAS */

function salvarReceitas() {
    try {
        localStorage.setItem(
            RECEITA_STORAGE_KEY,
            JSON.stringify(receitas)
        );
        return true;
    } catch (erro) {
        alert("Não foi possível salvar a receita.");
        return false;
    }
}

/* ATUALIZAR PACIENTES */

function atualizarPacientesReceita() {
    if (!receitaPaciente) return;

    const valorAtual = receitaPaciente.value;

    receitaPaciente.replaceChildren();

    const opcaoInicial = criarElemento(
        "option",
        "Selecione um paciente"
    );

    opcaoInicial.value = "";
    receitaPaciente.appendChild(opcaoInicial);

    pacientes.forEach(paciente => {
        const opcao = criarElemento("option", paciente.nome);
        opcao.value = paciente.id;
        receitaPaciente.appendChild(opcao);
    });

    if (pacientes.some(p => String(p.id) === String(valorAtual))) {
        receitaPaciente.value = valorAtual;
    }
}

/* ADICIONAR MEDICAMENTO TEMPORÁRIO */

function adicionarMedicamentoReceita() {
    const nome = document
        .getElementById("receita-medicamento").value.trim();

    const dosagem = document
        .getElementById("receita-dosagem").value.trim();

    const frequencia = document
        .getElementById("receita-frequencia").value.trim();

    const duracao = document
        .getElementById("receita-duracao").value.trim();

    const quantidade = document
        .getElementById("receita-quantidade").value.trim();

    if (!nome || !dosagem || !frequencia || !duracao) {
        alert("Preencha nome, dosagem, frequência e duração.");
        return;
    }

    itensReceitaTemporarios.push({
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        nome,
        dosagem,
        frequencia,
        duracao,
        quantidade
    });

    document.getElementById("receita-medicamento").value = "";
    document.getElementById("receita-dosagem").value = "";
    document.getElementById("receita-frequencia").value = "";
    document.getElementById("receita-duracao").value = "";
    document.getElementById("receita-quantidade").value = "";

    renderizarItensReceita();
}

/* MOSTRAR MEDICAMENTOS ADICIONADOS */

function renderizarItensReceita() {
    receitaItensContainer.replaceChildren();

    if (itensReceitaTemporarios.length === 0) {
        receitaItensContainer.appendChild(
            criarElemento(
                "p",
                "Nenhum medicamento adicionado.",
                "receita-sem-itens"
            )
        );
        return;
    }

    itensReceitaTemporarios.forEach((item, indice) => {
        const card = criarElemento(
            "div",
            undefined,
            "receita-item-card"
        );

        const informacoes = criarElemento(
            "div",
            undefined,
            "receita-item-informacoes"
        );

        informacoes.appendChild(
            criarElemento("strong", item.nome)
        );

        informacoes.appendChild(
            criarElemento(
                "p",
                `Dosagem: ${item.dosagem}`
            )
        );

        informacoes.appendChild(
            criarElemento(
                "p",
                `Frequência: ${item.frequencia}`
            )
        );

        informacoes.appendChild(
            criarElemento(
                "p",
                `Duração: ${item.duracao}`
            )
        );

        if (item.quantidade) {
            informacoes.appendChild(
                criarElemento(
                    "p",
                    `Quantidade: ${item.quantidade}`
                )
            );
        }

        const botaoRemover = criarElemento(
            "button",
            "Remover",
            "receita-remover-item"
        );

        botaoRemover.type = "button";

        botaoRemover.addEventListener("click", () => {
            itensReceitaTemporarios.splice(indice, 1);
            renderizarItensReceita();
        });

        card.appendChild(informacoes);
        card.appendChild(botaoRemover);

        receitaItensContainer.appendChild(card);
    });
}

/* SALVAR NOVA RECEITA */

receitaForm?.addEventListener("submit", event => {
    event.preventDefault();

    const paciente = pacientes.find(
        item => String(item.id) === String(receitaPaciente.value)
    );

    if (!paciente) {
        alert("Selecione um paciente cadastrado.");
        return;
    }

    if (itensReceitaTemporarios.length === 0) {
        alert("Adicione pelo menos um medicamento.");
        return;
    }

    const profissional = document
        .getElementById("receita-profissional").value.trim();

    const registro = document
        .getElementById("receita-registro").value.trim();

    const tipo = document
        .getElementById("receita-tipo").value;

    const orientacoes = document
        .getElementById("receita-orientacoes").value.trim();

    if (!profissional || !tipo) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    const novaReceita = {
        id: Date.now().toString(),
        pacienteId: paciente.id,
        pacienteNome: paciente.nome,
        profissional,
        registro,
        tipo,
        medicamentos: itensReceitaTemporarios.map(item => ({ ...item })),
        orientacoes,
        data: new Date().toISOString()
    };

    receitas.unshift(novaReceita);

    if (!salvarReceitas()) {
        receitas.shift();
        return;
    }

    receitaForm.reset();
    itensReceitaTemporarios = [];

    renderizarItensReceita();
    renderizarReceitas();

    alert("Receita salva com sucesso!");
});

/* FORMATAR DATA */

function formatarDataReceita(data) {
    const convertida = new Date(data);

    if (Number.isNaN(convertida.getTime())) {
        return "Data não disponível";
    }

    return convertida.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

/* RENDERIZAR HISTÓRICO */

function renderizarReceitas() {
    if (!receitaLista) return;

    const termo = receitaBusca.value.trim().toLowerCase();

    const filtradas = receitas.filter(receita => {
        const paciente = (receita.pacienteNome || "").toLowerCase();

        const medicamentos = (receita.medicamentos || [])
            .map(item => item.nome || "")
            .join(" ")
            .toLowerCase();

        return paciente.includes(termo) ||
               medicamentos.includes(termo);
    });

    receitaLista.replaceChildren();

    receitaContagem.textContent =
        `${receitas.length} ${receitas.length === 1 ? "receita" : "receitas"}`;

    if (filtradas.length === 0) {
        const vazio = criarElemento(
            "div",
            undefined,
            "empty-state"
        );

        vazio.appendChild(criarElemento("div", "💊"));

        vazio.appendChild(
            criarElemento("h3", "Nenhuma receita encontrada")
        );

        vazio.appendChild(
            criarElemento(
                "p",
                termo
                    ? "Tente pesquisar por outro nome."
                    : "As receitas cadastradas aparecerão aqui."
            )
        );

        receitaLista.appendChild(vazio);
        return;
    }

    filtradas.forEach(receita => {
        const card = criarElemento(
            "article",
            undefined,
            "receita-card"
        );

        const topo = criarElemento(
            "div",
            undefined,
            "receita-card-topo"
        );

        const identificacao = criarElemento("div");

        identificacao.appendChild(
            criarElemento("h3", receita.pacienteNome)
        );

        identificacao.appendChild(
            criarElemento("span", receita.tipo, "receita-tipo")
        );

        topo.appendChild(identificacao);

        topo.appendChild(
            criarElemento(
                "time",
                formatarDataReceita(receita.data)
            )
        );

        card.appendChild(topo);

        card.appendChild(
            criarElemento(
                "p",
                `Profissional: ${receita.profissional}`
            )
        );

        if (receita.registro) {
            card.appendChild(
                criarElemento(
                    "p",
                    `Registro profissional: ${receita.registro}`
                )
            );
        }

        card.appendChild(
            criarElemento(
                "strong",
                "Medicamentos"
            )
        );

        (receita.medicamentos || []).forEach(item => {
            const medicamento = criarElemento(
                "div",
                undefined,
                "receita-historico-item"
            );

            medicamento.appendChild(
                criarElemento("strong", item.nome)
            );

            medicamento.appendChild(
                criarElemento(
                    "p",
                    `Dosagem: ${item.dosagem} | Frequência: ${item.frequencia}`
                )
            );

            medicamento.appendChild(
                criarElemento("p", `Duração: ${item.duracao}`)
            );

            if (item.quantidade) {
                medicamento.appendChild(
                    criarElemento("p", `Quantidade: ${item.quantidade}`)
                );
            }

            card.appendChild(medicamento);
        });

        if (receita.orientacoes) {
            card.appendChild(
                criarElemento(
                    "p",
                    `Orientações: ${receita.orientacoes}`
                )
            );
        }

        const acoes = criarElemento(
            "div",
            undefined,
            "receita-acoes"
        );

        const botaoImprimir = criarElemento(
            "button",
            "🖨 Imprimir",
            "primary-button"
        );

        botaoImprimir.type = "button";

        botaoImprimir.addEventListener("click", () => {
            imprimirReceita(receita.id);
        });

        const botaoExcluir = criarElemento(
            "button",
            "Excluir",
            "secondary-button"
        );

        botaoExcluir.type = "button";

        botaoExcluir.addEventListener("click", () => {
            const confirmar = confirm(
                "Deseja excluir esta receita?"
            );

            if (!confirmar) return;

            const listaAnterior = receitas;

            receitas = receitas.filter(
                item => item.id !== receita.id
            );

            if (!salvarReceitas()) {
                receitas = listaAnterior;
                return;
            }

            renderizarReceitas();
        });

        acoes.appendChild(botaoImprimir);
        acoes.appendChild(botaoExcluir);

        card.appendChild(acoes);
        receitaLista.appendChild(card);
    });
}

/* CRIAR DOCUMENTO PARA IMPRESSÃO */

function imprimirReceita(id) {
    const receita = receitas.find(item => item.id === id);

    if (!receita) return;

    const paciente = pacientes.find(
        item => String(item.id) === String(receita.pacienteId)
    );

    receitaImpressao.replaceChildren();

    const titulo = criarElemento("h1", "MedVida");
    const subtitulo = criarElemento("h2", "Receita");
    const linha = criarElemento("hr");

    receitaImpressao.appendChild(titulo);
    receitaImpressao.appendChild(subtitulo);
    receitaImpressao.appendChild(linha);

    receitaImpressao.appendChild(
        criarElemento("p", `Paciente: ${receita.pacienteNome}`)
    );

    if (paciente?.cpf) {
        receitaImpressao.appendChild(
            criarElemento("p", `CPF: ${paciente.cpf}`)
        );
    }

    receitaImpressao.appendChild(
        criarElemento("p", `Tipo: ${receita.tipo}`)
    );

    receitaImpressao.appendChild(
        criarElemento("p", `Data: ${formatarDataReceita(receita.data)}`)
    );

    receitaImpressao.appendChild(
        criarElemento("h3", "Medicamentos")
    );

    (receita.medicamentos || []).forEach((item, indice) => {
        const bloco = criarElemento("div");

        bloco.appendChild(
            criarElemento("strong", `${indice + 1}. ${item.nome}`)
        );

        bloco.appendChild(
            criarElemento("p", `Dosagem: ${item.dosagem}`)
        );

        bloco.appendChild(
            criarElemento("p", `Frequência: ${item.frequencia}`)
        );

        bloco.appendChild(
            criarElemento("p", `Duração: ${item.duracao}`)
        );

        if (item.quantidade) {
            bloco.appendChild(
                criarElemento("p", `Quantidade: ${item.quantidade}`)
            );
        }

        receitaImpressao.appendChild(bloco);
    });

    if (receita.orientacoes) {
        receitaImpressao.appendChild(
            criarElemento("h3", "Orientações")
        );

        receitaImpressao.appendChild(
            criarElemento("p", receita.orientacoes)
        );
    }

    receitaImpressao.appendChild(
        criarElemento("hr")
    );

    receitaImpressao.appendChild(
        criarElemento(
            "p",
            `Profissional responsável: ${receita.profissional}`
        )
    );

    if (receita.registro) {
        receitaImpressao.appendChild(
            criarElemento(
                "p",
                `Registro profissional: ${receita.registro}`
            )
        );
    }

    const assinatura = criarElemento(
        "div",
        undefined,
        "receita-assinatura"
    );

    assinatura.appendChild(
        criarElemento("p", "________________________________")
    );

    assinatura.appendChild(
        criarElemento("p", "Assinatura do profissional")
    );

    receitaImpressao.appendChild(assinatura);

    receitaImpressao.hidden = false;

    window.print();
}

/* OCULTAR ÁREA DE IMPRESSÃO APÓS IMPRIMIR */

window.addEventListener("afterprint", () => {
    receitaImpressao.hidden = true;
});

/* PESQUISA */

receitaBusca?.addEventListener("input", renderizarReceitas);

/* BOTÃO ADICIONAR MEDICAMENTO */

document.getElementById("receita-adicionar-item")
    ?.addEventListener("click", adicionarMedicamentoReceita);

/* ATUALIZAR AO ABRIR A PÁGINA */

document.querySelectorAll('[data-page="receitas"]')
    .forEach(botao => {
        botao.addEventListener("click", () => {
            atualizarPacientesReceita();
            renderizarReceitas();
        });
    });

/* INICIALIZAÇÃO */

atualizarPacientesReceita();
renderizarItensReceita();
renderizarReceitas();

/* =========================================
   MEDVIDA - MÓDULO DE FAVORITOS
========================================= */

const favoritosForm = document.getElementById("favoritos-form");
const favoritosLista = document.getElementById("favoritos-lista");
const favoritosBusca = document.getElementById("favoritos-busca");
const favoritosFiltro = document.getElementById("favoritos-filtro");
const favoritoPaciente = document.getElementById("favorito-paciente");

const FAVORITOS_STORAGE_KEY = "medvida-favoritos";

let favoritos = [];

/* RECUPERAR DADOS */

try {
    const dados = localStorage.getItem(FAVORITOS_STORAGE_KEY);
    favoritos = dados ? JSON.parse(dados) : [];

    if (!Array.isArray(favoritos)) {
        favoritos = [];
    }
} catch (erro) {
    console.warn("Não foi possível recuperar os favoritos.");
    favoritos = [];
}

/* SALVAR DADOS */

function salvarFavoritos() {
    try {
        localStorage.setItem(
            FAVORITOS_STORAGE_KEY,
            JSON.stringify(favoritos)
        );
        return true;
    } catch (erro) {
        alert("Não foi possível salvar o registro.");
        return false;
    }
}

/* ATUALIZAR PACIENTES */

function atualizarPacientesFavoritos() {
    if (!favoritoPaciente) return;

    const valorAtual = favoritoPaciente.value;

    favoritoPaciente.replaceChildren();

    const opcaoInicial = criarElemento(
        "option",
        "Nenhum paciente"
    );

    opcaoInicial.value = "";
    favoritoPaciente.appendChild(opcaoInicial);

    pacientes.forEach(paciente => {
        const opcao = criarElemento("option", paciente.nome);
        opcao.value = paciente.id;
        favoritoPaciente.appendChild(opcao);
    });

    if (pacientes.some(
        p => String(p.id) === String(valorAtual)
    )) {
        favoritoPaciente.value = valorAtual;
    }
}

/* FORMATAR DATA */

function formatarDataFavorito(data) {
    if (!data) return "Sem data definida";

    const partes = data.split("-");

    if (partes.length !== 3) return "Data inválida";

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

/* ATUALIZAR CONTADORES */

function atualizarResumoFavoritos() {
    const total = favoritos.length;

    const concluidos = favoritos.filter(
        item => item.concluido
    ).length;

    const pendentes = total - concluidos;

    document.getElementById("favoritos-total").textContent = total;

    document.getElementById("favoritos-pendentes").textContent =
        pendentes;

    document.getElementById("favoritos-concluidos").textContent =
        concluidos;
}

/* SALVAR NOVO REGISTRO */

favoritosForm?.addEventListener("submit", event => {
    event.preventDefault();

    const titulo = document
        .getElementById("favorito-titulo")
        .value.trim();

    const categoria = document
        .getElementById("favorito-categoria")
        .value;

    const prioridade = document
        .getElementById("favorito-prioridade")
        .value;

    const pacienteId = favoritoPaciente.value;

    const paciente = pacientes.find(
        p => String(p.id) === String(pacienteId)
    );

    const data = document
        .getElementById("favorito-data")
        .value;

    const descricao = document
        .getElementById("favorito-descricao")
        .value.trim();

    if (!titulo || !categoria || !prioridade || !descricao) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    if (pacienteId && !paciente) {
        alert("O paciente selecionado não foi encontrado.");
        return;
    }

    const novoFavorito = {
        id: Date.now().toString(),
        titulo,
        categoria,
        prioridade,
        pacienteId: paciente ? paciente.id : "",
        pacienteNome: paciente ? paciente.nome : "",
        data,
        descricao,
        concluido: false,
        criadoEm: new Date().toISOString()
    };

    favoritos.unshift(novoFavorito);

    if (!salvarFavoritos()) {
        favoritos.shift();
        return;
    }

    favoritosForm.reset();

    document.getElementById("favorito-prioridade").value = "Média";

    renderizarFavoritos();

    alert("Informação salva nos favoritos!");
});

/* ALTERAR SITUAÇÃO */

function alterarSituacaoFavorito(id) {
    const item = favoritos.find(
        favorito => favorito.id === id
    );

    if (!item) return;

    const situacaoAnterior = item.concluido;

    item.concluido = !item.concluido;

    if (!salvarFavoritos()) {
        item.concluido = situacaoAnterior;
        return;
    }

    renderizarFavoritos();
}

/* EXCLUIR REGISTRO */

function excluirFavorito(id) {
    const confirmar = confirm(
        "Deseja excluir este registro dos favoritos?"
    );

    if (!confirmar) return;

    const listaAnterior = favoritos;

    favoritos = favoritos.filter(
        item => item.id !== id
    );

    if (!salvarFavoritos()) {
        favoritos = listaAnterior;
        return;
    }

    renderizarFavoritos();
}

/* EDITAR REGISTRO */

function editarFavorito(id) {
    const item = favoritos.find(
        favorito => favorito.id === id
    );

    if (!item) return;

    const novoTitulo = prompt(
        "Editar título:",
        item.titulo
    );

    if (novoTitulo === null) return;

    if (!novoTitulo.trim()) {
        alert("O título não pode ficar vazio.");
        return;
    }

    const novaDescricao = prompt(
        "Editar descrição:",
        item.descricao
    );

    if (novaDescricao === null) return;

    if (!novaDescricao.trim()) {
        alert("A descrição não pode ficar vazia.");
        return;
    }

    const tituloAnterior = item.titulo;
    const descricaoAnterior = item.descricao;

    item.titulo = novoTitulo.trim();
    item.descricao = novaDescricao.trim();

    if (!salvarFavoritos()) {
        item.titulo = tituloAnterior;
        item.descricao = descricaoAnterior;
        return;
    }

    renderizarFavoritos();
}

/* RENDERIZAR LISTA */

function renderizarFavoritos() {
    if (!favoritosLista) return;

    const termo = favoritosBusca.value.trim().toLowerCase();
    const filtro = favoritosFiltro.value;

    const filtrados = favoritos.filter(item => {

        const texto = [
            item.titulo,
            item.descricao,
            item.categoria,
            item.pacienteNome
        ].join(" ").toLowerCase();

        const correspondeBusca = texto.includes(termo);

        let correspondeFiltro = true;

        if (filtro === "Pendentes") {
            correspondeFiltro = !item.concluido;
        } else if (filtro === "Concluídos") {
            correspondeFiltro = item.concluido;
        } else if (filtro === "Alta") {
            correspondeFiltro = item.prioridade === "Alta";
        }

        return correspondeBusca && correspondeFiltro;
    });

    favoritosLista.replaceChildren();

    atualizarResumoFavoritos();

    if (filtrados.length === 0) {
        const vazio = criarElemento(
            "div",
            undefined,
            "empty-state"
        );

        vazio.appendChild(criarElemento("div", "⭐"));

        vazio.appendChild(
            criarElemento("h3", "Nenhum registro encontrado")
        );

        vazio.appendChild(
            criarElemento(
                "p",
                "Salve uma informação importante para encontrá-la aqui depois."
            )
        );

        favoritosLista.appendChild(vazio);
        return;
    }

    filtrados.forEach(item => {

        const card = criarElemento(
            "article",
            undefined,
            "favorito-card"
        );

        if (item.concluido) {
            card.classList.add("favorito-concluido");
        }

        const topo = criarElemento(
            "div",
            undefined,
            "favorito-card-topo"
        );

        const identificacao = criarElemento("div");

        identificacao.appendChild(
            criarElemento("h3", item.titulo)
        );

        identificacao.appendChild(
            criarElemento(
                "span",
                item.categoria,
                "favorito-categoria"
            )
        );

        topo.appendChild(identificacao);

        const prioridade = criarElemento(
            "span",
            `Prioridade ${item.prioridade}`,
            `favorito-prioridade prioridade-${item.prioridade.toLowerCase()}`
        );

        topo.appendChild(prioridade);
        card.appendChild(topo);

        card.appendChild(
            criarElemento("p", item.descricao, "favorito-descricao")
        );

        if (item.pacienteNome) {
            card.appendChild(
                criarElemento(
                    "p",
                    `👤 Paciente: ${item.pacienteNome}`
                )
            );
        }

        if (item.data) {
            card.appendChild(
                criarElemento(
                    "p",
                    `📅 Lembrete: ${formatarDataFavorito(item.data)}`
                )
            );
        }

        const situacao = criarElemento(
            "span",
            item.concluido ? "Concluído" : "Pendente",
            "favorito-situacao"
        );

        card.appendChild(situacao);

        const acoes = criarElemento(
            "div",
            undefined,
            "favorito-acoes"
        );

        const botaoSituacao = criarElemento(
            "button",
            item.concluido
                ? "Reabrir"
                : "Marcar como concluído",
            "secondary-button"
        );

        botaoSituacao.type = "button";

        botaoSituacao.addEventListener("click", () => {
            alterarSituacaoFavorito(item.id);
        });

        const botaoEditar = criarElemento(
            "button",
            "Editar",
            "secondary-button"
        );

        botaoEditar.type = "button";

        botaoEditar.addEventListener("click", () => {
            editarFavorito(item.id);
        });

        const botaoExcluir = criarElemento(
            "button",
            "Excluir",
            "secondary-button favorito-botao-excluir"
        );

        botaoExcluir.type = "button";

        botaoExcluir.addEventListener("click", () => {
            excluirFavorito(item.id);
        });

        acoes.appendChild(botaoSituacao);
        acoes.appendChild(botaoEditar);
        acoes.appendChild(botaoExcluir);

        card.appendChild(acoes);

        favoritosLista.appendChild(card);
    });
}

/* PESQUISA E FILTROS */

favoritosBusca?.addEventListener(
    "input",
    renderizarFavoritos
);

favoritosFiltro?.addEventListener(
    "change",
    renderizarFavoritos
);

/* ATUALIZAR AO ABRIR A PÁGINA */

document.querySelectorAll('[data-page="favoritos"]')
    .forEach(botao => {
        botao.addEventListener("click", () => {
            atualizarPacientesFavoritos();
            renderizarFavoritos();
        });
    });

/* INICIALIZAÇÃO */

atualizarPacientesFavoritos();
renderizarFavoritos();