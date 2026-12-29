import { createFileRoute } from "@tanstack/react-router";
import { absoluteUrl } from "@/config/launch";
import { AVISO_LEGAL } from "@/data/catalog";
import { CONTATO_PRIVACIDADE, CONTROLADOR, LegalPage, Section } from "@/components/legal-page";

export const Route = createFileRoute("/termos")({
  head: () => ({ meta: [{ title: "EditalExato · Termos de uso" }], links: [{ rel: "canonical", href: absoluteUrl("/termos") }] }),
  component: Termos,
});

function Termos() {
  return (
    <LegalPage title="Termos de uso">
      <Section title="1. Quem somos">
        <p>O EditalExato é um site que apresenta apostilas de estudo para concursos públicos. Responsável: {CONTROLADOR}.</p>
        <p>Contato: {CONTATO_PRIVACIDADE}.</p>
      </Section>
      <Section title="2. O que o material é e o que não é">
        <p>{AVISO_LEGAL}</p>
        <p>
          O material é elaborado de forma independente, a partir do edital publicado. Não é material oficial. As
          questões são inéditas, escritas para a apostila, e não são questões de provas anteriores. Datas, cargos e regras
          do concurso podem mudar por retificação, e quem decide é o edital oficial.
        </p>
      </Section>
      <Section title="3. Compra">
        <p>
          A venda será feita pela plataforma Hotmart, que cuida do pagamento e da entrega do arquivo. Enquanto o botão de
          compra estiver marcado como “Em breve”, não há venda. O preço exibido no site é provisório e será confirmado na
          página de compra.
        </p>
        <p>
          Para compras feitas pela internet, vale o direito de arrependimento de 7 dias previsto no art. 49 do Código de
          Defesa do Consumidor. As demais condições de pagamento e reembolso são as da plataforma de venda.
        </p>
      </Section>
      <Section title="4. Uso do material">
        <p>
          O uso é pessoal do comprador. É proibido reproduzir, revender ou compartilhar o arquivo sem autorização do
          responsável pelo site.
        </p>
      </Section>
      <Section title="5. Sem promessa de resultado">
        <p>
          Nenhum material garante aprovação ou classificação. O resultado depende do estudo de cada candidato e das regras
          do concurso.
        </p>
      </Section>
      <Section title="6. Alterações e foro">
        <p>
          Estes termos podem ser atualizados, e a data de vigência será indicada nesta página. Aplica-se a legislação
          brasileira, assegurado ao consumidor o direito de recorrer ao foro do seu domicílio, conforme o Código de
          Defesa do Consumidor.
        </p>
      </Section>
    </LegalPage>
  );
}
