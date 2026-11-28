// ============================================================
// BACKUP
// Exportar: baixa um arquivo .json com todos os dados (com as trocas).
// Importar: escolhe um arquivo de backup e passa a usar os dados dele.
// ============================================================

(() => {
  const status = document.getElementById("backup-status");
  const campoArquivo = document.getElementById("arquivo-backup");

  function avisar(texto, erro) {
    status.textContent = texto;
    status.classList.toggle("erro", !!erro);
  }

  // Data de hoje no formato AAAA-MM-DD (para o nome do arquivo)
  function hojeIso() {
    const h = new Date();
    const doisDigitos = (n) => String(n).padStart(2, "0");
    return `${h.getFullYear()}-${doisDigitos(h.getMonth() + 1)}-${doisDigitos(h.getDate())}`;
  }

  // --- Exportar ---
  document.getElementById("exportar-backup").addEventListener("click", () => {
    const nomeArquivo = `escalas-backup-${hojeIso()}.json`;
    const arquivo = new Blob([Dados.exportar()], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(arquivo);
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click(); // o navegador baixa o arquivo
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    avisar(`Backup salvo como "${nomeArquivo}" (pasta Downloads).`);
  });

  // --- Importar ---
  document.getElementById("importar-backup").addEventListener("click", () => {
    campoArquivo.value = ""; // permite escolher o mesmo arquivo de novo
    campoArquivo.click();
  });

  campoArquivo.addEventListener("change", async () => {
    const arquivo = campoArquivo.files[0];
    if (!arquivo) return;

    const ok = confirm(
      `Importar o backup "${arquivo.name}"?\n\n` +
      "Os dados atuais deste aparelho serão SUBSTITUÍDOS pelos do arquivo."
    );
    if (!ok) return;

    const resultado = Dados.importar(await arquivo.text());
    if (!resultado.ok) {
      avisar(resultado.erro, true);
      return;
    }
    // Recarrega a página para mostrar os dados importados
    location.reload();
  });
})();
