
document.addEventListener("DOMContentLoaded", function () {

    const NUMERO_WHATSAPP = "";
    const CHAVE_CARRINHO = "patas-pelos-carrinho-v1";

    const PRODUTOS = {
        "cao-filhotes": {
            nome: "Ração para cães filhotes",
            preco: 38.90
        },
        "cao-adultos": {
            nome: "Ração para cães adultos",
            preco: 44.90
        },
        "gato-filhotes": {
            nome: "Ração para gatos filhotes",
            preco: 35.90
        },
        "gato-adultos": {
            nome: "Ração para gatos adultos",
            preco: 42.90
        },
        "hamster": {
            nome: "Ração para hamsters",
            preco: 26.90
        },
        "porquinho": {
            nome: "Ração para porquinhos-da-índia",
            preco: 31.90
        },
        "peixe-flocos": {
            nome: "Ração em flocos para peixes",
            preco: 18.90
        },
        "peixe-granulos": {
            nome: "Ração em grânulos para peixes",
            preco: 22.90
        },
        "periquito": {
            nome: "Ração para periquitos",
            preco: 24.90
        },
        "calopsita": {
            nome: "Ração para calopsitas",
            preco: 29.90
        }
    };

    const itensContainer = document.getElementById("itens-carrinho");
    const totalElemento = document.getElementById("total-pedido");
    const contadorElemento = document.getElementById("contador-carrinho");
    const statusElemento = document.getElementById("mensagem-status");
    const whatsappBotao = document.getElementById("finalizar-whatsapp");
    const copiarBotao = document.getElementById("copiar-pedido");

    function aviso(mensagem) {
        if (statusElemento) {
            statusElemento.textContent = mensagem;
        }
    }

    function formatarPreco(valor) {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function carregarCarrinho() {
        try {
            const dados = JSON.parse(
                localStorage.getItem(CHAVE_CARRINHO) || "{}"
            );

            if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
                return {};
            }

            const validos = {};

            for (const id of Object.keys(dados)) {
                const quantidade = dados[id];

                if (
                    PRODUTOS[id] &&
                    Number.isInteger(quantidade) &&
                    quantidade > 0
                ) {
                    validos[id] = Math.min(quantidade, 99);
                }
            }

            return validos;

        } catch (erro) {
            return {};
        }
    }

    let carrinho = carregarCarrinho();

    function salvarCarrinho() {
        try {
            localStorage.setItem(
                CHAVE_CARRINHO,
                JSON.stringify(carrinho)
            );
        } catch (erro) {
            aviso("Seu navegador não permitiu salvar o carrinho entre páginas.");
        }
    }

    function criar(tag, classe, texto) {
        const elemento = document.createElement(tag);

        if (classe) {
            elemento.className = classe;
        }

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;
    }

    function atualizarCarrinho() {

        if (!itensContainer) return;

        itensContainer.textContent = "";

        let total = 0;
        let quantidadeTotal = 0;

        const ids = Object.keys(carrinho).filter(id => PRODUTOS[id]);

        if (ids.length === 0) {
            itensContainer.appendChild(
                criar(
                    "p",
                    "carrinho-vazio",
                    "Seu carrinho está vazio. Adicione uma ração para começar."
                )
            );
        }

        ids.forEach(function (id) {

            const produto = PRODUTOS[id];
            const quantidade = carrinho[id];
            const subtotal = produto.preco * quantidade;

            total += subtotal;
            quantidadeTotal += quantidade;

            const linha = criar("div", "linha-item");
            const detalhes = criar("div", "detalhes-item");

            detalhes.appendChild(
                criar("strong", "", produto.nome)
            );

            detalhes.appendChild(
                criar("small", "", formatarPreco(produto.preco) + " por unidade")
            );

            const controles = criar("div", "controles-item");

            const menos = criar("button", "", "−");
            menos.type = "button";

            menos.setAttribute(
                "aria-label",
                "Diminuir quantidade de " + produto.nome
            );

            menos.addEventListener("click", function () {
                mudarQuantidade(id, -1);
            });

            const mais = criar("button", "", "+");
            mais.type = "button";

            mais.setAttribute(
                "aria-label",
                "Aumentar quantidade de " + produto.nome
            );

            mais.addEventListener("click", function () {
                mudarQuantidade(id, 1);
            });

            const remover = criar("button", "remover", "Remover");
            remover.type = "button";

            remover.addEventListener("click", function () {
                mudarQuantidade(id, -quantidade);
            });

            controles.appendChild(menos);

            controles.appendChild(
                criar("span", "", String(quantidade))
            );

            controles.appendChild(mais);
            controles.appendChild(remover);

            linha.appendChild(detalhes);
            linha.appendChild(controles);

            linha.appendChild(
                criar("strong", "preco-linha", formatarPreco(subtotal))
            );

            itensContainer.appendChild(linha);
        });

        if (contadorElemento) {
            contadorElemento.textContent = String(quantidadeTotal);
        }

        if (totalElemento) {
            totalElemento.textContent = formatarPreco(total);
        }

        if (whatsappBotao) {
            whatsappBotao.disabled = ids.length === 0;
        }

        if (copiarBotao) {
            copiarBotao.disabled = ids.length === 0;
        }
    }

    function mudarQuantidade(id, diferenca) {

        if (!PRODUTOS[id]) return;

        const quantidade = Math.max(
            0,
            Math.min(99, (carrinho[id] || 0) + diferenca)
        );

        if (quantidade === 0) {
            delete carrinho[id];
        } else {
            carrinho[id] = quantidade;
        }

        salvarCarrinho();
        atualizarCarrinho();
    }

    function montarPedido() {

        const linhas = [
            "Olá, Patas & Pelos! Gostaria de solicitar estas rações:",
            ""
        ];

        let total = 0;

        for (const id of Object.keys(carrinho)) {

            const produto = PRODUTOS[id];

            if (!produto) continue;

            const quantidade = carrinho[id];
            const subtotal = produto.preco * quantidade;

            total += subtotal;

            linhas.push(
                quantidade + "x " + produto.nome + " - " + formatarPreco(subtotal)
            );
        }

        linhas.push(
            "",
            "Total ilustrativo: " + formatarPreco(total)
        );

        linhas.push(
            "Gostaria de confirmar preços, disponibilidade, frete e pagamento."
        );

        return linhas.join("\n");
    }

    document.querySelectorAll("[data-preco]").forEach(function (elemento) {

        const produto = PRODUTOS[elemento.dataset.preco];

        elemento.textContent = produto
            ? formatarPreco(produto.preco)
            : "Preço indisponível";
    });

    document.querySelectorAll(".adicionar[data-produto]").forEach(function (botao) {

        botao.addEventListener("click", function () {

            const id = botao.dataset.produto;

            if (!PRODUTOS[id]) {
                aviso("Este produto não foi encontrado.");
                return;
            }

            mudarQuantidade(id, 1);

            aviso("Produto adicionado ao carrinho!");

            const secaoCarrinho = document.getElementById("CARRINHO");

            if (secaoCarrinho) {
                secaoCarrinho.scrollIntoView({
                    behavior: "smooth"
                });
            }
        });
    });

    if (whatsappBotao) {

        whatsappBotao.addEventListener("click", function () {

            if (!Object.keys(carrinho).length) return;

            const numero = NUMERO_WHATSAPP.replace(/\D/g, "");

            if (numero.length < 12 || numero.length > 13) {
                aviso(
                    "Configure o número da loja no início do RacoesProdutos.js ou utilize COPIAR PEDIDO."
                );
                return;
            }

            const link = "https://wa.me/" + numero +
                "?text=" + encodeURIComponent(montarPedido());

            window.open(link, "_blank", "noopener,noreferrer");

            aviso("Confira a mensagem aberta no WhatsApp antes de enviar.");
        });
    }

    if (copiarBotao) {

        copiarBotao.addEventListener("click", async function () {

            if (!Object.keys(carrinho).length) return;

            const texto = montarPedido();

            try {
                await navigator.clipboard.writeText(texto);

                aviso("Pedido copiado! Agora cole no WhatsApp da loja.");

            } catch (erro) {

                const campo = document.createElement("textarea");

                campo.value = texto;

                document.body.appendChild(campo);

                campo.select();

                const copiou = document.execCommand("copy");

                campo.remove();

                aviso(
                    copiou
                        ? "Pedido copiado!"
                        : "Não foi possível copiar. Verifique as permissões do navegador."
                );
            }
        });
    }

    atualizarCarrinho();

});
