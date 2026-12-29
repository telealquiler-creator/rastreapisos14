import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Coins,
  CreditCard,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Unlock,
} from 'lucide-react';
import {
  ListingVerificationRecord,
  PropertyListing,
  VerifiedPack,
} from '../types';
import { formatRastreaReference } from '../lib/listingFilters';
import {
  CartItem,
  STORE_CATALOG_LIST,
  STORE_PRODUCTS,
  StoreProductId,
  buildSingleListingCartKey,
  buildVerifiedPackCartKey,
  formatEur,
} from '../lib/store';
import { resolvePackListingIds } from '../lib/verifiedPacks';

interface StoreViewProps {
  listings: PropertyListing[];
  cart: CartItem[];
  unlockedListingIds: string[];
  unlockCredits: number;
  isPremium: boolean;
  promoPrice: number;
  onAddProduct: (
    productId: Exclude<StoreProductId, 'single_listing'>,
    overridePrice?: number
  ) => void;
  onAddListing: (listing: PropertyListing) => void;
  onUseCredit: (listingId: string) => void;
  onOpenCart: () => void;
  onBackToSearch: () => void;
  verifiedPacks?: VerifiedPack[];
  verifications?: Record<string, ListingVerificationRecord>;
  onAddVerifiedPack?: (pack: VerifiedPack, resolvedListingIds: string[]) => void;
}

