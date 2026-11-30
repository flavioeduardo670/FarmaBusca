// Instalação do FarmaBusca como aplicativo (PWA).
(() => {
  const botoes = document.querySelectorAll("[data-instalar]");
  const dialogo = document.getElementById("instalar-ajuda");
  const passos = document.getElementById("instalar-passos");
  let pedido = null;

  const instalado = () =>
    matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const ehIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const esconder = () => {
    botoes.forEach(b => (b.hidden = true));
    document.querySelectorAll("[data-instalar-bloco]").forEach(b => (b.hidden = true));
  };

  if (instalado()) { esconder(); }

  if ("serviceWorker" in navigator) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  // Chrome, Edge e Samsung Internet avisam quando o site pode ser instalado.
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedido = e; });
  addEventListener("appinstalled", () => { pedido = null; esconder(); });

  const ajuda = () => {
    passos.innerHTML = ehIOS
      ? "<li>Toque no botão <b>Compartilhar</b> <span aria-hidden=\"true\">⬆️</span> na barra do Safari.</li>" +
        "<li>Escolha <b>Adicionar à Tela de Início</b>.</li>" +
        "<li>Toque em <b>Adicionar</b>. O ícone do FarmaBusca aparece junto com seus outros apps.</li>"
      : "<li>Abra o menu do navegador (<b>⋮</b> ou <b>…</b>).</li>" +
        "<li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li>" +
        "<li>Confirme. O FarmaBusca passa a abrir em tela cheia, como um aplicativo.</li>";
    if (dialogo.showModal) dialogo.showModal(); else dialogo.setAttribute("open", "");
  };

  botoes.forEach(b => b.addEventListener("click", async () => {
    if (pedido) {
      pedido.prompt();
      const { outcome } = await pedido.userChoice;
      pedido = null;
      if (outcome === "accepted") esconder();
    } else {
      ajuda();
    }
  }));

  dialogo.querySelector("[data-fechar]").addEventListener("click", () => dialogo.close ? dialogo.close() : dialogo.removeAttribute("open"));
  dialogo.addEventListener("click", e => { if (e.target === dialogo) dialogo.close(); });
})();
