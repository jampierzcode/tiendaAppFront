/**
 * Campaña de registro: de qué anuncio (o tarjeta de plan de la web) llegó el
 * dueño. Se lee de la URL de /suscripcion:
 *
 *   /suscripcion?plan=qr&tipo=resto&utm_source=facebook&utm_campaign=qr-diciembre
 *
 * - `plan`: qr | pedidos | pdv | ia (con alias tolerantes, p. ej. carta → qr).
 * - `tipo`: resto | tienda, para que el wizard ya abra en el rubro del anuncio.
 *
 * Se guarda la primera campaña que lo trajo (localStorage): si vuelve otro día
 * sin parámetros, sigue contando para el anuncio original.
 */

export type Interes = "qr" | "pedidos" | "pdv" | "ia";

export interface Campania {
  interes?: Interes;
  tipo?: "restaurant" | "retail";
  source?: string;
  campaign?: string;
}

const CLAVE = "campania_registro";

const ALIAS_INTERES: Record<string, Interes> = {
  qr: "qr",
  carta: "qr",
  menu: "qr",
  catalogo: "qr",
  pedidos: "pedidos",
  online: "pedidos",
  delivery: "pedidos",
  pdv: "pdv",
  pos: "pdv",
  caja: "pdv",
  ia: "ia",
  "pedidos-ia": "ia",
  pedidos_ia: "ia",
  bot: "ia",
};

const ALIAS_TIPO: Record<string, Campania["tipo"]> = {
  resto: "restaurant",
  restaurante: "restaurant",
  restaurant: "restaurant",
  tienda: "retail",
  shop: "retail",
  retail: "retail",
};

/** Texto libre de la URL: sin espacios raros y dentro del largo que acepta la API. */
const limpio = (v: string | null, max: number) => {
  const t = (v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
  return t || undefined;
};

export const ETIQUETA_INTERES: Record<Interes, string> = {
  qr: "QR / Carta digital",
  pedidos: "Pedidos en línea",
  pdv: "Punto de venta",
  ia: "Pedidos + IA",
};

function desdeUrl(search: string): Campania {
  const q = new URLSearchParams(search);
  const plan = (q.get("plan") ?? "").trim().toLowerCase();
  const tipo = (q.get("tipo") ?? "").trim().toLowerCase();
  return {
    interes: ALIAS_INTERES[plan],
    tipo: ALIAS_TIPO[tipo],
    source: limpio(q.get("utm_source"), 60),
    campaign: limpio(q.get("utm_campaign"), 80),
  };
}

const vacia = (c: Campania) => !c.interes && !c.tipo && !c.source && !c.campaign;

/** Campaña vigente: la de la URL si trae algo; si no, la guardada antes. */
export function leerCampania(search: string): Campania {
  const actual = desdeUrl(search);
  try {
    if (!vacia(actual)) {
      localStorage.setItem(CLAVE, JSON.stringify(actual));
      return actual;
    }
    const guardada = localStorage.getItem(CLAVE);
    if (!guardada) return {};
    // Se vuelve a validar: un valor inválido haría fallar el registro entero.
    const g = JSON.parse(guardada) as Record<string, string | undefined>;
    return {
      interes: ALIAS_INTERES[g.interes ?? ""],
      tipo: ALIAS_TIPO[g.tipo ?? ""],
      source: limpio(g.source ?? null, 60),
      campaign: limpio(g.campaign ?? null, 80),
    };
  } catch {
    // Ventana privada o almacenamiento bloqueado: vale solo la URL.
    return actual;
  }
}

/** Tras registrarse ya no hace falta: el negocio la tiene guardada. */
export function olvidarCampania() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* nada que limpiar */
  }
}
