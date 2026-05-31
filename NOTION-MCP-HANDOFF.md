# Passaggio di consegne — Costruzione di un MCP Notion personale

> File di handoff per riaprire il lavoro in una **nuova sessione locale** di Claude Code
> (sul computer di Riccardo), dove Claude ha accesso in scrittura ai file reali.
> Generato il 2026-05-31.

---

## 1. Obiettivo in una riga

Costruire un **server MCP per Notion personale, leggero e self-hosted**, posseduto e
controllato da me (Riccardo), come alternativa più affidabile all'MCP Notion ufficiale
(che è poco mantenuto e mi dà spesso problemi di lentezza/errori).

## 2. Perché lo facciamo

- Uso Notion molto spesso tramite MCP, ma quello **ufficiale dà problemi** (lento,
  pesante in token, soggetto a errori; la versione open source ufficiale **non è più
  mantenuta attivamente**).
- Voglio una soluzione **mia**: codice leggibile, che gira **solo sul mio computer** con
  **la mia sola chiave Notion**, senza terzi di mezzo → massima sicurezza dei dati.

## 3. Cosa abbiamo deciso (strategia confermata)

1. **Non riscrivere tutto da zero** (rischioso). Partire dal miglior progetto open source
   esistente come scheletro, **alleggerirlo** tenendo solo ciò che serve, e innestare le
   idee migliori degli altri.
