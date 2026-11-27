
"use strict";

const NUMERO_WHATSAPP = "";
const CHAVE_CARRINHO = "patas-pelos-carrinho-v1";

const PRODUTOS = {
  "cao-filhotes": { nome: "Ração para cães filhotes", preco: 38.90, tipo: "racao" },
  "cao-adultos": { nome: "Ração para cães adultos", preco: 44.90, tipo: "racao" },
  "gato-filhotes": { nome: "Ração para gatos filhotes", preco: 35.90, tipo: "racao" },
  "gato-adultos": { nome: "Ração para gatos adultos", preco: 42.90, tipo: "racao" },
  "hamster": { nome: "Ração para hamsters", preco: 26.90, tipo: "racao" },
  "porquinho": { nome: "Ração para porquinhos-da-índia", preco: 31.90, tipo: "racao" },
  "peixe-flocos": { nome: "Ração em flocos para peixes", preco: 18.90, tipo: "racao" },
  "peixe-granulos": { nome: "Ração em grânulos para peixes", preco: 22.90, tipo: "racao" },
  "periquito": { nome: "Ração para periquitos", preco: 24.90, tipo: "racao" },
  "calopsita": { nome: "Ração para calopsitas", preco: 29.90, tipo: "racao" },

  "med-canex": { nome: "Consulta sobre CANEX ORIGINAL", preco: null, precoReferencia: 24.90, tipo: "orientacao" },
  "med-suplemento": { nome: "Consulta sobre SUPLEMENTO", preco: null, precoReferencia: 32.90, tipo: "orientacao" },
  "med-vetiolate": { nome: "Consulta sobre VETIOLATE", preco: null, precoReferencia: 19.90, tipo: "orientacao" },

  "serv-banho": { nome: "Banho simples (porte pequeno)", preco: 39.90, tipo: "servico" },
  "serv-hidratacao": { nome: "Banho com hidratação (porte pequeno)", preco: 54.90, tipo: "servico" },
  "serv-tosa-higienica": { nome: "Tosa higiênica (porte pequeno)", preco: 34.90, tipo: "servico" },
  "serv-tosa-completa": { nome: "Tosa completa (porte pequeno)", preco: 69.90, tipo: "servico" },
  "serv-hotel-diaria": { nome: "Hotelzinho: diária", preco: 59.90, tipo: "servico", unidade: "diária" },
  "serv-hotel-prolongado": { nome: "Hotelzinho: diária em estadia prolongada", preco: 54.90, tipo: "servico", unidade: "diária" }
};

