import { createFileRoute } from "@tanstack/react-router";
import { absoluteUrl } from "@/config/launch";
import { CONTATO_PRIVACIDADE, CONTROLADOR, LegalPage, Section } from "@/components/legal-page";

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: [{ title: "EditalExato · Política de privacidade" }], links: [{ rel: "canonical", href: absoluteUrl("/privacidade") }] }),
  component: Privacidade,
});

function Privacidade() {
  return (
    <LegalPage title="Política de privacidade">
      <Section title="1. Controlador">
        <p>
          O controlador dos dados pessoais tratados neste site, nos termos da Lei Geral de Proteção de Dados (Lei nº
          13.709/2018, LGPD), é: {CONTROLADOR}.
        </p>
        <p>Contato do controlador para assuntos de privacidade: {CONTATO_PRIVACIDADE}.</p>
      </Section>
      <Section title="2. Quais dados tratamos">
        <p>
          <span className="font-bold">Navegação na vitrine.</span> As páginas públicas não pedem cadastro. O site não usa
          cookies de publicidade, e a fonte do texto é servida pelo próprio site. Para entender quais páginas e
          materiais despertam interesse (visitas, download da amostra grátis e cliques no botão de compra), usamos o
          Google Analytics, do Google, que pode usar cookies e registra dados de navegação, como páginas visitadas,
          origem da visita e tipo de dispositivo.
          A hospedagem pode registrar dados técnicos de acesso, como endereço IP, data e hora, para segurança e
          funcionamento.
        </p>
        <p>
          <span className="font-bold">Área interna.</span> Quem publica as apostilas entra com e-mail e senha ou por
          provedor de login. Guardamos nome, e-mail e dados de sessão, só para essa finalidade.
        </p>
        <p>
          <span className="font-bold">Avisos por e-mail.</span> Se você pedir para ser avisado sobre retificações e novos
          editais, guardamos o e-mail informado, a apostila de interesse, a data e a autorização dada. Usamos esse e-mail
          só para enviar esses avisos, com base no seu consentimento. Você pode cancelar quando quiser pelo contato
          indicado acima, e o e-mail será removido da lista.
        </p>
        <p>
          <span className="font-bold">Compra.</span> O pagamento e a entrega serão feitos pela Hotmart. Os dados de
          pagamento são tratados pela Hotmart, conforme a política dela. Este site não recebe número de cartão.
        </p>
      </Section>
      <Section title="3. Para que usamos e base legal">
        <p>
          Operar o site e a área interna (execução de contrato e legítimo interesse), garantir a segurança do serviço
          (legítimo interesse) e cumprir obrigações legais. Se passarmos a usar dados para outra finalidade, esta página
          será atualizada antes.
        </p>
      </Section>
      <Section title="4. Compartilhamento">
        <p>
          Os dados podem ser tratados por operadores que prestam o serviço: hospedagem do site, banco de dados, a
          ferramenta de análise de audiência (Google Analytics) e a plataforma de venda (Hotmart). Não vendemos dados
          pessoais.
        </p>
      </Section>
      <Section title="5. Por quanto tempo guardamos">
        <p>Prazo de retenção: [a definir]. Dados da conta interna são apagados quando o acesso deixa de ser necessário.</p>
      </Section>
      <Section title="6. Seus direitos">
        <p>
          Conforme o art. 18 da LGPD, você pode pedir confirmação do tratamento, acesso, correção, anonimização, portabilidade,
          eliminação, informação sobre compartilhamento e revogação de consentimento, quando for o caso. Envie o pedido
          para o contato indicado acima. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </Section>
      <Section title="7. Alterações">
        <p>Esta política pode ser atualizada. A data de vigência será indicada no topo da página.</p>
      </Section>
    </LegalPage>
  );
}
