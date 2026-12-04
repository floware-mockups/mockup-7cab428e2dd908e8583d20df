// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("DettaglioAvvisiAccertamento");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("DettaglioAvvisiAccertamento");
import { Button, Drawer, Field, Card, useTable, type DetailProps } from "../floware";

export default function DettaglioAvvisiAccertamento({ pageId, rowIndex, close }: DetailProps) {__mk();
  const accertamenti = useTable(pageId);
  const avvisi = useTable("avvisi-esecutivi");
  const riga = accertamenti?.rows[rowIndex];
  const iNumero = accertamenti ? accertamenti.column("Numero accertamento") : -1;
  const numero = riga && iNumero >= 0 ? riga[iNumero].trim() : "";
  const iCollegamento = avvisi ? avvisi.column("Accertamento collegato") : -1;
  const collegati = avvisi && iCollegamento >= 0 && numero ? avvisi.rows.filter((r) => (__mk(), r[iCollegamento].trim() === numero)) : [];
  const campi = ["Numero avviso", "Contribuente", "Anno d'imposta", "Fase", "Notifica", "Tributo", "Residuo totale"];
  return (
    <Drawer title={numero ? "Accertamento " + numero : "Dettaglio accertamento"} onClose={close} footer={<Button onClick={close}>Chiudi</Button>}>
      <div className="grid gap-4">
        {!accertamenti || !riga || iNumero < 0 || !numero ? (
          <p>Numero accertamento non disponibile: impossibile individuare gli avvisi collegati.</p>
        ) : (
          <>
            <Card title="Dati dell’accertamento">
              <div className="grid gap-2">
                {accertamenti.columns.map((colonna, indice) => (__mk(), <Field key={colonna} label={colonna}>{riga[indice] || "Non disponibile"}</Field>))}
              </div>
            </Card>
            {!avvisi || iCollegamento < 0 ? (
              <p>Elenco avvisi non disponibile: manca la pagina Avvisi esecutivi o la colonna Accertamento collegato.</p>
            ) : (
              <section className="grid gap-3">
                <h3 className="font-semibold">Avvisi collegati: {collegati.length}</h3>
                {collegati.length === 0 && <p>Nessun avviso collegato all’accertamento {numero}.</p>}
                {collegati.map((avviso, indice) => (
                  (__mk(), <Card key={indice} title={"Avviso collegato " + (indice + 1)}>
                    <div className="grid gap-2">
                      {campi.map((campo) => {__mk();
                        const iCampo = avvisi.column(campo);
                        return <Field key={campo} label={campo === "Notifica" ? "Data di notifica" : campo}>{iCampo >= 0 ? avviso[iCampo] || "Non disponibile" : "Non disponibile"}</Field>;
                      })}
                    </div>
                  </Card>)
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </Drawer>
  );
}
