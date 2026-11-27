
const formulario = document.getElementById("form-suporte");
const resultado = document.getElementById("resultado");
const mensagemPronta = document.getElementById("mensagem-pronta");
const copiar = document.getElementById("copiar");
const statusMensagem = document.getElementById("status");

formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const assunto = document.getElementById("assunto").value;
    const mensagem = document.getElementById("mensagem").value.trim();

    if (!nome || !assunto || !mensagem) {
        statusMensagem.textContent = "Preencha todos os campos.";
        return;
    }

    mensagemPronta.value =
        "Olá, Patas & Pelos!\n\n" +
        "Nome: " + nome + "\n" +
        "Assunto: " + assunto + "\n\n" +
        "Mensagem:\n" + mensagem;

    resultado.hidden = false;

    statusMensagem.textContent =
        "Sua mensagem está pronta para copiar e enviar ao atendimento.";

    resultado.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

copiar.addEventListener("click", async function() {

    try {
        await navigator.clipboard.writeText(mensagemPronta.value);

        statusMensagem.textContent =
            "Mensagem copiada! Agora envie pelo canal de atendimento.";

    } catch (erro) {

        mensagemPronta.focus();
        mensagemPronta.select();

        statusMensagem.textContent =
            "Selecione e copie a mensagem para encaminhá-la ao atendimento.";
    }

});
