import { createFileRoute } from "@tanstack/react-router";
import { AnpdSalesPage } from "@/components/anpd-sales-page";
import { anpdSeoDescription, anpdSeoTitle, getAnpdCargo } from "@/config/anpd";
import { absoluteUrl } from "@/config/launch";

const cargo = getAnpdCargo("anpd-tecnologia-da-informacao")!;

export const Route = createFileRoute("/anpd-tecnologia-da-informacao")({
  head: () => {
    const title = anpdSeoTitle(cargo);
    const description = anpdSeoDescription(cargo);
    const canonical = absoluteUrl(cargo.rota);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: canonical },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: () => <AnpdSalesPage cargo={cargo} />,
});
