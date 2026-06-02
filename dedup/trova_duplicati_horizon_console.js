// ════════════════════════════════════════════════════════════════
// INFOL HORIZON (ES) — Identificazione e selezione dei post DUPLICATI
//
// DOVE ESEGUIRLO:
//   WP Admin → Articoli → filtro categoria "Corsi" → pagina:
//   https://infolhorizon.es/wp-admin/edit.php?category_name=corsi
//
// PRIMA DI ESEGUIRE:
//   1. "Impostazioni schermata" (in alto a destra) → Numero di elementi
//      per pagina: 100 → Applica
//   2. Assicurati di essere sulla scheda "Tutti" (non solo "Pubblicati")
//
// COSA FA (diverso dallo script IT):
//   Qui non abbiamo ancora una whitelist di ID legittimi, quindi i
//   duplicati vengono individuati per TITOLO: se lo stesso titolo
//   compare più volte, si tiene il post con ID più BASSO (il primo
//   creato, quello registrato su Notion dal write-back) e si
//   selezionano gli altri per il cestino.
//
// DOPO L'ESECUZIONE:
//   Menu "Azioni di gruppo" → "Sposta nel cestino" → Applica
// ════════════════════════════════════════════════════════════════
(function () {
  const rows = document.querySelectorAll('#the-list tr');
  if (rows.length === 0) {
    alert('Nessuna riga trovata.\nSei sulla pagina Articoli di wp-admin con il filtro categoria Corsi attivo?');
    return;
  }

  // ── Raccogli tutti i post ──
  const posts = [];
  rows.forEach(function (r) {
    const id = parseInt((r.id || '').replace('post-', ''), 10);
    if (!id) return;
    const titleEl = r.querySelector('.row-title');
    const title = titleEl ? titleEl.textContent.trim() : '(senza titolo)';
    const stato = r.className.indexOf('status-draft') > -1 ? 'bozza' : 'pubblicato';
    const cb = r.querySelector('input[type="checkbox"]');
    posts.push({ id: id, titolo: title, stato: stato, cb: cb });
  });

  // ── Raggruppa per titolo ──
  const byTitle = {};
  posts.forEach(function (p) {
    const key = p.titolo.toLowerCase();
    if (!byTitle[key]) byTitle[key] = [];
    byTitle[key].push(p);
  });

  // ── Per ogni titolo duplicato: tieni l'ID più basso, seleziona gli altri ──
  const duplicati = [];
  const legittimi = [];
  Object.keys(byTitle).forEach(function (key) {
    const group = byTitle[key].sort(function (a, b) { return a.id - b.id; });
    // il primo (ID più basso) si tiene
    legittimi.push(group[0].id);
    if (group[0].cb) group[0].cb.checked = false;
    // gli altri sono duplicati
    for (let i = 1; i < group.length; i++) {
      duplicati.push({ id: group[i].id, titolo: group[i].titolo, stato: group[i].stato, tengo_invece: group[0].id });
      if (group[i].cb) group[i].cb.checked = true;   // ← seleziona per il cestino
    }
  });

  console.log('══════════════════════════════════════════════');
  console.log('Post visibili nella pagina : ' + posts.length);
  console.log('Titoli unici               : ' + Object.keys(byTitle).length);
  console.log('LEGITTIMI (da tenere)      : ' + legittimi.length);
  console.log('DUPLICATI (selezionati ✓)  : ' + duplicati.length);
  console.log('══════════════════════════════════════════════');
  if (duplicati.length) {
    console.table(duplicati);
    console.log('JSON da copiare e mandare a Claude:');
    console.log(JSON.stringify(duplicati));
  }

  let msg;
  if (duplicati.length === 0) {
    msg = 'Nessun duplicato trovato! ✅\n\n' +
          posts.length + ' post, tutti con titolo unico.';
  } else {
    msg = 'Trovati ' + duplicati.length + ' DUPLICATI su ' + posts.length + ' post visibili.\n' +
          'Titoli unici (da tenere): ' + legittimi.length + '.\n\n' +
          'Le caselle dei duplicati sono state SELEZIONATE.\n\n' +
          'Ora: "Azioni di gruppo" → "Sposta nel cestino" → Applica.';
  }
  if (posts.length >= 100) {
    msg += '\n\n⚠️ ATTENZIONE: la pagina mostra 100+ post — potrebbero essercene altri.\nControlla se c\'è una pagina 2 e riesegui lo script anche lì.';
  }
  alert(msg);
})();
