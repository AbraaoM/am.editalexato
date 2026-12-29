import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  COOKIE_CONSENT_SERVER,
  getCookieConsentSnapshot,
  setCookieConsent,
  subscribeCookieConsent,
  type CookieConsent,
} from "@/lib/tracking";

type Placement = "bottom" | "bottom-right" | "top" | "hidden";

export function CookieConsentBanner() {
  const { open } = useSyncExternalStore(
    subscribeCookieConsent,
    getCookieConsentSnapshot,
    () => COOKIE_CONSENT_SERVER,
  );
  if (!open) return null;
  return <ConsentBar />;
}

/** Aviso não modal: não prende o foco nem desloca o conteúdo da página. */
function ConsentBar() {
  const ref = useRef<HTMLElement>(null);
  const [placement, setPlacement] = useState<Placement>("bottom");
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Se o aviso cobrir os controles da amostra grátis, passa para o topo.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bar = ref.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const height = rect.height;
      const margin = 8;
      const controls = Array.from(
        document.querySelectorAll<HTMLElement>(
          '[data-testid="amostra-gratis"] form > div, [data-testid="amostra-gratis"] button[type="submit"], [data-testid="baixar-amostra"], a[data-hotmart-checkout], main a[href$="#amostra"], main a[href$="#avisos"]',
        ),
      ).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const overlaps = (top: number, left: number) => {
        const bottom = top + height;
        const right = left + rect.width;
        return controls.some((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.left < right && r.right > left && r.top < bottom + margin && r.bottom > top - margin
          );
        });
      };
      const bottomTop = window.innerHeight - 12 - height;
      const left = window.innerWidth >= 640 ? 16 : 12;
      const right = document.documentElement.clientWidth - left - rect.width;
      let next: Placement = "bottom";
      if (overlaps(bottomTop, left)) {
        if (window.innerWidth >= 1024 && !overlaps(bottomTop, right)) next = "bottom-right";
        else next = overlaps(12, left) ? "hidden" : "top";
      }
      if (next === "hidden" && bar.contains(document.activeElement)) next = "top";
      setPlacement((current) => (current === next ? current : next));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const choose = (choice: CookieConsent) => setCookieConsent(choice);
  const position =
    placement === "top"
      ? "top-[max(0.75rem,env(safe-area-inset-top))]"
      : "bottom-[max(0.75rem,env(safe-area-inset-bottom))]";

  return (
    <section
      ref={ref}
      aria-label="Preferências de cookies"
      data-testid="cookie-consent"
      data-placement={placement}
      inert={placement === "hidden"}
      className={`fixed z-50 rounded-lg border border-[#e3e2de] bg-white p-3 text-sm leading-snug text-[#37352f] shadow-[0_4px_18px_rgba(15,15,15,0.12)] sm:w-[440px] sm:p-4 ${
        placement === "bottom-right"
          ? "right-3 left-auto sm:right-4"
          : "right-3 left-3 sm:right-auto sm:left-4"
      } ${position} ${placement === "hidden" ? "invisible" : ""}`}
    >
      <div className="flex flex-col gap-2 sm:gap-3">
        <p>
          Usamos cookies para medir visitas e anúncios.{" "}
          <Link
            to="/privacidade"
            className="rounded-sm underline underline-offset-2 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#37352f]"
          >
            Privacidade
          </Link>
        </p>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
          <button
            type="button"
            onClick={() => choose("declined")}
            className="min-h-11 rounded-md border border-[#c8c6bf] bg-white px-4 font-medium text-[#37352f] hover:bg-[#f1f1ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#37352f]"
          >
            Recusar
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="min-h-11 rounded-md border border-[#37352f] bg-[#37352f] px-4 font-medium text-white hover:bg-[#22211e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#37352f]"
          >
            Aceitar
          </button>
        </div>
      </div>
    </section>
  );
}