export function StoreView({
  listings,
  cart,
  unlockedListingIds,
  unlockCredits,
  isPremium,
  promoPrice,
  onAddProduct,
  onAddListing,
  onUseCredit,
  onOpenCart,
  onBackToSearch,
  verifiedPacks = [],
  verifications = {},
  onAddVerifiedPack,
}: StoreViewProps) {
  const [query, setQuery] = useState('');
  const [stripeStatus, setStripeStatus] = useState<{
    configured: boolean;
    mode: 'live' | 'test' | 'unconfigured';
  }>({ configured: false, mode: 'unconfigured' });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/payments/status', { cache: 'no-store' })
      .then((res) =>
        res.ok
          ? res.json()
          : { stripeConfigured: false, stripeMode: 'unconfigured' }
      )
      .then(
        (data: {
          stripeConfigured?: boolean;
          stripeMode?: 'live' | 'test' | 'unconfigured';
        }) => {
          if (!cancelled) {
            setStripeStatus({
              configured: Boolean(data.stripeConfigured),
              mode:
                data.stripeMode ||
                (data.stripeConfigured ? 'live' : 'unconfigured'),
            });
          }
        }
      )
      .catch(() => {
        if (!cancelled) {
          setStripeStatus({ configured: false, mode: 'unconfigured' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? listings.filter((item) => {
          const ref = formatRastreaReference(item).toLowerCase();
          return (
            ref.includes(q) ||
            item.city.toLowerCase().includes(q) ||
            item.neighborhood.toLowerCase().includes(q) ||
            item.province.toLowerCase().includes(q) ||
            item.type.toLowerCase().includes(q)
          );
        })
      : listings;
    return list.slice(0, 12);
  }, [listings, query]);

  const cartKeySet = useMemo(() => new Set(cart.map((c) => c.key)), [cart]);

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff0ee] text-[#ff4d36]">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-[#06143d] sm:text-2xl">
                Tienda virtual · Compra a la carta
              </h1>
              <p className="mt-1 text-sm text-[#5c6f84]">
                Paga solo por el anuncio que te interesa ({formatEur(STORE_PRODUCTS.single_listing.price)}), elige un bono con descuento o activa acceso ilimitado. Todos los precios incluyen IVA.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <div className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 text-xs font-bold text-[#92400e] tabular-nums">
              <Coins className="h-4 w-4 text-[#d97706]" aria-hidden="true" />
              <span>
                {unlockCredits} {unlockCredits === 1 ? 'crédito' : 'créditos'}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#06143d] px-4 text-xs font-bold text-white transition-colors hover:bg-[#102766]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Ver carrito</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active packs of listings verified today */}
      {(() => {
        const activePacks = verifiedPacks
          .filter((p) => p.active)
          .map((pack) => ({
            pack,
            resolvedIds: resolvePackListingIds(pack, listings, verifications),
          }))
          .filter((entry) => entry.resolvedIds.length > 0);
        if (activePacks.length === 0 || !onAddVerifiedPack) return null;

        const listingById = new Map(listings.map((l) => [l.id, l]));
        return (
          <section className="rounded-2xl border border-[#9ae0be] bg-[#ecfdf5] p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#0b7a4b]" />
                <h2 className="font-display text-lg font-extrabold text-[#065f46]">
                  Packs de anuncios verificados hoy
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#065f46]">
                Acceso de pago único · Sin renovaciones
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {activePacks.map(({ pack, resolvedIds }) => {
                const count = resolvedIds.length;
                const pricePerAd = pack.price / count;
                const inCart = cartKeySet.has(buildVerifiedPackCartKey(pack.id));
                const allUnlocked = resolvedIds.every((id) =>
                  unlockedListingIds.includes(id)
                );
                const sampleRefs = resolvedIds
                  .slice(0, 4)
                  .map((id) => {
                    const l = listingById.get(id);
                    return l ? formatRastreaReference(l) : id;
                  })
                  .join(', ');

                return (
                  <article
                    key={pack.id}
                    className="flex flex-col justify-between rounded-xl border border-[#9ae0be] bg-white p-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-extrabold text-[#06143d]">
                          {pack.name}
                        </h3>
                        <span className="shrink-0 rounded-md bg-[#ecfdf5] px-2 py-0.5 text-[11px] font-bold text-[#0b7a4b]">
                          {count} {count === 1 ? 'anuncio' : 'anuncios'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#4f6278]">
                        {pack.description}
                      </p>
                      <p className="mt-2 text-[11px] font-mono text-[#64748b]">
                        Incluye: {sampleRefs}
                        {count > 4 ? ` y ${count - 4} más` : ''}
                      </p>
                      <ul className="mt-2.5 space-y-1 text-xs text-[#0f2342]">
                        <li className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b7a4b]" />
                          <span>Teléfonos completos, WhatsApp y capturas de prueba</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b7a4b]" />
                          <span>Acceso de pago único ({formatEur(pricePerAd)} / anuncio)</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#e6ecf2] pt-3">
                      <div className="tabular-nums">
                        <span className="font-display text-2xl font-extrabold text-[#06143d]">
                          {formatEur(pack.price)}
                        </span>
                        <p className="text-[11px] text-[#64748b]">Pago único · IVA incl.</p>
                      </div>

                      {allUnlocked && !isPremium ? (
                        <span className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#ecfdf5] px-4 text-xs font-bold text-[#0b7a4b]">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Desbloqueado</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddVerifiedPack(pack, resolvedIds)}
                          className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-extrabold text-white transition-colors ${
                            inCart
                              ? 'bg-[#0b7a4b] hover:bg-[#09623d]'
                              : 'bg-[#06143d] hover:bg-[#102766]'
                          }`}
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          <span>{inCart ? 'En el carrito' : 'Añadir pack'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Store packs & services grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-[#06143d]">
            Bonos y planes disponibles
          </h2>
          {isPremium && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0b7a4b]">
              <CheckCircle2 className="h-4 w-4" />
              Tu plan actual es Premium
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {STORE_CATALOG_LIST.map((product) => {
            const effectivePrice =
              product.id === 'premium_30d' && promoPrice > 0 && promoPrice < product.price
                ? promoPrice
                : product.price;
            const hasStrikePrice =
              typeof product.originalPrice === 'number' &&
              product.originalPrice > effectivePrice;
            const inCart = cartKeySet.has(product.id);
            const showOfferStrike =
              product.id === 'premium_30d' && effectivePrice < product.price;

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-5 transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                      {product.name}
                    </h3>
                    {product.badge && (
                      <span className="shrink-0 rounded-md bg-[#fff0ee] px-2 py-0.5 text-[11px] font-bold text-[#ff4d36]">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm leading-relaxed text-[#5c6f84]">
                    {product.description}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 text-xs text-[#0f2342]">
                    {product.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b7a4b]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e6ecf2] pt-4">
                  <div className="tabular-nums">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-2xl font-extrabold text-[#06143d]">
                        {formatEur(effectivePrice)}
                      </span>
                      {(hasStrikePrice || showOfferStrike) && (
                        <span className="text-xs font-medium text-[#94a3b8] line-through">
                          {formatEur(
                            showOfferStrike
                              ? product.price
                              : product.originalPrice || product.price
                          )}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#64748b]">IVA incluido</p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onAddProduct(
                        product.id as Exclude<StoreProductId, 'single_listing'>,
                        effectivePrice
                      )
                    }
                    className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-bold transition-colors ${
                      inCart && !product.stackable
                        ? 'bg-[#0b7a4b] text-white hover:bg-[#09643d]'
                        : 'bg-[#ff4d36] text-white hover:bg-[#e63e28]'
                    }`}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {inCart && !product.stackable
                        ? 'En el carrito'
                        : 'Añadir al carrito'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Buy individual listings directly from the store */}
      <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#06143d]">
              Anuncios individuales a la carta ({formatEur(STORE_PRODUCTS.single_listing.price)} c/u)
            </h2>
            <p className="mt-0.5 text-xs text-[#5c6f84]">
              Busca por referencia (ej. RP-0001), ciudad o barrio y añádelo al carrito.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar RP, ciudad o barrio..."
              aria-label="Buscar anuncio para añadir al carrito"
              className="h-10 w-full rounded-lg border border-[#cfd6df] bg-white pr-3 pl-9 text-sm text-[#0f2342] placeholder:text-[#94a3b8] focus:border-[#0f2342] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((listing) => {
            const ref = formatRastreaReference(listing);
            const isUnlocked = unlockedListingIds.includes(listing.id);
            const inCart = cartKeySet.has(buildSingleListingCartKey(listing.id));

            return (
              <div
                key={listing.id}
                className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#ff4d36]">
                      {ref}
                    </span>
                    <span className="font-display text-sm font-extrabold text-[#06143d] tabular-nums">
                      {listing.price} €/mes
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#0f2342]">
                    {listing.type} · {listing.neighborhood || listing.city}
                  </p>
                  <p className="text-xs text-[#5c6f84]">
                    {listing.city}, {listing.province}
                  </p>
                </div>

                <div className="mt-3 flex flex-col gap-1.5">
                  {isUnlocked ? (
                    <span className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#e6f7ef] px-3 text-xs font-bold text-[#0b7a4b]">
                      <Unlock className="h-3.5 w-3.5" />
                      Desbloqueado
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onAddListing(listing)}
                        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
                          inCart
                            ? 'bg-[#0b7a4b] text-white'
                            : 'bg-[#ff4d36] text-white hover:bg-[#e63e28]'
                        }`}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>
                          {inCart
                            ? 'Añadido al carrito'
                            : `${formatEur(STORE_PRODUCTS.single_listing.price)} · Añadir al carrito`}
                        </span>
                      </button>

                      {unlockCredits > 0 && (
                        <button
                          type="button"
                          onClick={() => onUseCredit(listing.id)}
                          className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#d97706] bg-white px-2 text-[11px] font-bold text-[#b45309] hover:bg-[#fffbeb]"
                        >
                          <Coins className="h-3 w-3" />
                          Usar 1 crédito
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onBackToSearch}
            className="h-9 rounded-lg border border-[#cfd6df] bg-white px-4 text-xs font-bold text-[#0f2342] hover:bg-[#f8fafc]"
          >
            Volver al listado de anuncios
          </button>
        </div>
      </section>

      {/* Free gateway info note */}
      <section className="rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-4 text-xs leading-relaxed text-[#4f6278]">
        <div className="flex items-start gap-2.5">
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[#06143d]" />
          <div>
            <p className="font-bold text-[#06143d]">
              {stripeStatus.configured
                ? stripeStatus.mode === 'test'
                  ? 'Stripe conectado en modo pruebas (sin cuota mensual)'
                  : 'Stripe conectado en modo real (sin cuota mensual)'
                : 'Pasarela sin cuota mensual (0 €/mes de mantenimiento)'}
            </p>
            <p className="mt-0.5">
              {stripeStatus.configured ? (
                stripeStatus.mode === 'test' ? (
                  <>
                    Los pagos con tarjeta se procesan mediante{' '}
                    <strong>Stripe Checkout</strong> con una clave de prueba (
                    <span className="font-mono">sk_test_</span>). Cuando quieras
                    cobrar dinero real, sustitúyela por tu clave{' '}
                    <span className="font-mono">sk_live_</span> en Secrets.
                  </>
                ) : (
                  <>
                    Los pagos con tarjeta se procesan de forma segura en modo
                    real mediante <strong>Stripe Checkout</strong> (Visa,
                    Mastercard, Apple Pay y Google Pay).
                  </>
                )
              ) : (
                <>
                  RastreaPisos está preparado para cobrar con tarjeta mediante{' '}
                  <strong>Stripe</strong> (sin cuota fija mensual; solo comisión
                  por cada venta real) y también ofrece <strong>PayPal</strong>{' '}
                  y <strong>Bizum</strong>. Mientras no se añada la clave{' '}
                  <span className="font-mono">STRIPE_SECRET_KEY</span> en
                  Secrets, funciona en modo prueba gratuito para que puedas
                  validar todo el flujo sin coste.
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
