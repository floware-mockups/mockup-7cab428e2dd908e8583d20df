// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("DettaglioAvvisiCruscotto");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("DettaglioAvvisiCruscotto");
import { Button, Drawer, Card, Field, useTable, type DetailProps } from "../floware";

function data(testo: string) {__mk();
  const parti = testo.split("/");
  if (parti.length !== 3) return NaN;
  return new Date(Number(parti[2]), Number(parti[1]) - 1, Number(parti[0])).getTime();
}

export default function DettaglioAvvisiCruscotto({ pageId, rowIndex, close }: DetailProps) {__mk();
  const cruscotto = useTable(pageId);
  const avvisi = useTable("avvisi-esecutivi");
  const accertamenti = useTable("accertamenti-contabili");
  const scadenze = useTable("scadenze-avvisi");
  const riga = cruscotto?.rows[rowIndex];
  const leggi = (nome: string) => {__mk();
    const i = cruscotto ? cruscotto.column(nome) : -1;
    return riga && i >= 0 ? riga[i] || "" : "";
  };
  const indicatore = leggi("Indicatore");
  const testo = riga ? riga.join(" | ") : "";
  const iAcc = avvisi ? avvisi.column("Accertamento collegato") : -1;
  const iNumero = avvisi ? avvisi.column("Numero avviso") : -1;
  const iFase = avvisi ? avvisi.column("Fase") : -1;
  const iResiduo = avvisi ? avvisi.column("Residuo totale") : -1;
  const iAnag = accertamenti ? accertamenti.column("Numero accertamento") : -1;
  const iEsercizio = accertamenti ? accertamenti.column("Esercizio") : -1;
  const noti = new Set<string>();
  if (avvisi && iAcc >= 0) for (const r of avvisi.rows) {__mk();if (r[iAcc].trim()) noti.add(r[iAcc].trim());}
  if (accertamenti && iAnag >= 0) for (const r of accertamenti.rows) {__mk();if (r[iAnag].trim()) noti.add(r[iAnag].trim());}
  const esplicito = leggi("Numero accertamento").trim() || leggi("Accertamento collegato").trim();
  const numeri = esplicito ? [esplicito] : [...noti].filter((n) => (__mk(), testo.includes(n)));
  const iData = scadenze ? scadenze.column("Data") : -1;
  const iTipo = scadenze ? scadenze.column("Tipo scadenza") : -1;
  const iAvviso = scadenze ? scadenze.column("Numero avviso") : -1;
  const riferimento = new Date(2026, 11, 4).getTime();
  const limite = new Date(2027, 0, 3).getTime();
  const cercaScadenze = (tipo: string) => (__mk(), scadenze && iData >= 0 && iTipo >= 0 && iAvviso >= 0 ? scadenze.rows.filter((r) => {__mk();
    const giorno = data(r[iData]);
    if (tipo === "rate") return r[iTipo] === "Rata" && giorno < riferimento;
    if (tipo === "prescrizione") return r[iTipo] === "Prescrizione";
    return giorno >= riferimento && giorno <= limite;
  }).map((r) => (__mk(), r[iAvviso])) : []);
  let criterio = "";
  let selezionati: string[][] = [];
  if (avvisi && iAcc >= 0 && numeri.length > 0) {
    criterio = "Collegamento esatto tramite Accertamento collegato: " + numeri.join(", ") + ".";
    selezionati = avvisi.rows.filter((r) => (__mk(), numeri.includes(r[iAcc].trim())));
  } else if (avvisi) {
    const voce = indicatore.toLowerCase();
    if (voce.includes("scadenze") || voce.includes("rate scadute") || voce.includes("prescrizione")) {
      const tipo = voce.includes("rate scadute") ? "rate" : voce.includes("prescrizione") ? "prescrizione" : "periodo";
      const numeriAvviso = cercaScadenze(tipo);
      criterio = tipo === "rate" ? "Rate con data antecedente al 04/12/2026 nello scadenzario. Il mancato pagamento non è verificabile dai dati disponibili." : tipo === "prescrizione" ? "Avvisi con una scadenza di tipo Prescrizione registrata nello scadenzario; soglia e atti interruttivi non verificati." : "Avvisi con almeno una scadenza registrata dal 04/12/2026 al 03/01/2027 inclusi.";
      if (iAvviso < 0 || iData < 0 || iTipo < 0) criterio += " Scadenzario incompleto o non disponibile.";
      if (iNumero >= 0) selezionati = avvisi.rows.filter((r) => (__mk(), numeriAvviso.includes(r[iNumero])));
      const mancanti = [...new Set(numeriAvviso)].filter((n) => (__mk(), !avvisi.rows.some((r) => (__mk(), iNumero >= 0 && r[iNumero] === n))));
      if (mancanti.length) criterio += " Avvisi citati ma non presenti nell’elenco: " + mancanti.join(", ") + ".";
    } else if (voce.includes("sollecitare") || voce.includes("ader") || voce.includes("contenzioso")) {
      const fase = voce.includes("sollecitare") ? "Sollecitato" : voce.includes("ader") ? "Da affidare ad AdER" : "In contenzioso";
      criterio = "Selezione per fase esatta: " + fase + ".";
      if (fase === "Sollecitato") criterio += " Usata come approssimazione: non è disponibile un elenco distinto degli avvisi ancora da sollecitare.";
      if (iFase >= 0) selezionati = avvisi.rows.filter((r) => (__mk(), r[iFase] === fase));
    } else if (voce.includes("anno di emissione")) {
      const anno = leggi("Valore").split(":")[0].trim();
      criterio = "Anno di emissione " + anno + " ricavato dal prefisso del numero avviso, non dall’anno d’imposta.";
      if (iNumero >= 0 && anno.length === 4) selezionati = avvisi.rows.filter((r) => (__mk(), r[iNumero].startsWith("AV-" + anno.slice(2) + "-")));
    } else if (voce.includes("residuo")) {
      criterio = "Fascia di anzianità approssimata per esercizio contabile al 2026: fino a 1 anno = 0–1; da 1 a 3 anni = oltre 1 fino a 3; oltre 3 anni = più di 3. Solo avvisi con residuo totale positivo; non equivale al residuo tributo.";
      const ammessi = accertamenti && iAnag >= 0 && iEsercizio >= 0 ? accertamenti.rows.filter((r) => {__mk();
        const eta = 2026 - Number(r[iEsercizio]);
        return voce.includes("oltre") ? eta > 3 : voce.includes("fino") ? eta >= 0 && eta <= 1 : eta > 1 && eta <= 3;
      }).map((r) => (__mk(), r[iAnag])) : [];
      if (iAcc >= 0 && iResiduo >= 0) selezionati = avvisi.rows.filter((r) => (__mk(), ammessi.includes(r[iAcc]) && Number(r[iResiduo].replaceAll("€", "").split(".").join("").replace(",", ".").trim()) > 0));
    } else criterio = "Non sono disponibili collegamenti sufficienti per selezionare gli avvisi di questo indicatore, inclusi gli abbinamenti delle reversali.";
  }
  const campi = ["Numero avviso", "Contribuente", "Fase", "Notifica", "Tributo", "Residuo totale"];
  return <Drawer title={indicatore || "Dettaglio riscossione"} onClose={close} footer={<Button onClick={close}>Chiudi</Button>}><div className="grid gap-4">
    {cruscotto && riga && <Card title="Riga del cruscotto">{cruscotto.columns.map((c, i) => (__mk(), <Field key={c} label={c}>{riga[i]}</Field>))}</Card>}
    <p>{criterio || "Elenco avvisi non disponibile."}</p>
    <p className="text-sm text-(--mk-muted)">Dati dimostrativi parziali: i risultati non riconciliano necessariamente i totali aggregati. Riferimento: 04/12/2026.</p>
    <h3 className="font-semibold">Avvisi pertinenti: {selezionati.length}</h3>
    {!selezionati.length && <p>Nessun avviso individuato con questo criterio nei dati disponibili.</p>}
    {avvisi && selezionati.map((r, i) => (__mk(), <Card key={i} title={iNumero >= 0 ? r[iNumero] : "Avviso"}>{campi.map((c) => {__mk(); const k = avvisi.column(c); return <Field key={c} label={c}>{k >= 0 ? r[k] : "Non disponibile"}</Field>; })}<Field label="Accertamento collegato">{iAcc >= 0 ? r[iAcc] : "Non disponibile"}</Field></Card>))}
  </div></Drawer>;
}
