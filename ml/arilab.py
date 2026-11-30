"""Utilidades compartidas por los cuadernos. La API carga este módulo."""
import json
import pathlib
import re
import unicodedata

import joblib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
MODELS = ROOT / "web" / "models"  # métricas y datos que muestra la web
API_MODELS = ROOT / "api" / "models"
SEED = 42


def normalizar(texto: str) -> str:
    sin_tildes = "".join(c for c in unicodedata.normalize("NFD", texto.lower()) if not unicodedata.combining(c))
    return re.sub(r"[0-9]+", "0", sin_tildes)


def analizar(texto: str) -> list[str]:
    """Palabras, bigramas y prefijos de 5 letras (una forma simple de lematizar)."""
    t = re.findall(r"[a-z0-9]+", normalizar(texto))
    return t + [f"{a}_{b}" for a, b in zip(t, t[1:])] + [f"p:{w[:5]}" for w in t if len(w) > 5]


def crear_modelo(C: float = 5.0, max_features: int = 6000) -> Pipeline:
    return Pipeline([
        ("tfidf", TfidfVectorizer(analyzer=analizar, sublinear_tf=True, min_df=2, max_features=max_features)),
        ("clf", LogisticRegression(C=C, max_iter=3000)),
    ])


def exportar(modelo: Pipeline, nombre: str) -> pathlib.Path:
    """Guarda el modelo entrenado para que lo cargue la API (api/main.py)."""
    API_MODELS.mkdir(parents=True, exist_ok=True)
    ruta = API_MODELS / f"{nombre}.joblib"
    joblib.dump(modelo, ruta, compress=3)
    return ruta


def oraciones(texto: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", texto) if s.strip()]


def mejores(modelo, texto: str, k: int = 3) -> list[dict]:
    p = modelo.predict_proba([texto])[0]
    return [{"clase": str(modelo.classes_[i]), "p": float(p[i])} for i in p.argsort()[::-1][:k]]


UMBRAL_OTRO = 0.6
CONECTOR_CAUSAL = re.compile(r"porque|debid[oa]|causa|razon|origin|obedec|se debe|gener|produj|present[oa] por|ya que|puesto que|por un|fall|motivo de")


def fuera_de_alcance(modelo_alcance, texto: str) -> bool:
    """True si el texto no parece uno de los 10 motivos (probabilidad de «otro» ≥ UMBRAL_OTRO)."""
    p = modelo_alcance.predict_proba([texto])[0]
    return bool(p[list(modelo_alcance.classes_).index("otro")] >= UMBRAL_OTRO)


def evidencias(criterio, motivo_resp, texto: str, motivo: str, criterios, umbral: float, umbral_motivo: float) -> dict:
    """Para cada criterio, la oración que mejor lo justifica (o None)."""
    ev: dict = {c: None for c in criterios}

    def marcar(c, oracion, p):
        if ev[c] is None or ev[c]["p"] < p:
            ev[c] = {"oracion": oracion, "p": p}

    for s in oraciones(texto):
        c = mejores(criterio, s, 1)[0]
        causal = c["clase"] != "causa" or CONECTOR_CAUSAL.search(normalizar(s))
        if c["p"] >= umbral and c["clase"] in ev and c["clase"] != "motivo" and causal:
            marcar(c["clase"], s, c["p"])
        m = mejores(motivo_resp, s, 1)[0]
        if m["p"] >= umbral_motivo and m["clase"] == motivo:
            marcar("motivo", s, m["p"])
    return ev


# ---------------- Reparación de etiquetas de banking77-es-la ----------------
# El archivo publicado trae cientos de variantes de las 77 etiquetas. Las filas siguen agrupadas por intención
# (como en BANKING77) y la prueba tiene exactamente 40 por intención: se usa esa estructura para reasignarlas.
ALIAS_77 = [  # (patrón en las variantes, nombre canónico)
    (r"debito_?directo|debito_no_reconocido|cargo_directo", "pago_por_debito_directo_no_reconocido"),
    (r"(codigo|contrasena|clave).*olvidad|passcode_forgotten", "codigo_de_acceso_olvidado"),
    (r"retir(o|ada).*(rechazad|declinad|denegad|desaprobad|desechad)|declined_cash", "retiro_de_efectivo_rechazado"),
    (r"pago.*tarjeta.*(pendiente|espera|proceso|pending)|pending_card", "pago_de_tarjeta_pendiente"),
    (r"telefono.*(perdido|robado)|lost_or_stolen_phone", "telefono_perdido_o_robado"),
    (r"solicit.*reembolso|request_refund", "solicitar_reembolso"),
    (r"transferencia_(declinada|rechazada|denegada)|declined_transfer", "transferencia_rechazada"),
    (r"reembolso_no|refund_not", "reembolso_no_aparece"),
    (r"^recarga(r)?_con_tarjeta|topping_up_by_card", "recargar_con_tarjeta"),
    (r"limites?.*(desechable|descartable)|disposable_card_limits", "limites_de_tarjeta_desechable"),
]


def _clave(etiqueta: str) -> str:
    k = re.sub(r"\s+", "_", normalizar(etiqueta).strip()).rstrip(".")
    return next((nombre for patron, nombre in ALIAS_77 if re.search(patron, k)), k)


def reparar_banking77(train, test, minimo: int = 30):
    """Devuelve copias de train/test con 77 etiquetas y un reporte de la reparación."""
    from collections import Counter

    claves_test = [_clave(e) for e in test.rotulo]
    nombres = [Counter(claves_test[i * 40:(i + 1) * 40]).most_common(1)[0][0] for i in range(77)]
    assert len(set(nombres)) == 77, "La prueba no tiene 77 bloques distintos"
    votos: dict[str, Counter] = {}
    for i, k in enumerate(claves_test):
        votos.setdefault(k, Counter())[i // 40] += 1
    vistas = [votos[k].most_common(1)[0][0] if k in votos else None for k in map(_clave, train.rotulo)]

    # Programación dinámica: 77 tramos contiguos, en el orden de la prueba, que maximizan coincidencias.
    n = len(vistas)
    acum = np.zeros((77, n + 1))
    for j, c in enumerate(vistas):
        acum[:, j + 1] = acum[:, j]
        if c is not None:
            acum[c, j + 1] += 1
    mejor = np.full((77, n + 1), -np.inf)
    inicio = np.zeros((77, n + 1), int)
    mejor[0, minimo:] = acum[0, minimo:]
    for c in range(1, 77):
        top, arg = -np.inf, 0
        for fin in range((c + 1) * minimo, n + 1):
            i = fin - minimo
            if mejor[c - 1, i] - acum[c, i] > top:
                top, arg = mejor[c - 1, i] - acum[c, i], i
            mejor[c, fin], inicio[c, fin] = top + acum[c, fin], arg
    asignada, fin = [""] * n, n
    for c in range(76, -1, -1):
        ini = inicio[c, fin] if c else 0
        asignada[ini:fin] = [nombres[c]] * (fin - ini)
        fin = ini
    conocidas = sum(v is not None for v in vistas)
    reporte = {"variantes_originales": int(train.rotulo.nunique()), "intenciones": len(set(asignada)),
               "acuerdo_con_etiquetas_reconocidas": round(float(mejor[76, n] / conocidas), 4),
               "filas_reconocidas": round(conocidas / n, 4)}
    return (train.assign(rotulo=asignada),
            test.assign(rotulo=[nombres[i // 40] for i in range(len(test))]), reporte)
