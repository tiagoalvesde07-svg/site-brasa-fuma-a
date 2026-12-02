import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Truck,
  X,
  Lock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink, formatCurrency } from '../lib/format';
import { BrandLogo } from './BrandLogo';

export function InfoSections() {
  const { settings } = useStore();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const formattedAddress = [
    settings.address_street,
    settings.address_number,
    settings.address_neighborhood,
    settings.address_city,
    settings.address_state,
  ]
    .filter(Boolean)
    .join(', ');

  const whatsappGeneralLink = buildWhatsAppLink(
    settings.whatsapp_number,
    `Olá! Gostaria de falar com a ${settings.business_name} ${settings.subtitle}.`
  );
  const whatsappDoubtLink = buildWhatsAppLink(
    settings.whatsapp_number,
    `Olá! Tenho uma dúvida sobre o cardápio da ${settings.business_name}.`
  );
  const whatsappDeliveryLink = buildWhatsAppLink(
    settings.whatsapp_number,
    `Olá! Gostaria de falar sobre uma entrega da ${settings.business_name}.`
  );

  return (
    <>
      {/* Sobre nós e Diferenciais */}
      <section id="sobre" className="py-16 sm:py-20 bg-charcoal-texture border-t border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#f5821f]">
              Nossa Essência
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
              Sobre a {settings.business_name} {settings.subtitle}
            </h2>
            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
              {settings.institutional_about}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(settings.institutional_differentials ?? []).map((diff, index) => (
              <div
                key={index}
                className="rounded-2xl border border-zinc-800/90 bg-[#121215]/90 p-6 transition hover:border-orange-500/40"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-[#f5821f]">
                  <Flame className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                  {diff.title}
                </h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{diff.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Funcionamento, Entrega, Localização e Contato */}
      <section id="contato" className="py-16 sm:py-20 bg-[#09090b] border-t border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#f5821f]">
              Atendimento & Informações
            </span>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
              Funcionamento, Entrega & Contato
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Funcionamento */}
            <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6 space-y-3">
              <div className="flex items-center gap-3 text-[#f5821f]">
                <Clock className="h-5 w-5" />
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  Horário de Funcionamento
                </h3>
              </div>
              <p className="text-sm text-zinc-300">{settings.operating_days}</p>
              <p className="text-sm font-semibold text-zinc-100">{settings.opening_hours}</p>
            </div>

            {/* Entrega e Retirada */}
            <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6 space-y-3">
              <div className="flex items-center gap-3 text-[#f5821f]">
                <Truck className="h-5 w-5" />
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  Entrega & Retirada
                </h3>
              </div>
              <p className="text-sm text-zinc-300">
                Taxa de entrega padrão:{' '}
                <strong className="text-white">{formatCurrency(settings.delivery_fee)}</strong>
              </p>
              {settings.min_order_value > 0 && (
                <p className="text-sm text-zinc-300">
                  Pedido mínimo:{' '}
                  <strong className="text-white">{formatCurrency(settings.min_order_value)}</strong>
                </p>
              )}
              <p className="text-xs text-zinc-400">
                Também disponível retirada direta no estabelecimento.
              </p>
            </div>

            {/* Localização */}
            <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6 space-y-3">
              <div className="flex items-center gap-3 text-[#f5821f]">
                <MapPin className="h-5 w-5" />
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  Localização
                </h3>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {formattedAddress || 'Endereço configurável no painel administrativo.'}
              </p>
              {settings.address_zip && (
                <p className="text-xs text-zinc-500">CEP: {settings.address_zip}</p>
              )}
            </div>
          </div>

          {/* Canal WhatsApp */}
          <div className="mt-8 rounded-2xl border border-orange-500/30 bg-gradient-to-r from-[#141418] via-[#17120e] to-[#141418] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#f5821f]">
                <MessageCircle className="h-4 w-4" />
                Atendimento Direto
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Fale com a {settings.business_name} pelo WhatsApp
              </h3>
              <p className="text-sm text-zinc-400">
                {settings.whatsapp_number
                  ? 'Escolha um dos atalhos ao lado para iniciar uma conversa oficial no WhatsApp.'
                  : 'Número de WhatsApp ainda não configurado no painel administrativo.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {whatsappGeneralLink && (
                <a
                  href={whatsappGeneralLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  Falar com a Brasa e Fumaça
                </a>
              )}
              {whatsappDoubtLink && (
                <a
                  href={whatsappDoubtLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-emerald-500/50"
                >
                  Tenho uma dúvida
                </a>
              )}
              {whatsappDeliveryLink && (
                <a
                  href={whatsappDeliveryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-emerald-500/50"
                >
                  Falar sobre entrega
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Rodapé */}
      <footer className="border-t border-zinc-900 bg-[#060608] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <BrandLogo variant="navbar" />

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-zinc-400">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#f5821f]" />
              Política de Privacidade
            </button>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 hover:text-[#f5821f] transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              Painel Administrativo
            </Link>
            <span>
              © {new Date().getFullYear()} {settings.business_name} {settings.subtitle}
            </span>
          </div>
        </div>
      </footer>

      {/* Modal Política de Privacidade */}
      {privacyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-w-lg w-full rounded-2xl border border-zinc-800 bg-[#121215] p-6 space-y-4">
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              aria-label="Fechar política de privacidade"
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-2xl font-bold text-white">
              Política de Privacidade e Dados
            </h3>
            <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
              <p>
                Os dados informados durante o pedido (nome, telefone, endereço e observações) são
                utilizados exclusivamente para o preparo, entrega e atendimento do seu pedido pela{' '}
                <strong>
                  {settings.business_name} {settings.subtitle}
                </strong>
                .
              </p>
              <p>
                A localização via GPS é solicitada apenas mediante sua autorização explícita no
                momento do checkout para facilitar o preenchimento do endereço e a entrega. Não
                realizamos rastreamento contínuo.
              </p>
              <p>
                Seus dados são armazenados com segurança e acessados apenas pela equipe autorizada
                do estabelecimento.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
