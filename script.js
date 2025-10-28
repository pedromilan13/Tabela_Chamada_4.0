document.addEventListener("DOMContentLoaded", () => {
    // Selecionando os elementos
    const formFields = document.getElementById("formFields");
    const gerarBtn = document.getElementById("gerar");
    const limparBtn = document.getElementById("limpar");
    
    // 1. AJUSTADO O NOME DA VARIÁVEL
    const restaurarBtn = document.getElementById("restaurar"); 
    
    const salvarBtn = document.getElementById("salvarNomeado");
    const excluirBtn = document.getElementById("excluirTemplate");
    const carregarBtn = document.getElementById("carregarTemplate");
    const limparListaBtn = document.getElementById("limparLista");
    const editarNomeTemplateBtn = document.getElementById("editarNomeTemplate");
    const copiarTemplateGeradoBtn = document.getElementById("copiarTemplateGerado");
    const templateArea = document.getElementById("template");
    const nomeInput = document.getElementById("nomeTemplate");
    const seletorTemplates = document.getElementById("templateSelecionado");
    const empresaSelect = document.getElementById("empresa");
    const gerenciarTemplatesHeader = document.getElementById("gerenciarTemplatesHeader");
    const gerenciarTemplatesContent = document.getElementById("gerenciarTemplatesContent");

    // Armazenamento dos dados do formulário
    let formDataStore = {}; 
    
    // Variável de backup (para o "Restaurar")
    let backupDadosLimpos = {}; 

    // Salva dados no storage a cada input
    formFields.addEventListener("input", (e) => {
        const empresaAtual = empresaSelect.value; 
        if (e.target.id) {
            if (!formDataStore[empresaAtual]) {
                formDataStore[empresaAtual] = {};
            }
            formDataStore[empresaAtual][e.target.id] = e.target.value;
        }
    });

    // Mapeamento de ícones e labels (sem alterações)
    const campoIcones = {
        nome: "mdi-account", usuário: "mdi-account-circle", telefone: "mdi-phone",
        email: "mdi-email", cpf: "mdi-card-account-details", localizacao: "mdi-map-marker",
        investida: "mdi-office-building", horario: "mdi-clock", hostname: "mdi-desktop-classic",
        ldap: "mdi-account", disponibilidade: "mdi-calendar-clock", localidade: "mdi-map-marker",
        chamado: "mdi-file-document", funcional: "mdi-account-key", nomeCompleto: "mdi-account-details",
        andar: "mdi-stairs", setor: "mdi-domain", expediente: "mdi-calendar-clock",
        ramal: "mdi-phone-in-talk", login: "mdi-login-variant", computador: "mdi-laptop-chromebook",
        enderecoCompleto: "mdi-map-marker-radius", numeroSerie: "mdi-barcode-scan"
    };
    const campoLabels = {
        nome: "Nome", usuário: "Usuário", telefone: "Telefone", email: "E-mail",
        cpf: "CPF", localizacao: "Localização", investida: "Investida",
        horario: "Horário", hostname: "Hostname", ldap: "LDAP",
        disponibilidade: "Disponibilidade de horário", localidade: "Localidade",
        chamado: "Chamado", funcional: "Funcional", nomeCompleto: "Nome Completo",
        andar: "Andar", setor: "Setor", expediente: "Expediente de trabalho",
        ramal: "Ramal com problema", login: "Login", computador: "Computador (Empresa ou pessoal)",
        enderecoCompleto: "Endereço completo", numeroSerie: "Número de série do Equipamento",
        notasPessoais: "Notas pessoais sobre o chamado (para seu uso, não gerado em templates)"
    };
    const templatesCampos = {
        votorantim: ["nome", "telefone", "email", "investida", "horario", "localizacao", "hostname"],
        allianz: ["usuário", "nome", "email", "telefone", "disponibilidade", "cpf", "localizacao"],
        leroy: ["nome", "ldap", "telefone", "disponibilidade", "localidade"],
        unimed: ["nome", "chamado", "funcional", "email", "telefone", "localidade", "horario", "hostname"],
        amil: ["nomeCompleto", "email", "telefone", "localidade", "andar", "setor", "expediente", "ramal", "login", "computador"],
        bull: ["nome", "telefone", "email", "enderecoCompleto", "numeroSerie"]
    };

    // Função para criar os campos (sem alterações)
    const criarCampos = (empresa) => {
        formFields.innerHTML = "";
        const dadosEmpresa = formDataStore[empresa] || {};

        templatesCampos[empresa].forEach(id => {
            const div = document.createElement("div");
            div.className = "input-group";
            const icon = document.createElement("i");
            icon.className = `mdi ${campoIcones[id] || "mdi-account"}`;
            const input = document.createElement("input");
            input.id = id;
            input.type = "text";
            input.placeholder = campoLabels[id] || (id.charAt(0).toUpperCase() + id.slice(1));
            input.value = dadosEmpresa[id] || ""; 
            div.appendChild(icon);
            div.appendChild(input);
            formFields.appendChild(div);
        });
        const divNotas = document.createElement("div");
        divNotas.className = "input-group wide";
        const iconNotas = document.createElement("i");
        iconNotas.className = "mdi mdi-clipboard-text-outline";
        const textareaNotas = document.createElement("textarea");
        textareaNotas.id = "notasPessoais";
        textareaNotas.rows = 4;
        textareaNotas.placeholder = campoLabels["notasPessoais"];
        textareaNotas.value = dadosEmpresa["notasPessoais"] || "";
        divNotas.appendChild(iconNotas);
        divNotas.appendChild(textareaNotas);
        formFields.appendChild(divNotas);
    };

    // Inicialização (sem alterações)
    empresaSelect.value = "votorantim";
    criarCampos("votorantim");
    empresaSelect.addEventListener("change", () => {
        criarCampos(empresaSelect.value);
        templateArea.value = "";
    });

    // Botão Gerar (sem alterações)
    gerarBtn.addEventListener("click", () => {
        const inputs = Array.from(formFields.querySelectorAll("input, textarea"));
        let templateText = "==============\nDados do usuário\n==============\n\n";
        inputs.forEach(input => {
            if (input.id !== "notasPessoais") {
                const label = campoLabels[input.id] || input.placeholder;
                templateText += `${label}: ${input.value || "Não informado"}\n`;
            }
        });
        templateArea.value = templateText.trim();
    });

    // --- BOTÃO LIMPAR (LÓGICA DE BACKUP CORRETA) ---
    limparBtn.addEventListener("click", () => {
        const empresaAtual = empresaSelect.value;
        const inputs = Array.from(formFields.querySelectorAll("input, textarea"));
        
        // 1. Cria um objeto temporário para guardar os valores ATUAIS
        const dadosFormularioBackup = {};
        
        // 2. Lê os valores DIRETAMENTE dos campos visuais
        inputs.forEach(input => {
            if (input.id) { // Garante que o campo tem um ID
                dadosFormularioBackup[input.id] = input.value;
            }
        });
        
        // 3. Salva esse backup
        backupDadosLimpos[empresaAtual] = {
            formData: dadosFormularioBackup, // Salva os valores que estavam nos campos
            templateData: templateArea.value // Salva o template gerado
        };

        // 4. Limpa os campos visuais
        inputs.forEach(i => i.value = ""); 
        
        // 5. Limpa os dados armazenados no store
        if (formDataStore[empresaAtual]) {
            formDataStore[empresaAtual] = {};
        }

        // 6. Limpa o restante
        templateArea.value = ""; 
        nomeInput.value = "";
        seletorTemplates.selectedIndex = 0;
    });

    // Accordion (sem alterações)
    gerenciarTemplatesHeader.addEventListener("click", () => {
        gerenciarTemplatesContent.classList.toggle("expanded");
        gerenciarTemplatesHeader.classList.toggle("expanded");
        gerenciarTemplatesHeader.classList.toggle("collapsed");
    });
    gerenciarTemplatesHeader.classList.add("collapsed");

    // Funções de Gerenciamento de Templates (sem alterações)
    const carregarTemplates = () => JSON.parse(localStorage.getItem("templatesNomeados")) || {};
    const salvarTemplate = (nome, conteudo) => {
        const templates = carregarTemplates();
        if (templates[nome] && !confirm(`Já existe um template chamado "${nome}". Sobrescrever?`)) return;
        templates[nome] = conteudo;
        localStorage.setItem("templatesNomeados", JSON.stringify(templates));
        popularSeletor();
    };
    const excluirTemplate = (nome) => {
        const templates = carregarTemplates();
        if (templates[nome] && confirm(`Tem certeza que deseja excluir "${nome}"?`)) {
            delete templates[nome];
            localStorage.setItem("templatesNomeados", JSON.stringify(templates));
            popularSeletor();
            templateArea.value = "";
            nomeInput.value = "";
        }
    };
    const renomearTemplate = (nomeAntigo, novoNome) => {
        const templates = carregarTemplates();
        if (!templates[nomeAntigo]) return alert("Template não encontrado.");
        if (novoNome === nomeAntigo) return alert("O novo nome é igual ao antigo.");
        if (templates[novoNome] && !confirm(`Já existe "${novoNome}". Sobrescrever?`)) return;
        templates[novoNome] = templates[nomeAntigo];
        delete templates[nomeAntigo];
        localStorage.setItem("templatesNomeados", JSON.stringify(templates));
        popularSeletor();
        nomeInput.value = novoNome;
        alert(`Template renomeado para "${novoNome}"`);
    };
    const popularSeletor = () => {
        const templates = carregarTemplates();
        seletorTemplates.innerHTML = "<option value=''>-- Selecionar template salvo --</option>";
        Object.keys(templates).reverse().forEach(nome => {
            const option = document.createElement("option");
            option.value = nome;
            option.textContent = nome;
            seletorTemplates.appendChild(option);
        });
    };

    // Listeners dos botões de Gerenciamento (sem alterações)
    salvarBtn.addEventListener("click", () => {
        const nome = nomeInput.value.trim();
        const conteudo = templateArea.value.trim();
        if (!nome) return alert("Digite um nome para o template.");
        if (!conteudo) return alert("Gere um template antes de salvar.");
        salvarTemplate(nome, conteudo);
        alert("Template salvo com sucesso!");
    });
    seletorTemplates.addEventListener("change", () => nomeInput.value = seletorTemplates.value || "");
    carregarBtn.addEventListener("click", () => {
        const nome = seletorTemplates.value;
        const templates = carregarTemplates();
        if (!nome || !templates[nome]) return alert("Selecione um template válido.");
        templateArea.value = templates[nome];
        nomeInput.value = nome;
    });
    excluirBtn.addEventListener("click", () => {
        const nome = seletorTemplates.value;
        if (!nome) return alert("Selecione um template.");
        excluirTemplate(nome);
    });
    editarNomeTemplateBtn.addEventListener("click", () => {
        const nomeAntigo = seletorTemplates.value;
        if (!nomeAntigo) return alert("Selecione um template.");
        const novoNome = prompt(`Digite novo nome para "${nomeAntigo}":`);
        if (novoNome && novoNome.trim() !== "") renomearTemplate(nomeAntigo, novoNome.trim());
        else if (novoNome !== null) alert("O nome do template não pode ser vazio.");
    });
    limparListaBtn.addEventListener("click", () => {
        seletorTemplates.selectedIndex = 0;
        nomeInput.value = "";
    });
    copiarTemplateGeradoBtn.addEventListener("click", async () => {
        const contentToCopy = templateArea.value.trim();
        if (!contentToCopy) return alert("Não há conteúdo para copiar.");
        try { await navigator.clipboard.writeText(contentToCopy); alert("Conteúdo copiado!"); }
        catch { alert("Não foi possível copiar automaticamente."); }
    });

    // --- 2. LISTENER DO BOTÃO "RESTAURAR" ---
    restaurarBtn.addEventListener("click", () => {
        const empresaAtual = empresaSelect.value;

        // 1. Verifica se existe um backup
        if (backupDadosLimpos[empresaAtual]) {
            
            // 2. Restaura os dados do backup para o store principal
            formDataStore[empresaAtual] = { ...(backupDadosLimpos[empresaAtual].formData || {}) };
            
            // 3. Restaura o texto do template gerado
            templateArea.value = backupDadosLimpos[empresaAtual].templateData || "";

            // 4. Recria os campos (esta função vai ler o store que acabamos de restaurar)
            criarCampos(empresaAtual);
            
            // 5. Opcional: Limpa o backup para não restaurar duas vezes
            // delete backupDadosLimpos[empresaAtual]; 

        } else {
            alert("Nenhum dado para restaurar. Limpe os campos primeiro.");
        }
    });

    // Inicializa a lista de templates salvos
    popularSeletor();
});