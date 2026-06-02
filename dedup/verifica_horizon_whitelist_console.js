// ════════════════════════════════════════════════════════════════
// INFOL HORIZON (ES) — Verifica post con WHITELIST  (v2 definitivo)
//
// Whitelist = i 29 WP Post ID registrati su Notion (CRS-68 → CRS-96)
// Funziona su DUE pagine:
//
//  A) PAGINA ARTICOLI (scheda "Tutti"):
//     https://infolhorizon.es/wp-admin/edit.php?category_name=corsi
//     → seleziona i post SCONOSCIUTI (non in whitelist) per il cestino
//     → segnala i post whitelist MANCANTI (probabilmente nel cestino!)
//
//  B) PAGINA CESTINO:
//     https://infolhorizon.es/wp-admin/edit.php?post_status=trash&post_type=post
//     → seleziona i post della whitelist finiti nel cestino per RIPRISTINARLI
//     → "Azioni di gruppo" → "Ripristina" → Applica
//
// PRIMA DI ESEGUIRE: Impostazioni schermata → 100 elementi per pagina
// ════════════════════════════════════════════════════════════════
(function () {
  // ── I 29 post LEGITTIMI (WP Post ID registrati su Notion) ──
  const KEEP = {
    3899: 'art-differentiation-...-sevilla            (CRS-68)',
    3897: 'inclusive-teaching-methods-...-sevilla     (CRS-69)',
    3895: 'artificial-intelligence-...-madrid         (CRS-70)',
    3893: 'ict-education-...-madrid                   (CRS-71)',
    3891: 'inclusive-teaching-methods-...-madrid      (CRS-72)',
    3889: 'art-differentiation-...-madrid             (CRS-73)',
    3887: 'classroom-community-...-madrid             (CRS-74)',
    3885: 'digital-tools-modern-classroom-madrid      (CRS-75)',
    3862: 'future-education-...-ai-classroom-madrid   (CRS-76)',
    3860: 'coaching-and-mentoring-schools-...         (CRS-77)',
    3858: 'virtual-reality-technologies-teaching      (CRS-78)',
    3856: 'digital-tools-modern-classroom-sevilla     (CRS-79)',
    3854: 'digital-tools-and-ai-21st-century-teachers (CRS-80)',
    3852: 'emotional-intelligence-coaching-skills     (CRS-81)',
    3850: 'future-education-...-ai-classroom-sevilla  (CRS-82)',
    3848: 'coding-computational-thinking-...          (CRS-83)',
    3846: 'educational-robotics-and-coding-...        (CRS-84)',
    3844: 'special-needs-learning-disabilities        (CRS-85)',
    3842: 'preventing-bullying-cyberbullying-...      (CRS-86)',
    3840: 'training-educational-leadership            (CRS-87)',
    3838: 'mentoring-and-coaching-teachers            (CRS-88)',
    3836: 'empowering-educators-...                   (CRS-89)',
    3834: 'classroom-community-...-sevilla            (CRS-90)',
    3832: 'artificial-intelligence-...-sevilla        (CRS-91)',
    3830: 'emotional-intelligence-social-emotional... (CRS-92)',
    3828: 'ict-education-...-sevilla                  (CRS-93)',
    3826: 'goal-2030-...                              (CRS-94)',
    3824: 'cultivating-green-generation-...           (CRS-95)',
    3822: 'outdoor-education-learning-nature          (CRS-96)'
  };

  const isTrashPage = window.location.href.indexOf('post_status=trash') > -1;
  const rows = document.querySelectorAll('#the-list tr');
  if (rows.length === 0) {
    alert('Nessuna riga trovata.\nSei su wp-admin → Articoli (o Cestino)?');
    return;
  }

  const presenti = new Set();
  const sconosciuti = [];
  const daRipristinare = [];

  rows.forEach(function (r) {
    const id = parseInt((r.id || '').replace('post-', ''), 10);
    if (!id) return;
    const titleEl = r.querySelector('.row-title') || r.querySelector('strong');
    const title = titleEl ? titleEl.textContent.trim() : '(senza titolo)';
    const stato = r.className.indexOf('status-draft') > -1 ? 'bozza' : (isTrashPage ? 'cestino' : 'pubblicato');
    const cb = r.querySelector('input[type="checkbox"]');
    const inWhitelist = Object.prototype.hasOwnProperty.call(KEEP, id);

    if (isTrashPage) {
      // ── MODALITÀ CESTINO: seleziona i legittimi da RIPRISTINARE ──
      if (inWhitelist) {
        daRipristinare.push({ id: id, titolo: title, corso: KEEP[id] });
        if (cb) cb.checked = true;     // ← seleziona per il ripristino
      } else {
        if (cb) cb.checked = false;    // i veri orfani restano nel cestino
      }
    } else {
      // ── MODALITÀ ARTICOLI: seleziona gli SCONOSCIUTI da cestinare ──
      if (inWhitelist) {
        presenti.add(id);
        if (cb) cb.checked = false;
      } else {
        sconosciuti.push({ id: id, titolo: title, stato: stato });
        if (cb) cb.checked = true;     // ← seleziona per il cestino (RIVEDI prima di applicare!)
      }
    }
  });

  console.log('══════════════════════════════════════════════');
  if (isTrashPage) {
    console.log('MODALITÀ CESTINO');
    console.log('Post legittimi nel cestino (selezionati per RIPRISTINO): ' + daRipristinare.length);
    console.table(daRipristinare);
    alert('CESTINO: trovati ' + daRipristinare.length + ' post LEGITTIMI da ripristinare (selezionati ✓).\n\n' +
          (daRipristinare.length ? 'Ora: "Azioni di gruppo" → "Ripristina" → Applica.\n\nDopo il ripristino i post torneranno in BOZZA: il prossimo giro di sync li ri-pubblichera automaticamente.' : 'Nessun post legittimo nel cestino: tutto ok.'));
  } else {
    // post whitelist che NON sono nella pagina = mancanti (nel cestino o eliminati)
    const mancanti = [];
    Object.keys(KEEP).forEach(function (idStr) {
      const id = parseInt(idStr, 10);
      if (!presenti.has(id)) mancanti.push({ id: id, corso: KEEP[id] });
    });

    console.log('MODALITÀ ARTICOLI');
    console.log('Post visibili nella pagina      : ' + rows.length);
    console.log('LEGITTIMI presenti              : ' + presenti.size + ' / 29 attesi');
    console.log('SCONOSCIUTI (selezionati ✓)     : ' + sconosciuti.length);
    console.log('MANCANTI (forse nel cestino!)   : ' + mancanti.length);
    console.log('══════════════════════════════════════════════');
    if (sconosciuti.length) { console.log('SCONOSCIUTI:'); console.table(sconosciuti); }
    if (mancanti.length) { console.log('MANCANTI — vai nel Cestino e riesegui questo script per ripristinarli:'); console.table(mancanti); }

    let msg = 'LEGITTIMI presenti: ' + presenti.size + ' / 29\n' +
              'SCONOSCIUTI (selezionati per il cestino): ' + sconosciuti.length + '\n' +
              'MANCANTI: ' + mancanti.length + '\n\n';
    if (mancanti.length) {
      msg += '⚠️ ' + mancanti.length + ' post legittimi NON sono in questa pagina!\n' +
             'Probabilmente sono nel CESTINO. Vai su:\n' +
             'Articoli → Cestino, ed esegui di nuovo questo script per ripristinarli.\n\n';
    }
    if (sconosciuti.length) {
      msg += 'Gli sconosciuti sono selezionati: CONTROLLA i titoli in console,\npoi "Azioni di gruppo" → "Sposta nel cestino" → Applica.\n\n';
    }
    if (!mancanti.length && !sconosciuti.length) {
      msg = '✅ PERFETTO: tutti i 29 post legittimi presenti, nessuno sconosciuto, nessun duplicato.';
    }
    alert(msg);
  }
})();
