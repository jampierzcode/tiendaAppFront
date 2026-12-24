import { useRef, useState } from "react";
import { apiTienda } from "../api/apiTienda";
import { avisar } from "./useAvisos";
import { usePolling } from "./usePolling";

/**
 * Sondea los mensajes de WhatsApp sin leer. Cuando llega uno nuevo avisa con
 * una notificación del navegador (y cambia el título de la pestaña).
 */
export function useMensajesSinLeer(activo: boolean) {
  const [sinLeer, setSinLeer] = useState(0);
  const anterior = useRef<number | null>(null);
  // El id más alto ya visto: el total no basta (lees dos, llega uno y «baja»).
  const ultimoId = useRef(0);

  usePolling(
    async () => {
      try {
        const r = await apiTienda.get("/whatsapp/unread");
        const n = Number(r.data.data.unread ?? 0);
        const id = Number(r.data.data.lastId ?? 0);
        const contacto: string | null = r.data.data.lastContact ?? null;
        if (anterior.current !== null && id > ultimoId.current) {
          // Misma etiqueta que el aviso push del servidor: si llegan los dos, se reemplazan.
          const negocio = window.location.pathname.match(/^\/b\/[^/]+/)?.[0] ?? "";
          avisar(
            n - anterior.current > 1 ? `${n - anterior.current} mensajes nuevos` : "Mensaje nuevo de un cliente",
            "Toca para abrir «Mensajes» y responder",
            contacto ? `chat-${contacto}` : "chat",
            negocio ? `${negocio}/chat` : undefined,
            undefined,
            `chat-msg-${id}`
          );
        }
        anterior.current = n;
        ultimoId.current = Math.max(ultimoId.current, id);
        setSinLeer(n);
      } catch {
        // red caída: se reintenta en el siguiente ciclo
      }
    },
    15000,
    activo,
    // Debe sonar y avisar aunque estés en otra pestaña.
    true
  );

  return sinLeer;
}