document.addEventListener("DOMContentLoaded", function () {

  const itensContainer = document.getElementById("itens-carrinho");
  const totalElemento = document.getElementById("total-pedido");
  const contadorElemento = document.getElementById("contador-carrinho");
  const statusElemento = document.getElementById("mensagem-status");
  const botaoWhatsapp = document.getElementById("finalizar-whatsapp");
  const botaoCopiar = document.getElementById("copiar-pedido");
  const botaoLimpar = document.getElementById("limpar-carrinho");

  const moeda = valor => valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  const avisar = mensagem => {
    if (statusElemento) {
      statusElemento.textContent = mensagem;
    }
  };

  function carregarCarrinho() {
    try {
      const salvo = JSON.parse(
        localStorage.getItem(CHAVE_CARRINHO) || "{}"
      );

      if (!salvo || typeof salvo !== "object" || Array.isArray(salvo)) {
        return {};
      }

      const validos = {};

      for (const [id, quantidade] of Object.entries(salvo)) {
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
      avisar(
        "Não foi possível salvar o carrinho. Para manter os itens, deixe esta página aberta."
      );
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

  function alterarQuantidade(id, diferenca) {
    if (!PRODUTOS[id]) return;

    const atual = carrinho[id] || 0;

    const quantidade = Math.max(
      0,
      Math.min(99, atual + diferenca)
    );

    if (quantidade === 0) {
      delete carrinho[id];
    } else {
      carrinho[id] = quantidade;
    }

    salvarCarrinho();
    atualizarCarrinho();
  }

  function atualizarCarrinho() {

    for (const elemento of document.querySelectorAll("[data-preco]")) {
      const produto = PRODUTOS[elemento.dataset.preco];

      elemento.textContent = !produto
        ? "Produto indisponível"
        : produto.tipo === "orientacao" &&
          typeof produto.precoReferencia === "number"
          ? moeda(produto.precoReferencia) + " (exemplo)"
          : produto.preco === null
            ? "Preço a confirmar"
            : moeda(produto.preco) +
              (produto.unidade ? " / " + produto.unidade : "");
    }

    const itens = Object.entries(carrinho).filter(
      ([id]) => PRODUTOS[id]
    );

    const quantidadeTotal = itens.reduce(
      (soma, [, quantidade]) => soma + quantidade,
      0
    );

    if (contadorElemento) {
      contadorElemento.textContent = String(quantidadeTotal);
    }

    if (!itensContainer) return;

    itensContainer.replaceChildren();

    let subtotal = 0;

    if (itens.length === 0) {
      itensContainer.appendChild(
        criar(
          "p",
          "carrinho-vazio",
          "Seu carrinho está vazio. Escolha uma opção e clique em Adicionar ou Solicitar orçamento."
        )
      );
    }

    for (const [id, quantidade] of itens) {

      const produto = PRODUTOS[id];

      const calculado = produto.preco === null
        ? null
        : produto.preco * quantidade;

      if (calculado !== null) {
        subtotal += calculado;
      }

      const linha = criar("div", "linha-item");
      const detalhes = criar("div", "detalhes-item");

      detalhes.append(
        criar("strong", "", produto.nome),

        criar(
          "small",
          "",
          produto.tipo === "orientacao" &&
          typeof produto.precoReferencia === "number"
            ? "Valor ilustrativo: " +
              moeda(produto.precoReferencia) +
              ". Confirme o preço e a apresentação com a loja."
            : calculado === null
              ? "Valor a confirmar com a loja"
              : moeda(produto.preco) +
                (produto.unidade
                  ? " por " + produto.unidade
                  : " por unidade") +
                (produto.tipo === "servico"
                  ? " (valor inicial sugerido)"
                  : " (preço de exemplo)")
        )
      );

      const controles = criar("div", "controles-item");

      const menos = criar("button", "", "−");
      menos.type = "button";

      menos.setAttribute(
        "aria-label",
        "Diminuir " + produto.nome
      );

      menos.addEventListener("click", () => {
        alterarQuantidade(id, -1);
      });

      const mais = criar("button", "", "+");
      mais.type = "button";

      mais.setAttribute(
        "aria-label",
        "Aumentar " + produto.nome
      );

      mais.addEventListener("click", () => {
        alterarQuantidade(id, 1);
      });

      const remover = criar("button", "remover", "Remover");
      remover.type = "button";

      remover.addEventListener("click", () => {
        alterarQuantidade(id, -quantidade);
      });

      controles.append(
        menos,
        criar("span", "", String(quantidade)),
        mais,
        remover
      );

      linha.append(
        detalhes,
        controles,
        criar(
          "strong",
          "preco-linha",
          produto.tipo === "orientacao"
            ? "Confirmar com a loja"
            : calculado === null
              ? "Preço a confirmar"
              : moeda(calculado)
        )
      );

      itensContainer.appendChild(linha);
    }

    if (totalElemento) {
      totalElemento.textContent = moeda(subtotal);
    }

    if (botaoWhatsapp) {
      botaoWhatsapp.disabled = itens.length === 0;
    }

    if (botaoCopiar) {
      botaoCopiar.disabled = itens.length === 0;
    }

    if (botaoLimpar) {
      botaoLimpar.disabled = itens.length === 0;
    }
  }

  function mensagemPedido() {

    const linhas = [
      "Olá, Patas & Pelos! Gostaria de solicitar informações sobre estes itens:",
      ""
    ];

    let subtotal = 0;
    let precisaOrcamento = false;
    let incluiServico = false;
    let precisaOrientacao = false;

    for (const [id, quantidade] of Object.entries(carrinho)) {

      const produto = PRODUTOS[id];

      if (!produto) continue;

      if (produto.preco === null) {

        linhas.push(
          quantidade + "x " + produto.nome + " — " +
          (
            produto.tipo === "orientacao" &&
            typeof produto.precoReferencia === "number"
              ? "referência ilustrativa: " +
                moeda(produto.precoReferencia) +
                " cada, confirmar com a loja"
              : "preço a confirmar"
          )
        );

        precisaOrcamento = true;

        if (produto.tipo === "orientacao") {
          precisaOrientacao = true;
        }

      } else {

        const valor = quantidade * produto.preco;

        subtotal += valor;

        const obsPreco = produto.tipo === "servico"
          ? "valor inicial sugerido, a confirmar"
          : "preço de exemplo";

        if (produto.tipo === "servico") {
          incluiServico = true;
        }

        linhas.push(
          quantidade + "x " +
          produto.nome + " — " +
          moeda(valor) + " (" + obsPreco + ")"
        );
      }
    }

    const nome = document.getElementById("nome-cliente")?.value.trim();
    const data = document.getElementById("data-preferida")?.value;
    const obs = document.getElementById("observacoes")?.value.trim();

    if (nome) {
      linhas.push("", "Nome: " + nome);
    }

    if (data) {
      linhas.push(
        "Data desejada (não confirmada): " +
        data.split("-").reverse().join("/")
      );
    }

    if (obs) {
      linhas.push("Observações: " + obs);
    }

    linhas.push(
      "",
      "Subtotal estimado (rações e serviços): " + moeda(subtotal)
    );

    if (incluiServico) {
      linhas.push(
        "Os valores dos serviços são iniciais e podem variar conforme porte, pelagem, datas e avaliação."
      );
    }

    if (precisaOrcamento) {
      linhas.push(
        "Produtos veterinários têm apenas preços ilustrativos na vitrine e não estão incluídos no subtotal."
      );
    }

    if (precisaOrientacao) {
      linhas.push(
        "Sobre os produtos veterinários: desejo apenas saber disponibilidade, orientações e necessidade de receita ou prescrição. Não solicito venda automática."
      );
    }

    linhas.push(
      "Gostaria de confirmar valores reais, disponibilidade e condições com a equipe."
    );

    return linhas.join("\n");
  }

  document.addEventListener("click", function (evento) {

    const botao = evento.target.closest(
      ".adicionar[data-produto]"
    );

    if (!botao) return;

    const id = botao.dataset.produto;

    if (!PRODUTOS[id]) {
      avisar(
        "Este item não está cadastrado. Confira o data-produto do botão."
      );
      return;
    }

    alterarQuantidade(id, 1);

    avisar(
      PRODUTOS[id].tipo === "racao"
        ? "Ração adicionada ao carrinho."
        : PRODUTOS[id].tipo === "servico"
          ? "Serviço adicionado ao pedido com preço inicial sugerido. Sujeito a confirmação."
          : "Consulta adicionada. Nenhuma venda de medicamento foi confirmada."
    );

    document.getElementById("CARRINHO")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  botaoWhatsapp?.addEventListener("click", function () {

    if (Object.keys(carrinho).length === 0) return;

    const numero = NUMERO_WHATSAPP.replace(/\D/g, "");

    if (!/^\d{12,13}$/.test(numero)) {
      avisar(
        "Cadastre o WhatsApp da loja no início do arquivo Loja.js ou use COPIAR SOLICITAÇÃO."
      );
      return;
    }

    const url = "https://wa.me/" + numero +
      "?text=" + encodeURIComponent(mensagemPedido());

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );

    avisar(
      "Abra o WhatsApp e envie a mensagem. A loja ainda precisará confirmar seu pedido."
    );
  });

  async function copiarTexto(texto, callback) {

    try {

      await navigator.clipboard.writeText(texto);
      callback(true);

    } catch (erro) {

      const area = document.createElement("textarea");

      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";

      document.body.appendChild(area);
      area.select();

      const ok = document.execCommand("copy");

      area.remove();

      callback(Boolean(ok));
    }
  }

  botaoCopiar?.addEventListener("click", function () {

    if (Object.keys(carrinho).length === 0) return;

    copiarTexto(
      mensagemPedido(),
      ok => avisar(
        ok
          ? "Solicitação copiada! Cole no WhatsApp da loja."
          : "Não foi possível copiar automaticamente."
      )
    );
  });

  botaoLimpar?.addEventListener("click", function () {

    carrinho = {};

    salvarCarrinho();
    atualizarCarrinho();

    avisar("Carrinho esvaziado.");
  });

  const suporteForm = document.getElementById("form-suporte");

  suporteForm?.addEventListener("submit", function (evento) {

    evento.preventDefault();

    const nome = document.getElementById("nome-suporte")?.value.trim() || "";
    const assunto = document.getElementById("assunto-suporte")?.value || "";
    const mensagem = document.getElementById("mensagem-suporte")?.value.trim() || "";

    const pronta = document.getElementById("mensagem-preparada");
    const botao = document.getElementById("copiar-suporte");

    if (!nome || !mensagem || !pronta || !botao) return;

    pronta.value =
      "Olá, Patas & Pelos!\nNome: " +
      nome +
      "\nAssunto: " +
      assunto +
      "\n\n" +
      mensagem;

    pronta.hidden = false;
    botao.hidden = false;

    document.getElementById("suporte-status").textContent =
      "Mensagem preparada. Copie para enviar ao atendimento.";
  });

  document.getElementById("copiar-suporte")?.addEventListener(
    "click",
    function () {

      const texto =
        document.getElementById("mensagem-preparada")?.value || "";

      copiarTexto(texto, ok => {

        document.getElementById("suporte-status").textContent =
          ok
            ? "Mensagem copiada!"
            : "Não foi possível copiar automaticamente.";
      });
    }
  );

  atualizarCarrinho();

});
