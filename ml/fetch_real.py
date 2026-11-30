"""Descarga las quejas reales de Banco de Occidente (SFC, datos.gov.co, conjunto xyy7-rn7p)."""
import datetime as dt
import json
import pathlib
import urllib.parse
import urllib.request

DATASET = "xyy7-rn7p"
BASE = f"https://www.datos.gov.co/resource/{DATASET}.json"
WHERE = 'tipo_entidad="1" and codigo_entidad="23"'  # Banco de Occidente
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "quejas_reales.json"


def query(group: str) -> list[dict]:
    params = {"$select": f"{group},sum(cantidad_quejas_recibidas::number) as n", "$where": WHERE,
              "$group": group, "$order": group, "$limit": 50000}
    with urllib.request.urlopen(f"{BASE}?{urllib.parse.urlencode(params)}", timeout=60) as r:
        rows = json.load(r)
    return [{**row, "n": int(float(row["n"]))} for row in rows]


def main() -> None:
    monthly = query("a_o_creacion,mes_creacion")
    months = sorted(({"mes": f'{r["a_o_creacion"]}-{int(r["mes_creacion"]):02d}', "n": r["n"]} for r in monthly),
                    key=lambda r: r["mes"])
    OUT.write_text(json.dumps({
        "fuente": "Superintendencia Financiera de Colombia, quejas en Smartsupervision",
        "url": f"https://www.datos.gov.co/d/{DATASET}",
        "entidad": "Banco de Occidente (tipo 1, código 23)",
        "consultadoEl": dt.date.today().isoformat(),
        "meses": months,
        "motivoProducto": query("motivo,producto"),
    }, ensure_ascii=False, indent=1))
    print(len(months), "meses:", months[0], "->", months[-1])
    print(months[-8:])


if __name__ == "__main__":
    main()