2. **Base di partenza scelta: `Easy Notion MCP` (Grey-Iris)** → è il più leggero
   (~92% di token in meno dell'ufficiale), il più attivamente mantenuto, licenza MIT,
   copre già tutte le funzioni che mi servono.
3. **Idea da innestare da `Better Notion MCP` (n24q02m):** le "azioni furbe" che
   accorpano più chiamate in una sola (meno passaggi = meno errori).
4. **Funzioni che mi servono davvero** (tenere solo queste, togliere il resto):
   - ✅ Leggere e cercare nel workspace
   - ✅ Creare e modificare pagine
   - ✅ Gestire i database (leggere/scrivere righe, proprietà)
   - ❌ (Per ora non servono: upload file, gestione utenti avanzata, viste complesse — da
     valutare/eliminare per snellire.)
5. **Dove gira:** in **locale** sul mio PC (gratis, sicuro, Claude lo invoca da solo
   quando serve). In futuro, se servirà l'accesso da cloud/telefono, si potrà spostare su
   un piccolo server.
6. **Codice su GitHub:** sì, come archivio personale. **MAI** caricare la chiave Notion
   su GitHub — resta solo in locale, in un file di configurazione privato (es. `.env`).

## 4. Risultati della ricerca (i 3 candidati analizzati)

Tutti **open source, licenza MIT, scritti in TypeScript** (quindi mescolabili).

| | Easy Notion MCP | Better Notion MCP | suekou (mcp-notion-server) |
|---|---|---|---|
| Filosofia | "Scrivi in markdown, lui traduce" | Poche azioni "tutto-in-uno" | Doppio livello: facile + avanzato |
| Leggerezza | ⭐ ~92% token in meno | ~77% in meno | Risposte compatte |
| N° strumenti | 42 granulari | 10 azioni composite (44 sotto-azioni) | Misti (semplici + grezzi) |
| Pagine/Database | Coperti bene | Coperti bene | Coperti, schema DB curato |
| Manutenzione | ⭐ Attiva (v0.9.3, mag 2026) | Attiva | Attiva (API recente) |
| Autenticazione | Token o OAuth | Token o OAuth | Solo token |

**Link ai repository:**
- Easy Notion MCP (base scelta): https://github.com/Grey-Iris/easy-notion-mcp
- Better Notion MCP (idee da rubare): https://github.com/n24q02m/better-notion-mcp
- suekou / mcp-notion-server: https://github.com/suekou/mcp-notion-server
- Notion MCP ufficiale (da NON usare come base): https://github.com/makenotion/notion-mcp-server

## 5. Piano operativo (cosa farà la nuova sessione locale)

1. Scaricare/clonare `Easy Notion MCP` come punto di partenza in una cartella di lavoro.
2. **Revisione di sicurezza**: leggere il codice per capire esattamente cosa fa con i
   dati (a chi si connette, dove finisce la chiave). Confermare che parla solo con
   l'API ufficiale di Notion.
3. **Alleggerire**: rimuovere gli strumenti non necessari, lasciando solo
   leggere/cercare, creare/modificare pagine, gestire database.
4. (Opzionale) Innestare 1-2 "azioni composite" stile Better Notion dove conviene.
5. Configurare l'autenticazione con **token Notion in un file `.env` locale** (mai su Git).
6. **Collegare l'MCP a Claude Code** (modifica del file di configurazione MCP locale) e
   testare le tre funzioni dal vivo.
7. Inizializzare un repo Git e fare commit (senza `.env`), pronto per il push su GitHub.

## 6. Note di sicurezza (importanti)

- La **chiave/token Notion NON deve mai** finire su GitHub. Va in `.env` (incluso in
  `.gitignore`).
- Prima di usare codice di terzi, **leggerlo** per confermare che non invii dati altrove.
- Dare all'integrazione Notion **solo i permessi sulle pagine/database che servono**.

---

## 7. ⬇️ PROMPT DI LANCIO — da incollare nella nuova sessione locale di Claude Code

> Copia tutto il blocco qui sotto e incollalo come primo messaggio nella nuova chat
> locale (Claude Code aperto in una cartella del tuo computer dove vuoi creare il progetto).

```
Ciao. Riprendiamo un lavoro già pianificato in una sessione precedente. Leggi prima
questo contesto e poi procedi.

OBIETTIVO: costruire un server MCP per Notion personale, leggero e self-hosted, che gira
solo sul mio computer con la mia chiave Notion, come alternativa più affidabile all'MCP
ufficiale (lento e poco mantenuto).

STRATEGIA GIÀ DECISA (non ridiscuterla, eseguila):
1. NON riscrivere da zero. Parti dal progetto open source "Easy Notion MCP" di Grey-Iris
   (https://github.com/Grey-Iris/easy-notion-mcp, TypeScript, licenza MIT) come scheletro.
2. Tieni SOLO queste funzioni, rimuovi il resto per alleggerire:
   - leggere e cercare nel workspace
   - creare e modificare pagine
   - gestire i database (righe e proprietà)
3. Se utile, innesta 1-2 "azioni composite" ispirate a "Better Notion MCP"
   (https://github.com/n24q02m/better-notion-mcp) per ridurre i passaggi.

VINCOLI DI SICUREZZA (rispettali sempre):
- La chiave/token Notion va SOLO in un file .env locale, mai su GitHub. Aggiungi .env al
  .gitignore.
- Prima di usare il codice di terzi, leggilo e conferma che si connette solo all'API
  ufficiale di Notion e non invia dati altrove. Spiegamelo a parole semplici.
- Dammi sempre risposte brevi, puntuali e in linguaggio NON tecnico (non sono uno
  sviluppatore): spiegami ogni passo prima di farlo.

PASSI DA SEGUIRE:
1. Crea una cartella di lavoro per il progetto (es. "notion-mcp-personale") e scarica/clona
   lì dentro Easy Notion MCP come base.
2. Fai una revisione di sicurezza del codice e riassumimela in modo semplice.
3. Alleggerisci il progetto tenendo solo le 3 funzioni elencate sopra.
4. Aiutami a creare un'integrazione Notion e a ottenere il token; spiegami dove cliccare.
   Poi configura il token nel file .env locale.
5. Collega l'MCP a Claude Code (modifica la configurazione MCP) e testiamo insieme le 3
   funzioni dal vivo su una pagina/database di prova.
6. Inizializza Git, fai commit (senza .env) e preparami il comando per pubblicarlo su un
   mio repository GitHub.

Prima di iniziare a scrivere o eseguire qualcosa, conferma che hai capito e dimmi qual è
il primo passo. Procedi un passo alla volta, chiedendomi conferma quando serve la mia
azione (es. incollare il token, cliccare su Notion).
```

---

## 8. Stato attuale del lavoro

- [x] Ricerca e confronto dei migliori MCP Notion della community
- [x] Scelta della base (Easy Notion MCP) e della strategia
- [x] Definizione delle funzioni necessarie e dei vincoli di sicurezza
- [ ] Download della base nel computer locale
- [ ] Revisione di sicurezza del codice
- [ ] Alleggerimento alle 3 funzioni
- [ ] Configurazione token Notion (.env)
- [ ] Collegamento a Claude Code e test dal vivo
- [ ] Commit + pubblicazione su GitHub
