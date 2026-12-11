import { useLocation } from "react-router-dom";
import StoreHome from "./StoreHome";
import StoreLayout from "./StoreLayout";
import MenuLayout from "./menu/MenuLayout";
import MenuPage from "./menu/MenuPage";
import { useStore } from "./StoreContext";

/**
 * Decide qué cara tiene la tienda según el tipo de negocio: la tienda de
 * catálogo de siempre, o la carta digital del restaurante. Mientras carga se
 * usa el layout de tienda, que ya sabe pintar su propio esqueleto.
 *
 * Con la suscripción vencida la carta no se muestra (solo el seguimiento de
 * pedidos ya hechos, para no dejar a un cliente sin saber de su pedido).
 */
export default function StoreGate() {
  const { tienda } = useStore();
  const { pathname } = useLocation();
  if (tienda?.suspendida && !pathname.includes("/pedido/")) return <TiendaSuspendida />;
  return tienda?.businessType === "restaurant" ? <MenuLayout /> : <StoreLayout />;
}

export function StoreIndex() {
  const { tienda } = useStore();
  return tienda?.businessType === "restaurant" ? <MenuPage /> : <StoreHome />;
}

function TiendaSuspendida() {
  const { tienda } = useStore();
  if (!tienda) return null;
  const esCarta = tienda.businessType === "restaurant";
  const whatsapp = tienda.whatsappPhone
    ? `https://wa.me/${tienda.whatsappPhone.replace(/\D/g, "")}`
    : null;

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-6 text-center">
      <div className="max-w-sm">
        {tienda.logoUrl ? (
          <img
            src={tienda.logoUrl}
            alt={tienda.name}
            className="mx-auto mb-4 h-20 w-20 rounded-2xl object-cover"
          />
        ) : (
          <div
            className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-2xl text-3xl font-extrabold text-white"
            style={{ background: tienda.primaryColor }}
          >
            {tienda.name.charAt(0).toUpperCase()}
          </div>
        )}
        <h1 className="text-[22px] font-extrabold text-ink">{tienda.name}</h1>
        <p className="mt-2 text-[14.5px] text-muted">
          {esCarta
            ? "La carta digital no está disponible por ahora."
            : "La tienda en línea no está disponible por ahora."}
        </p>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block rounded-xl px-5 py-3 text-[14.5px] font-semibold text-white"
            style={{ background: tienda.primaryColor }}
          >
            Escribir por WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
