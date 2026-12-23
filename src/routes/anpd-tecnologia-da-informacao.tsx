import { createFileRoute } from "@tanstack/react-router";
import { AnpdSalesPage } from "@/components/anpd-sales-page";
import { getAnpdCargo } from "@/config/anpd";
import {
  cargoJsonLd,
  cargoOgImageUrl,
  cargoSeoDescription,
  cargoSeoTitle,
  jsonLdScripts,
  shareMeta,
} from "@/config/seo";
import { absoluteUrl } from "@/config/launch";

const cargo = getAnpdCargo("anpd-tecnologia-da-informacao")!;

export const Route = createFileRoute("/anpd-tecnologia-da-informacao")({
  head: () => {
    const title = cargoSeoTitle(cargo);
    const description = cargoSeoDescription(cargo);
    const canonical = absoluteUrl(cargo.rota);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        ...shareMeta({
          title,
          description,
          url: canonical,
          image: cargoOgImageUrl(cargo),
          imageAlt: `Capa da apostila ANPD 2026/2027 · ${cargo.tituloCompleto}`,
        }),
      ],
      scripts: jsonLdScripts(cargoJsonLd(cargo)),
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: () => <AnpdSalesPage cargo={cargo} />,
});
