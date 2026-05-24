# Smart Garden V1 Design

## Obiettivo

Creare una prima versione di giardino smart per aiutare nella manutenzione dell'orto del nonno, partendo da irrigazione controllata da telefono, monitoraggio dell'umidita del terreno e automazione basata sul vegetale assegnato a ogni zona.

La V1 deve essere semplice, robusta e predisposta per crescere nel tempo verso automazioni, notifiche, meteo, storico dati e piu zone.

## Scope V1

Incluso:

- 2 zone di irrigazione attive.
- Predisposizione per una terza zona.
- Controllo manuale da telefono tramite dashboard web locale.
- Modalita automatica globale ON/OFF.
- Assegnazione di un vegetale a ogni zona.
- Catalogo vegetali con soglie numeriche iniziali.
- Irrigazione automatica quando una zona scende sotto la soglia minima del vegetale.
- Lettura umidita terreno per ogni zona attiva.
- Elettrovalvola indipendente per ogni zona.
- Protezioni base contro irrigazione troppo lunga o stati non sicuri.

Escluso dalla V1:

- Notifiche push.
- Integrazione meteo.
- Storico dati persistente.
- Controllo remoto fuori dalla rete Wi-Fi locale.
- App mobile nativa.

Queste funzioni sono candidate per versioni future.

## Architettura

Il sistema usa un approccio ibrido:

- Componenti idraulici seri da irrigazione per tubi, raccordi, filtro, gocciolatori ed elettrovalvole.
- ESP32 come centralina smart per leggere sensori, comandare valvole e servire la dashboard.

L'ESP32 viene installato in una scatola impermeabile vicino alla fonte d'acqua. Ogni zona ha una valvola normalmente chiusa. La centralina apre una sola zona alla volta e richiude automaticamente dopo un tempo massimo configurato.

Schema logico:

```text
Telefono
  |
  | Wi-Fi locale
  v
ESP32 nella scatola IP65/IP67
  |-- sensore umidita zona 1
  |-- sensore umidita zona 2
  |-- uscita valvola zona 1
  |-- uscita valvola zona 2
  |-- uscita predisposta zona 3
```

## Componenti

Componenti principali:

- 1 ESP32 DevKit con Wi-Fi.
- 1 alimentatore 12V DC per elettrovalvole.
- 1 convertitore 12V DC -> 5V DC o USB per alimentare ESP32.
- 2 elettrovalvole 12V DC normalmente chiuse.
- Predisposizione fisica ed elettrica per una terza elettrovalvola.
- 1 modulo rele o driver MOSFET a 3 canali.
- 2 sensori capacitivi di umidita del terreno.
- 1 scatola IP65/IP67.
- Pressacavi, morsetti, connettori stagni e fusibile lato 12V.
- Filtro, tubi, raccordi e gocciolatori da irrigazione.

Scelta elettrica:

- Le valvole devono essere a 12V DC per ridurre il rischio vicino ad acqua e terreno.
- La 230V, se necessaria, deve fermarsi prima dell'alimentatore e restare protetta in modo adeguato.

## Dashboard V1

La dashboard deve essere accessibile da telefono sulla rete Wi-Fi locale e mostrare:

- Stato zona: spenta, accesa, errore.
- Vegetale assegnato a ogni zona.
- Valore umidita terreno per ogni zona attiva.
- Soglia minima e soglia target del vegetale assegnato.
- Pulsante Bagna per ogni zona.
- Pulsante Stop.
- Interruttore Auto ON/OFF.
- Timer massimo di irrigazione.
- Ultimo aggiornamento ricevuto dalla centralina.

Nella V1 la dashboard viene servita direttamente dall'ESP32. Non e previsto un server locale separato.

La V1 non richiede login se usata solo sulla rete locale. Se in futuro viene esposto accesso remoto, autenticazione e sicurezza diventano obbligatorie.

## Logica Di Funzionamento

Comportamento base:

1. All'avvio, ESP32 forza tutte le valvole su OFF.
2. ESP32 legge i sensori a intervalli regolari.
3. La dashboard mostra stato e umidita delle zone.
4. Quando l'utente preme Bagna su una zona, ESP32 chiude eventuali altre zone e apre solo quella richiesta.
5. Parte un timer locale di sicurezza.
6. Alla scadenza del timer, ESP32 chiude la valvola.
7. Il pulsante Stop chiude immediatamente tutte le valvole.
8. Se il Wi-Fi cade, il timer locale continua e chiude comunque la valvola.
9. Se ESP32 si riavvia, tutte le valvole ripartono chiuse.

## Catalogo Vegetali

La V1 include un catalogo iniziale ampio ma modificabile. Ogni vegetale definisce:

