import { createFileRoute } from "@tanstack/react-router";
import { absoluteUrl, META_PIXEL_ID } from "@/config/launch";
import { normalizePixelId, reopenCookieConsent } from "@/lib/tracking";
import { CONTATO_PRIVACIDADE, CONTROLADOR, LegalPage, Section } from "@/components/legal-page";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [{ title: "EditalExato · Política de privacidade" }],
    links: [{ rel: "canonical", href: absoluteUrl("/privacidade") }],
  }),
  component: Privacidade,
});

const PIXEL_ATIVO = Boolean(normalizePixelId(META_PIXEL_ID));

function Privacidade() {
  return (
    <LegalPage title="Política de privacidade">
      <Section title="1. Controlador">
        <p>
          <span className="font-bold">Controlador:</span> {CONTROLADOR}. É quem decide como os dados
          pessoais deste site são tratados, nos termos da Lei Geral de Proteção de Dados (Lei nº
          13.709/2018, LGPD).
        </p>
        <p>
          <span className="font-bold">Contato do encarregado/titulares:</span>{" "}
          <a className="font-bold underline" href={`mailto:${CONTATO_PRIVACIDADE}`}>
            {CONTATO_PRIVACIDADE}
          </a>
          .
        </p>
      </Section>
      <Section title="2. Quais dados tratamos">
        <p>
          <span className="font-bold">Navegação na vitrine.</span> As páginas públicas não pedem
          cadastro, e a fonte do texto é servida pelo próprio site. Os cookies e as ferramentas de
          medição estão explicados na seção 4. A hospedagem pode registrar dados técnicos de acesso,
          como endereço IP, data e hora, para segurança e funcionamento.
        </p>
        <p>
          <span className="font-bold">Área interna.</span> Quem publica as apostilas entra com
          e-mail e senha ou por provedor de login. Guardamos nome, e-mail e dados de sessão, só para
          essa finalidade.
        </p>
        <p>
          <span className="font-bold">Avisos por e-mail.</span> Se você pedir para ser avisado sobre
          retificações e novos editais, guardamos o e-mail informado, a apostila de interesse, a
          data e a autorização dada. Usamos esse e-mail só para enviar esses avisos, com base no seu
          consentimento. Você pode cancelar quando quiser pelo contato indicado acima, e o e-mail
          será removido da lista.
        </p>
        <p>
          <span className="font-bold">Compra.</span> O pagamento e a entrega serão feitos pela
          Hotmart. Os dados de pagamento são tratados pela Hotmart, conforme a política dela. Este
          site não recebe número de cartão.
        </p>
      </Section>
      <Section title="3. Para que usamos e base legal">
        <p>
          Operar o site e a área interna (execução de contrato e legítimo interesse), garantir a
          segurança do serviço (legítimo interesse) e cumprir obrigações legais. Se passarmos a usar
          dados para outra finalidade, esta página será atualizada antes.
        </p>
      </Section>
      <Section title="4. Cookies e medição">
        <p>
          Usamos cookies e ferramentas de medição para entender as visitas ao site e avaliar o
          resultado dos anúncios:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <span className="font-bold">Google Analytics 4</span>, do Google: registra páginas
            visitadas, origem da visita, tipo de dispositivo, solicitação da amostra grátis e
            cliques nos botões de compra. Os recursos de publicidade e de personalização de anúncios
            do Google ficam desativados.
          </li>
          <li>
            <span className="font-bold">Meta Pixel</span>, da Meta (Facebook e Instagram)
            {PIXEL_ATIVO ? "" : " (ainda não ativado)"}: só é carregado depois que você clica em
            "Aceitar" no aviso de cookies. Registra as páginas visitadas, a visualização das páginas
            dos cargos, a solicitação da amostra grátis e os cliques nos botões de compra. A Meta
            também pode usar esses dados conforme a própria política, inclusive para personalizar
            anúncios.
          </li>
        </ul>
        <p>
          Os eventos de medição enviados pelo código deste site não incluem o e-mail informado no
          formulário da amostra grátis. Essas ferramentas também recebem dados técnicos, como endereço
          IP. Google e Meta podem tratar dados fora do Brasil, observadas as regras da LGPD para
          transferência internacional (art. 33).
        </p>
        <p>
          <span className="font-bold">Base legal.</span> A medição de visitas e do resultado dos
          anúncios pelo Google Analytics 4 é feita com base no legítimo interesse do Edital Exato
          (art. 7º, IX, e art. 10 da LGPD), limitada ao necessário e respeitando seus direitos. Você
          pode se opor a qualquer momento (art. 18, § 2º).
        </p>
        <p>
          Os cookies de anúncios, usados pelo Meta Pixel, têm como base legal o seu{" "}
          <span className="font-bold">consentimento</span> (art. 7º, I, da LGPD), dado pelo aviso de
          cookies exibido no site. Sem esse aceite, o Meta Pixel não é carregado. Você pode recusar
          sem perder o acesso ao site. Sua escolha fica salva no armazenamento local do navegador e
          pode ser alterada ou revogada quando quiser, aqui nesta página.
        </p>
        <button
          type="button"
          onClick={reopenCookieConsent}
          className="min-h-11 rounded-md border border-rule bg-white px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Alterar escolha de cookies
        </button>
        <p>
          <span className="font-bold">Como desativar.</span> Você pode bloquear ou apagar os cookies
          nas configurações do navegador. Para o Google Analytics, existe o{" "}
          <a
            className="font-bold underline"
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
          >
            complemento de desativação do Google
          </a>
          . Também é possível ajustar as{" "}
          <a
            className="font-bold underline"
            href="https://myadcenter.google.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            preferências de anúncios do Google
          </a>{" "}
          e as{" "}
          <a
            className="font-bold underline"
            href="https://www.facebook.com/adpreferences/ad_settings"
            target="_blank"
            rel="noopener noreferrer"
          >
            preferências de anúncios da Meta
          </a>
          . Para fazer uma solicitação ou se opor, escreva para {CONTATO_PRIVACIDADE}.
        </p>
        <p>
          <span className="font-bold">Retenção.</span> Os dados dessas ferramentas são mantidos
          conforme as políticas e os prazos de retenção do Google e da Meta.
        </p>
      </Section>
      <Section title="5. Compartilhamento">
        <p>
          Os dados podem ser tratados pelos prestadores de serviço: hospedagem do site,
          banco de dados, o Google (Google Analytics), a Meta (Meta Pixel, quando ativado) e a
          plataforma de venda (Hotmart). Google e Meta também podem tratar esses dados conforme suas
          próprias políticas. Não vendemos dados pessoais.
        </p>
      </Section>
      <Section title="6. Por quanto tempo guardamos">
        <p>
          Guardamos os dados pessoais apenas pelo tempo necessário para as finalidades desta
          política ou para cumprir obrigações legais (art. 15 e art. 16 da LGPD). O e-mail
          cadastrado para avisos é removido quando você cancela ou pede a exclusão. Dados da conta
          interna são apagados quando o acesso deixa de ser necessário.
        </p>
      </Section>
      <Section title="7. Seus direitos">
        <p>
          Conforme o art. 18 da LGPD, você pode pedir confirmação do tratamento, acesso, correção,
          anonimização, portabilidade, eliminação, informação sobre compartilhamento e revogação de
          consentimento, quando for o caso. Envie o pedido para o contato indicado acima. Você
          também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </Section>
      <Section title="8. Alterações">
        <p>
          Esta política pode ser atualizada. A data de vigência será indicada no topo da página.
        </p>
      </Section>
    </LegalPage>
  );
}