- Nome.
- Categoria.
- Soglia minima umidita: sotto questo valore la zona richiede irrigazione.
- Soglia target umidita: al raggiungimento di questo valore la zona si ferma.
- Durata massima irrigazione.
- Pausa minima dopo irrigazione.
- Note pratiche.

Le soglie sono valori percentuali relativi letti dal sistema, non misure agronomiche assolute. I sensori economici di umidita danno valori da calibrare sul terreno reale, quindi le soglie iniziali sono una base pratica da correggere dopo alcuni giorni di osservazione.

## Automazione Per Coltura

La modalita automatica funziona solo quando Auto e attivo.

Ogni ciclo:

1. ESP32 legge l'umidita di tutte le zone.
2. Ignora zone senza vegetale assegnato.
3. Ignora zone con automazione disattivata.
4. Ignora zone ancora in pausa dopo un ciclo precedente.
5. Trova le zone sotto la soglia minima del vegetale assegnato.
6. Calcola il deficit di ogni zona: soglia minima meno umidita corrente.
7. Irriga la zona con deficit maggiore, quindi la piu secca rispetto al proprio vegetale.
8. Tiene chiuse tutte le altre zone.
9. Ferma la zona quando raggiunge la soglia target.
10. Ferma comunque la zona alla scadenza della durata massima.
11. Registra l'ultimo ciclo e applica la pausa minima prima di una nuova irrigazione.

Esempio:

- Zona 1, pomodoro: umidita 30%, soglia minima 35%, deficit 5.
- Zona 2, insalata: umidita 35%, soglia minima 45%, deficit 10.
- Parte prima la zona 2 perche il deficit e maggiore.

## Sicurezza E Affidabilita

Requisiti minimi:

- Valvole normalmente chiuse.
- Una sola zona attiva alla volta.
- Limite massimo irrigazione per zona, inizialmente 10 minuti configurabili.
- Pausa minima dopo ogni irrigazione automatica.
- Stato iniziale sempre OFF.
- Spegnimento di tutte le valvole su errore critico o riavvio.
- Pulsante Stop che chiude tutte le zone e sospende l'azione in corso.
- Modalita Auto ON/OFF per sospendere l'automazione senza perdere configurazione.
- Se il sensore non cambia durante l'irrigazione, la durata massima chiude comunque la zona.
- Scatola IP65/IP67 con pressacavi.
- Fusibile sul ramo 12V.
- Cablaggi ordinati e separazione chiara tra bassa tensione e qualsiasi tratto 230V.
- Dashboard con stato leggibile e ultimo aggiornamento.

## Test

Sequenza di test consigliata:

1. Test ESP32 con LED al posto delle valvole.
2. Test lettura sensori a banco.
3. Test apertura e chiusura valvole senza acqua.
4. Test con acqua per pochi minuti.
5. Test su una sola zona dell'orto.
6. Test timer massimo e pulsante Stop.
7. Test assegnazione vegetale e soglie.
8. Test priorita piu secca prima.
9. Collegamento seconda zona.
10. Verifica dopo alcuni giorni dei valori di umidita e delle durate reali di irrigazione.

## Roadmap

Possibili evoluzioni:

- Programmazione oraria.
- Notifiche in caso di umidita bassa, errore sensore o valvola attiva troppo a lungo.
- Storico dati.
- Integrazione meteo per evitare irrigazione prima/dopo pioggia.
- Accesso remoto sicuro.
- Terza zona attiva e ulteriori zone future.
- Pulsanti fisici per permettere al nonno di usare il sistema senza telefono.

## Decisioni Aperte

- Numero finale di zone fisiche da predisporre nei tubi.
- Modello esatto delle elettrovalvole.
- Posizione fisica dei sensori nel terreno per ogni coltura.
- Soglie definitive dei vegetali, da confermare dopo calibrazione sul campo.

## Riferimenti Agronomici

Le soglie iniziali del catalogo devono riflettere linee guida pratiche, non valori assoluti:

- University of Minnesota Extension: irrigare quando il terreno e asciutto circa 2 pollici sotto la superficie, evitando sia siccita sia ristagno.
- RHS: molte verdure hanno bisogno di umidita costante alle radici; lo stress idrico puo causare crescita debole o prefioritura.
- Utah State University Extension: colture a foglia come lattuga e spinaci richiedono irrigazioni frequenti e sono sensibili allo stress idrico.
- Utah State University Extension: pomodori, peperoni e melanzane richiedono irrigazione regolare e uniforme durante la stagione.
- UGA Cooperative Extension: goccia e tubi porosi aiutano a bagnare vicino alla pianta e ridurre sprechi e sovra-irrigazione.
