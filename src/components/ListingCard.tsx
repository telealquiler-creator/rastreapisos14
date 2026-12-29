import { useState } from 'react';
import {
  ArrowUpDown,
  Bath,
  BedDouble,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  Coins,
  Copy,
  ExternalLink,
  FileText,
  Heart,
  Images,
  Lock,
  MapPin,
  Maximize2,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sofa,
  Unlock,
  User,
  X,
} from 'lucide-react';
import {
  ListingVerificationRecord,
  PropertyListing,
  ScheduledVisit,
  UserListingCategory,
  VERIFICATION_STATUS_LABELS,
} from '../types';
import { formatMaskedPhone } from '../data/listings';
import { getDaysAgoFromDate, getEstimatedAvailabilityPercent, isPublishedToday } from '../lib/dateFilter';
import { formatVisitShortDateEs } from '../lib/visits';
import { formatStopwatchMs } from '../lib/verifications';
import { AccessPassProductId } from '../lib/store';
import {
  PriceTone,
  formatRastreaReference,
  getOwnerDisplayName,
  getPriceTone,
  normalizeSafeListingUrl,
} from '../lib/listingFilters';
import { generateListingTitle } from '../lib/listingTitles';
import { OwnerGender, getOwnerGender } from '../lib/ownerGender';
import { getFallbackSketch } from '../lib/listingSketches';
import {
  buildVerifierLaunchTargets,
  openVerifierWhatsAppTab,
} from '../lib/verifierActions';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ListingCardProps {
  listing: PropertyListing;
  isFavorite: boolean;
  isContacted: boolean;
  isNoAnswer?: boolean;
  isDiscarded: boolean;
  isUnavailable: boolean;
  isRejected?: boolean;
  isRented: boolean;
  contactedAt?: string;
  note?: string;
  onToggleFavorite: (id: string) => void;
  onToggleCategory: (id: string, category: UserListingCategory) => void;
  onToggleNoAnswer?: (id: string) => void;
  onToggleRejected?: (id: string) => void;
  onOpenContact: (listing: PropertyListing) => void;
  onOpenWhatsApp?: (listing: PropertyListing) => void;
  onOpenPhotos?: (listing: PropertyListing) => void;
  onOpenDescription?: (listing: PropertyListing) => void;
  onReportRented?: (listing: PropertyListing) => void;
  mode?: 'catalog' | 'account';
  accountCategoryLabel?: string;
  onRestore?: (id: string) => void;
  ownerAdsCount?: number;
  averagePrice?: number | null;
  sketchImageUrl?: string;
  sketchFlipped?: boolean;
  photoButtonVariant?: 'navy' | 'orange';
  sentWhatsAppMessage?: string;
  sentWhatsAppAt?: string;
  requiresUpgrade?: boolean;
  showBuyButton?: boolean;
  isUnlockedIndividually?: boolean;
  isInCart?: boolean;
  unlockCredits?: number;
  singleListingPrice?: string;
  onAddListingToCart?: (listing: PropertyListing) => void;
  onUseUnlockCredit?: (listingId: string) => void;
  onSelectAccessPass?: (productId: AccessPassProductId) => void;
  showAddedAt?: boolean;
  verification?: ListingVerificationRecord | null;
  canViewVerificationProof?: boolean;
  onOpenVerificationProof?: (
    listing: PropertyListing,
    verification: ListingVerificationRecord
  ) => void;
  onLockedVerificationClick?: (listing: PropertyListing) => void;
  scheduledVisit?: ScheduledVisit | null;
  onScheduleVisit?: (listing: PropertyListing) => void;
  onVerifyListing?: (
    listing: PropertyListing,
    meta?: { waBlocked: boolean; alreadyOpenedTabs?: boolean }
  ) => void;
}

const PRICE_TONE_CLASSES: Record<PriceTone, string> = {
  green: 'text-[#0b7a4b]',
  blue: 'text-[#0073b7]',
  orange: 'text-[#ea580c]',
};

const PRICE_TONE_DARK_CLASSES: Record<PriceTone, string> = {
  green: 'text-[#6ee7b7]',
  blue: 'text-[#7dd3fc]',
  orange: 'text-[#fdba74]',
};

function StairsIcon({ isDark = false }: { isDark?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={`h-3.5 w-3.5 ${isDark ? 'text-gray-300' : 'text-[#7d8da0]'}`}
      aria-hidden="true"
    >
      <path
        d="M2.5 13h3V9.75h3.25V6.5H12V3.25h1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TerraceIcon({ isDark = false }: { isDark?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={`h-3.5 w-3.5 ${isDark ? 'text-gray-300' : 'text-[#7d8da0]'}`}
      aria-hidden="true"
    >
      <path
        d="M2.5 6.5h11M2.5 12h11M4.5 6.5V12M8 6.5V12M11.5 6.5V12"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OwnerGenderIcon({
  gender,
  isDark = false,
}: {
  gender: OwnerGender;
  isDark?: boolean;
}) {
  if (gender === 'female') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={`h-4 w-4 shrink-0 sm:h-7 sm:w-7 ${isDark ? 'text-[#f9a8d4]' : 'text-[#be185d]'}`}
        aria-label="Mujer"
      >
        <circle cx="8" cy="3.6" r="2.1" fill="currentColor" />
        <path
          d="M5.2 6.8c.6-.7 1.6-1 2.8-1s2.2.3 2.8 1l1.4 4.9c.1.4-.2.8-.6.8H9.8V14.5a.8.8 0 0 1-1.6 0v-2h-.4v2a.8.8 0 0 1-1.6 0v-2H4.4c-.4 0-.7-.4-.6-.8l1.4-4.9Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (gender === 'male') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={`h-4 w-4 shrink-0 sm:h-7 sm:w-7 ${isDark ? 'text-[#7dd3fc]' : 'text-[#0073b7]'}`}
        aria-label="Hombre"
      >
        <circle cx="8" cy="3.6" r="2.1" fill="currentColor" />
        <path
          d="M5.4 6.1h5.2c.9 0 1.6.7 1.6 1.6v3.1a.7.7 0 0 1-1.4 0V8.4h-.4v6.1a.8.8 0 0 1-1.6 0v-3.2h-.6v3.2a.8.8 0 0 1-1.6 0V8.4h-.4v2.4a.7.7 0 0 1-1.4 0V7.7c0-.9.7-1.6 1.6-1.6Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <User
      className={`h-4 w-4 shrink-0 sm:h-7 sm:w-7 ${isDark ? 'text-gray-200' : 'text-[#64748b]'}`}
      aria-label="Propietario"
    />
  );
}

function formatDaysAgo(days: number): string {
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Hace 1 día';
  return `Hace ${days} días`;
}

export function ListingCard({
  listing,
  isFavorite,
  isContacted,
  isNoAnswer = false,
  isDiscarded,
  isUnavailable,
  isRejected = false,
  isRented,
  contactedAt,
  note,
  onToggleFavorite,
  onToggleCategory,
  onToggleNoAnswer,
  onToggleRejected,
  onOpenContact,
  onOpenWhatsApp,
  onOpenPhotos,
  onOpenDescription,
  mode = 'catalog',
  accountCategoryLabel,
  onRestore,
  ownerAdsCount = 1,
  averagePrice = null,
  sketchImageUrl,
  sketchFlipped = false,
  photoButtonVariant = 'navy',
  sentWhatsAppMessage,
  sentWhatsAppAt,
  requiresUpgrade = false,
  showBuyButton = false,
  isUnlockedIndividually = false,
  isInCart = false,
  unlockCredits = 0,
  singleListingPrice = '0,99 €',
  onAddListingToCart,
  onUseUnlockCredit,
  onSelectAccessPass,
  showAddedAt = false,
  verification = null,
  canViewVerificationProof = false,
  onOpenVerificationProof,
  onLockedVerificationClick,
  scheduledVisit = null,
  onScheduleVisit,
  onVerifyListing,
}: ListingCardProps) {
  const [showSentMessageModal, setShowSentMessageModal] = useState(false);
  const [copiedSentMessage, setCopiedSentMessage] = useState(false);
  const [showAllPlans, setShowAllPlans] = useState(false);
  const rawPhone = requiresUpgrade
    ? listing.phoneMasked || formatMaskedPhone(listing.phoneFull)
    : listing.phoneFull || listing.phoneMasked || '';
  const displayPhone = rawPhone
    .replace(/^(?:\+34|0034)\s*/, '')
    .trim();
  const isPhoneMasked = displayPhone.toLowerCase().includes('x');
  const isNewToday = isPublishedToday(listing.publishedDate);
  const effectiveDaysAgo =
    getDaysAgoFromDate(listing.publishedDate) ?? listing.daysAgo;
  const availabilityEstimate = getEstimatedAvailabilityPercent(effectiveDaysAgo);
  const ownerName = getOwnerDisplayName(listing.advertiserName);
  const ownerGender = getOwnerGender(ownerName);
  const rastreaRef = formatRastreaReference(listing);
  const safeListingUrl = normalizeSafeListingUrl(listing.listingUrl);
  const resolvedSketchUrl = sketchImageUrl || getFallbackSketch(listing.id);
  const cardTheme:
    | 'rejected'
    | 'unavailable'
    | 'discarded'
    | 'noAnswer'
    | 'contacted'
    | 'favorite'
    | 'default' = isRejected
    ? 'rejected'
    : isUnavailable
    ? 'unavailable'
    : isDiscarded
    ? 'discarded'
    : isNoAnswer
    ? 'noAnswer'
    : isContacted
    ? 'contacted'
    : isFavorite
    ? 'favorite'
    : 'default';

  const isManagedDark =
    cardTheme === 'rejected' ||
    cardTheme === 'unavailable' ||
    cardTheme === 'discarded' ||
    cardTheme === 'contacted' ||
    cardTheme === 'favorite';
  const isYellowCard = cardTheme === 'noAnswer';

  const cardSurfaceClass =
    cardTheme === 'rejected'
      ? 'border-red-300 bg-[#dc2626] text-white shadow-[0_2px_8px_rgba(220,38,38,0.28)]'
      : cardTheme === 'unavailable'
      ? 'border-purple-300 bg-[#7c3aed] text-white shadow-[0_2px_8px_rgba(124,58,237,0.28)]'
      : cardTheme === 'discarded'
      ? 'border-zinc-500 bg-[#1f2937] text-white shadow-[0_2px_6px_rgba(15,23,42,0.24)]'
      : cardTheme === 'noAnswer'
      ? 'border-amber-600 bg-[#facc15] text-[#0f2342] shadow-[0_2px_6px_rgba(202,138,4,0.22)]'
      : cardTheme === 'contacted'
      ? 'border-neutral-600 bg-[#0a0a0a] text-white shadow-[0_2px_6px_rgba(0,0,0,0.32)]'
      : cardTheme === 'favorite'
      ? 'border-white/60 rp-rainbow-card text-white shadow-[0_3px_10px_rgba(15,23,42,0.22)]'
      : 'border-[#d8e0ea] bg-white shadow-[0_1px_2px_rgba(15,35,66,0.04)]';

  const priceTone = getPriceTone(listing.price, averagePrice);
  const priceColorClass = isYellowCard
    ? 'text-[#0f2342]'
    : cardTheme === 'rejected' ||
      cardTheme === 'unavailable' ||
      cardTheme === 'favorite'
    ? 'text-white'
    : isManagedDark
    ? PRICE_TONE_DARK_CLASSES[priceTone]
    : PRICE_TONE_CLASSES[priceTone];
  const priceTooltip =
    averagePrice !== null && Number.isFinite(averagePrice)
      ? `${
          listing.type === 'Habitación'
            ? 'Precio medio de habitaciones'
            : 'Precio medio de inmuebles en alquiler'
        }: ${Math.round(averagePrice)} €`
      : undefined;
  const cardTitle = generateListingTitle(listing);
  const locationLabel =
    listing.neighborhood &&
    listing.neighborhood.trim().toLowerCase() !==
      listing.city.trim().toLowerCase()
      ? `${listing.neighborhood} · ${listing.city}, ${listing.province}`
      : `${listing.city}, ${listing.province}`;

  const mutedTextClass = isManagedDark
    ? 'text-white/90'
    : isYellowCard
    ? 'text-[#1e293b]'
    : 'text-[#5c6f84]';
  const subtleTextClass = isManagedDark
    ? 'text-white/85'
    : isYellowCard
    ? 'text-[#1e293b]'
    : 'text-[#64748b]';
  const iconClass = isManagedDark
    ? 'text-white/80'
    : isYellowCard
    ? 'text-[#0f2342]/80'
    : 'text-[#7d8da0]';
  const strongTextClass = isManagedDark ? 'text-white' : 'text-[#0f2342]';
  const photoButtonColorClass =
    photoButtonVariant === 'orange'
      ? 'bg-[#ff4d36] hover:bg-[#e63e28]'
      : 'bg-[#06143d] hover:bg-[#102766]';

  return (
    <article
      className={`rounded-xl border p-4 transition-colors duration-150 hover:shadow-sm sm:p-5 ${cardSurfaceClass}`}
    >
      {/* Top row: Type + availability + favorite heart button */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-block rounded px-2.5 py-1 text-xs font-bold ${
              isManagedDark
                ? 'bg-white/15 text-[#ffd2cc]'
                : 'bg-[#fff0ee] text-[#ff4d36]'
            }`}
          >
            {listing.type}
          </span>
          {isNewToday && (
            <span
              className={`inline-block rounded px-2.5 py-1 text-xs font-bold tracking-wide ${
                isManagedDark
                  ? 'bg-emerald-500/25 text-emerald-200'
                  : 'bg-[#e6f7ef] text-[#0b7a4b]'
              }`}
            >
              NUEVO
            </span>
          )}
          {isUnlockedIndividually && (
            <span
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-bold tracking-wide ${
                isManagedDark
                  ? 'bg-emerald-500/30 text-emerald-100'
                  : 'bg-[#e6f7ef] text-[#0b7a4b]'
              }`}
            >
              <Unlock className="h-3 w-3" aria-hidden="true" />
              DESBLOQUEADO
            </span>
          )}
          {accountCategoryLabel && (
            <span
              className={`rounded px-2.5 py-1 text-xs font-semibold ${
                isManagedDark
                  ? 'bg-white/15 text-gray-100'
                  : 'bg-[#eceff4] text-[#556478]'
              }`}
            >
              {accountCategoryLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(listing.id)}
          aria-label={
            isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'
          }
          aria-pressed={isFavorite}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            isFavorite
              ? isManagedDark
                ? 'border-white/90 bg-white/90 text-[#ff4d36]'
                : isYellowCard
                ? 'border-[#0f2342]/30 bg-white/90 text-[#ff4d36]'
                : 'border-[#ffbdb5] bg-[#fff3f1] text-[#ff4d36]'
              : isManagedDark
              ? 'border-white/30 bg-white/10 text-white hover:border-white/60 hover:text-[#ff9b8d]'
              : isYellowCard
              ? 'border-[#0f2342]/30 bg-white/40 text-[#0f2342] hover:bg-white/70 hover:text-[#ff4d36]'
              : 'border-[#dce3ec] bg-white text-[#5c6f84] hover:border-[#b5c2d1] hover:text-[#ff4d36]'
          }`}
        >
          <Heart
            className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
          />
        </button>
      </div>

      {/* Main card body: info on the left + dedicated VER FOTOS slot on the right */}
      <div className="mt-2 flex flex-col gap-3.5 sm:flex-row sm:items-stretch sm:justify-between sm:gap-5">
        <div className="min-w-0 flex-1">
          {/* Attractive unique listing title */}
          <h2
            className={`text-center font-display text-lg font-extrabold leading-snug tracking-tight sm:text-left sm:text-xl ${
              isManagedDark ? 'text-white' : 'text-[#06143d]'
            }`}
          >
            {cardTitle}
          </h2>

          {/* Price */}
          <div className="mt-1.5 flex flex-wrap items-baseline justify-center gap-2 sm:justify-start">
            <div className="flex items-baseline gap-1.5" title={priceTooltip}>
              <span
                className={`font-display text-2xl font-extrabold tabular-nums sm:text-[26px] ${priceColorClass}`}
              >
                {listing.price} €
              </span>
              <span className={`text-sm ${mutedTextClass}`}>/ mes</span>
            </div>
            {listing.previousPrice && listing.previousPrice !== listing.price && (
              <span
                className={`text-xs font-medium line-through tabular-nums ${
                  isManagedDark ? 'text-gray-300' : 'text-[#7d8da0]'
                }`}
              >
                antes {listing.previousPrice} €
              </span>
            )}
          </div>

          {/* Location */}
          <p className={`mt-1 text-center text-sm sm:text-left ${strongTextClass}`}>
            {locationLabel}
          </p>

          {/* Feature icon rows matching 2-row compact layout */}
          <div className={`mt-3 space-y-1.5 text-[13px] font-medium ${mutedTextClass}`}>
            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 sm:justify-start">
              {listing.areaSqm > 0 && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Maximize2 className={`h-3.5 w-3.5 ${iconClass}`} />
                  {listing.areaSqm} m²
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <BedDouble className={`h-3.5 w-3.5 ${iconClass}`} />
                {listing.rooms} {listing.rooms === 1 ? 'habitación' : 'habitaciones'}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Bath className={`h-3.5 w-3.5 ${iconClass}`} />
                {listing.bathrooms} {listing.bathrooms === 1 ? 'baño' : 'baños'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 sm:justify-start">
              {listing.isFurnished && (
                <span className="inline-flex items-center gap-1.5">
                  <Sofa className={`h-3.5 w-3.5 ${iconClass}`} />
                  Amueblado
                </span>
              )}
              {listing.hasElevator ? (
                <span className="inline-flex items-center gap-1.5">
                  <ArrowUpDown className={`h-3.5 w-3.5 ${iconClass}`} />
                  Ascensor
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <StairsIcon isDark={isManagedDark} />
                  Sin ascensor
                </span>
              )}
              {listing.hasTerrace && (
                <span className="inline-flex items-center gap-1.5">
                  <TerraceIcon isDark={isManagedDark} />
                  Terraza
                </span>
              )}
            </div>
          </div>

          {/* Street address, publication date & RastreaPisos Reference */}
          <div className={`mt-3 space-y-1 text-center text-[13px] sm:text-left ${subtleTextClass}`}>
            {listing.street && (
              <p>
                <button
                  type="button"
                  onClick={() => onOpenContact(listing)}
                  className={`inline-flex items-center justify-center gap-1.5 text-center font-bold transition-colors sm:justify-start sm:text-left ${
                    isManagedDark
                      ? 'text-gray-100 hover:text-white'
                      : 'text-[#5c6f84] hover:text-[#06143d]'
                  }`}
                >
                  <MapPin className={`h-4 w-4 shrink-0 ${mutedTextClass}`} />
                  <span>{listing.street}</span>
                </button>
              </p>
            )}
            <p className="tabular-nums">
              Publicado: {listing.publishedDate} · {formatDaysAgo(effectiveDaysAgo)}
            </p>
            {!isRented && !isUnavailable && (
              <p
                title="Estimación orientativa según antigüedad: 98 % hoy, −1,5 %/día los primeros 20 días y −0,5 %/día después (mínimo 20 %)."
                className={`text-[11px] leading-snug tabular-nums ${
                  isManagedDark
                    ? 'text-white/55'
                    : availabilityEstimate >= 80
                    ? 'text-[#0b7a4b]/85'
                    : availabilityEstimate >= 55
                    ? 'text-[#92400e]/85'
                    : 'text-[#8c9aad]'
                }`}
              >
                Disponibilidad estimada:{' '}
                <strong className="font-bold">{availabilityEstimate} %</strong>{' '}
                <span className="opacity-75">(según antigüedad)</span>
              </p>
            )}
            {showAddedAt && listing.addedAt && (
              <p
                className={`text-xs font-semibold tabular-nums ${
                  isManagedDark ? 'text-[#6ee7b7]' : 'text-[#0b7a4b]'
                }`}
              >
                Añadido en actualización:{' '}
                {new Date(listing.addedAt).toLocaleString('es-ES')}
              </p>
            )}
            <p className="tabular-nums">
              Referencia RastreaPisos:{' '}
              <strong className={`font-mono font-bold ${strongTextClass}`}>
                {rastreaRef}
              </strong>
            </p>
            {(onOpenDescription || onScheduleVisit || onVerifyListing) && (
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2 sm:w-[404px] sm:max-w-full sm:flex-nowrap sm:justify-start">
                {onOpenDescription && (
                  <button
                    type="button"
                    onClick={() => onOpenDescription(listing)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                      isManagedDark
                        ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                        : 'border-[#cfd6df] bg-white text-[#0f2342] hover:border-[#0073b7] hover:text-[#0073b7]'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Ver Descripción</span>
                  </button>
                )}
                {onScheduleVisit && (
                  <button
                    type="button"
                    onClick={() => onScheduleVisit(listing)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                      scheduledVisit && scheduledVisit.status !== 'cancelada'
                        ? isManagedDark
                          ? 'border-[#34d399]/60 bg-[#0b7a4b]/35 text-[#a7f3d0] hover:bg-[#0b7a4b]/50'
                          : 'border-[#0b7a4b]/40 bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]'
                        : isManagedDark
                        ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                        : 'border-[#cfd6df] bg-white text-[#0f2342] hover:border-[#0b7a4b] hover:text-[#0b7a4b]'
                    }`}
                  >
                    <CalendarPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {scheduledVisit && scheduledVisit.status !== 'cancelada'
                        ? `Visita: ${formatVisitShortDateEs(scheduledVisit.date)} ${scheduledVisit.time}`
                        : 'Agendar visita'}
                    </span>
                  </button>
                )}
                {onVerifyListing &&
                  (safeListingUrl ? (
                    <a
                      href={safeListingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        const targets = buildVerifierLaunchTargets(listing);
                        const waBlocked = openVerifierWhatsAppTab(targets.waUrl);
                        // Defer view switch so the browser completes the native target="_blank" link before unmounting
                        window.setTimeout(() => {
                          onVerifyListing(listing, {
                            waBlocked,
                            alreadyOpenedTabs: true,
                          });
                        }, 60);
                      }}
                      aria-label={`Verificar anuncio ${rastreaRef}`}
                      className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#09623d] sm:min-w-0 sm:flex-1"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Verificar</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const targets = buildVerifierLaunchTargets(listing);
                        const waBlocked = openVerifierWhatsAppTab(targets.waUrl);
                        onVerifyListing(listing, {
                          waBlocked,
                          alreadyOpenedTabs: true,
                        });
                      }}
                      aria-label={`Verificar anuncio ${rastreaRef}`}
                      className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#09623d] sm:min-w-0 sm:flex-1"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Verificar</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Dedicated right-side VER FOTOS illustration / button box */}
        <div className="flex shrink-0 flex-col gap-1.5 sm:w-[240px] md:w-[270px]">
          <div
            className={`group relative flex aspect-[4/3] w-full overflow-hidden rounded-xl border bg-white sm:min-h-[178px] ${
              isManagedDark ? 'border-white/25' : 'border-[#dce3ec]'
            }`}
          >
            <div
              className={`h-full w-full ${sketchFlipped ? '-scale-x-100' : ''}`}
            >
              <img
                src={resolvedSketchUrl}
                alt={`Ilustración orientativa de habitación en ${listing.neighborhood}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/95 via-white/75 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center p-2.5">
              {safeListingUrl && !requiresUpgrade ? (
                <a
                  href={safeListingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-center text-[11px] font-bold tracking-wide text-white shadow-sm transition-colors ${photoButtonColorClass}`}
                >
                  <Images className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>VER FOTOS REALES DEL ANUNCIO ORIGINAL</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => (onOpenPhotos || onOpenContact)(listing)}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-center text-[11px] font-bold tracking-wide text-white shadow-sm transition-colors ${photoButtonColorClass}`}
                >
                  <Images className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>VER FOTOS REALES DEL ANUNCIO ORIGINAL</span>
                  {safeListingUrl && (
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>
          <p className={`px-0.5 text-center text-[10px] leading-snug ${subtleTextClass}`}>
            Esta imagen es una ilustración creada. Para ver las fotografías
            originales reales, pulsa el botón para acceder al anuncio original
            publicado por el propietario. ¡Gracias y ánimo, que en breve
            conseguirás tu habitación ideal!
          </p>
        </div>
      </div>

      {/* Verification report summary badge (visible to all users; full report gated to paying users & staff) */}
      {verification && (() => {
        const computedDurationMs =
          typeof verification.verificationDurationMs === 'number' &&
          verification.verificationDurationMs >= 0
            ? verification.verificationDurationMs
            : (() => {
                const startIso = verification.verificationStartedAt || verification.clickedAdAt;
                const s = startIso ? new Date(startIso).getTime() : NaN;
                const e = verification.verifiedAt ? new Date(verification.verifiedAt).getTime() : NaN;
                return Number.isFinite(s) && Number.isFinite(e) && e >= s ? e - s : null;
              })();

        return (
          <div
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
              isManagedDark
                ? 'border-white/25 bg-white/10 text-white'
                : verification.status === 'publicado'
                ? 'border-[#9ae0be] bg-[#ecfdf5] text-[#065f46]'
                : verification.status === 'no_disponible'
                ? 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]'
                : 'border-[#fde68a] bg-[#fffbeb] text-[#92400e]'
            }`}
          >
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-extrabold">
                Verificado · {VERIFICATION_STATUS_LABELS[verification.status]}
              </span>
              <span className="tabular-nums opacity-90">
                · {new Date(verification.verifiedAt).toLocaleString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              {computedDurationMs !== null && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums opacity-95">
                  · <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {formatStopwatchMs(computedDurationMs)}
                </span>
              )}
              {verification.verifierName && (
                <span className="text-[11px] opacity-90">
                  · por <strong>{verification.verifierName}</strong>
                </span>
              )}
              {verification.portalRef && (
                <span className="font-mono text-[11px] opacity-85">
                  · Ref. portal: {verification.portalRef}
                </span>
              )}
              {verification.proofCount > 0 && (
                <span className="text-[11px] font-semibold opacity-90">
                  · {verification.proofCount} prueba
                  {verification.proofCount === 1 ? '' : 's'}
                </span>
              )}
              {verification.whatsappChecked && (
                <span className="text-[11px] font-extrabold">
                  · WhatsApp verificado
                </span>
              )}
              {verification.confirmedParticular && (
                <span className="text-[11px] font-extrabold">
                  · Particular confirmado
                </span>
              )}
              {verification.visitsAllowed && (
                <span className="text-[11px] font-extrabold">
                  · Admite visitas
                </span>
              )}
            </div>

            {canViewVerificationProof ? (
              <button
                type="button"
                onClick={() => onOpenVerificationProof?.(listing, verification)}
                className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-3 text-[11px] font-extrabold transition-colors ${
                  isManagedDark
                    ? 'bg-white text-[#06143d] hover:bg-slate-100'
                    : 'bg-[#0b7a4b] text-white hover:bg-[#09623d]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver informe</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  (onLockedVerificationClick || onOpenContact)(listing)
                }
                className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-2.5 text-[11px] font-bold transition-colors ${
                  isManagedDark
                    ? 'border-white/40 bg-white/15 text-white hover:bg-white/25'
                    : 'border-[#0b7a4b]/40 bg-white text-[#065f46] hover:bg-[#d1fae5]'
                }`}
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Ver informe (Premium)</span>
              </button>
            )}
          </div>
        );
      })()}

      {/* Personal note / contacted timestamp shown inside account lists */}
      {(contactedAt || note) && (
        <div
          className={`mt-3 rounded-lg px-3.5 py-2.5 text-xs ${
            isManagedDark
              ? 'border border-white/15 bg-white/10 text-gray-100'
              : 'bg-[#f8fafc] text-[#4f6278]'
          }`}
        >
          {contactedAt && (
            <p className={`font-semibold ${strongTextClass}`}>
              Contactado el {new Date(contactedAt).toLocaleDateString('es-ES')}
            </p>
          )}
          {note && <p className="mt-0.5 leading-relaxed">Nota: {note}</p>}
        </div>
      )}

      {/* Divider */}
      <div
        className={`my-3 border-t ${
          isManagedDark ? 'border-white/20' : 'border-[#e6ecf2]'
        }`}
      />

      {/* Bottom contact area: left controls + right centered sent WhatsApp message column */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:justify-between sm:gap-5">
        <div className="min-w-0 flex-1">
          {/* Owner name above phone row — aligned to exact 404px button bar width on desktop */}
          <div className="flex flex-col items-center space-y-2 text-[13px] sm:w-[404px] sm:max-w-full sm:items-stretch sm:space-y-2">
            <div
              className={`flex flex-wrap items-center justify-center gap-1.5 sm:justify-start sm:gap-2.5 ${subtleTextClass}`}
            >
              <span
                className={`font-bold sm:text-[17px] sm:leading-none sm:font-normal sm:tracking-tight sm:uppercase ${subtleTextClass}`}
              >
                <span className="sm:hidden">Propietario/a</span>
                <span className="hidden sm:inline">PROPIETARIO/A:</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 font-bold sm:gap-2.5 sm:text-[26px] sm:leading-none sm:font-extrabold ${strongTextClass}`}
              >
                <OwnerGenderIcon gender={ownerGender} isDark={isManagedDark} />
                <span>{ownerName}</span>
              </span>
              {ownerAdsCount > 1 && (
                <span
                  className={`text-xs font-semibold ${
                    isManagedDark ? 'text-[#fcd34d]' : 'text-[#b45309]'
                  }`}
                >
                  ({ownerAdsCount} anuncios con este teléfono)
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenContact(listing)}
              className="flex w-full flex-col items-center gap-1 text-center transition-opacity hover:opacity-85 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2.5 sm:gap-y-1 sm:text-left"
            >
              <span className="inline-flex items-center gap-2.5 sm:w-full sm:gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0073b7] text-white sm:h-8 sm:w-8">
                  <Phone className="h-4 w-4 stroke-[2.2]" />
                </span>
                <span
                  className={`${mutedTextClass} shrink-0 sm:text-[13px] sm:leading-none sm:font-bold sm:tracking-tight sm:uppercase`}
                >
                  <span className="sm:hidden">Teléfono</span>
                  <span className="hidden sm:inline">TELEFONO:</span>
                </span>
                <strong
                  className={`whitespace-nowrap font-extrabold tracking-tight tabular-nums sm:flex-1 sm:text-right sm:text-[38px] sm:leading-none sm:tracking-[0.04em] ${
                    isManagedDark ? 'text-white' : 'text-[#06143d]'
                  }`}
                >
                  {displayPhone}
                </strong>
              </span>
              {isPhoneMasked && (
                <span className={`text-xs ${mutedTextClass}`}>
                  contacto protegido
                </span>
              )}
            </button>
          </div>

          {/* Action row: CONTACTAR + CHATEAR equal-size buttons, then checkboxes below */}
          <div className="mt-3.5 flex flex-col gap-2.5 sm:mt-2.5 sm:w-[404px] sm:max-w-full sm:items-stretch">
            <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              {safeListingUrl && !requiresUpgrade ? (
                <a
                  href={safeListingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-11 w-full max-w-[260px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#ff4d36] px-4 text-sm font-bold tracking-wide text-white transition-colors hover:bg-[#e63e28] sm:h-10 sm:w-[196px] sm:max-w-none ${
                    cardTheme === 'rejected' ? 'ring-2 ring-white/80' : ''
                  }`}
                >
                  <span>CONTACTAR</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenContact(listing)}
                  className={`inline-flex h-11 w-full max-w-[260px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#ff4d36] px-4 text-sm font-bold tracking-wide text-white transition-colors hover:bg-[#e63e28] sm:h-10 sm:w-[196px] sm:max-w-none ${
                    cardTheme === 'rejected' ? 'ring-2 ring-white/80' : ''
                  }`}
                >
                  <span>CONTACTAR</span>
                  {safeListingUrl && (
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              )}

              {onOpenWhatsApp && (
                <button
                  type="button"
                  onClick={() => onOpenWhatsApp(listing)}
                  className="inline-flex h-11 w-full max-w-[260px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-bold tracking-wide text-white transition-colors hover:bg-[#1fb858] sm:h-10 sm:w-[196px] sm:max-w-none"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>CHATEAR</span>
                </button>
              )}
            </div>

            {unlockCredits > 0 &&
              onUseUnlockCredit &&
              (requiresUpgrade || showBuyButton) &&
              !isUnlockedIndividually && (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  onClick={() => onUseUnlockCredit(listing.id)}
                  className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                    isManagedDark
                      ? 'border-amber-300/60 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                      : 'border-[#d97706]/50 bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                  }`}
                >
                  <Coins className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Usar 1 crédito</span>
                </button>
              </div>
            )}

            <div
              className={`mx-auto grid w-full max-w-[260px] grid-cols-[auto_auto] justify-between gap-x-3 gap-y-1.5 text-[13px] font-medium sm:mx-0 sm:flex sm:w-full sm:max-w-none sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3 sm:gap-y-1.5 ${strongTextClass}`}
            >
              <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 whitespace-nowrap select-none">
                <input
                  type="checkbox"
                  checked={isContacted}
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleCategory(listing.id, 'contacted');
                  }}
                  onChange={() => {}}
                  className={`h-4 w-4 shrink-0 rounded accent-[#ff4d36] ${
                    isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                  }`}
                />
                <span>Ya he contactado</span>
              </label>

              {onToggleNoAnswer && (
                <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 whitespace-nowrap select-none">
                  <input
                    type="checkbox"
                    checked={isNoAnswer}
                    onChange={() => onToggleNoAnswer(listing.id)}
                    className={`h-4 w-4 shrink-0 rounded accent-[#ff4d36] ${
                      isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                    }`}
                  />
                  <span>No contesta</span>
                </label>
              )}

              <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 whitespace-nowrap select-none">
                <input
                  type="checkbox"
                  checked={isDiscarded}
                  onChange={() => onToggleCategory(listing.id, 'discarded')}
                  className={`h-4 w-4 shrink-0 rounded accent-[#ff4d36] ${
                    isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                  }`}
                />
                <span>Descartar</span>
              </label>

              <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 whitespace-nowrap select-none">
                <input
                  type="checkbox"
                  checked={isUnavailable}
                  onChange={() => onToggleCategory(listing.id, 'unavailable')}
                  className={`h-4 w-4 shrink-0 rounded accent-[#ff4d36] ${
                    isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                  }`}
                />
                <span>No disponible</span>
              </label>

              {onToggleRejected && (
                <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 whitespace-nowrap select-none">
                  <input
                    type="checkbox"
                    checked={isRejected}
                    onChange={() => onToggleRejected(listing.id)}
                    className={`h-4 w-4 shrink-0 rounded accent-[#ff4d36] ${
                      isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                    }`}
                  />
                  <span>Me rechaza</span>
                </label>
              )}

              <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 whitespace-nowrap select-none">
                <input
                  type="checkbox"
                  checked={isRented}
                  onChange={() => onToggleCategory(listing.id, 'rented')}
                  className={`h-4 w-4 shrink-0 rounded accent-[#ff4d36] ${
                    isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                  }`}
                />
                <span>Alquilado</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right column: sent WhatsApp message or empty-state notice matching card symmetry */}
        <div className="flex shrink-0 flex-col gap-1 sm:w-[240px] md:w-[270px]">
          {sentWhatsAppMessage ? (
            <>
              <p
                className={`text-center text-xs font-extrabold tabular-nums ${
                  isManagedDark ? 'text-[#86efac]' : 'text-[#15803d]'
                }`}
              >
                Mensajes enviados 1
              </p>
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-[#4ade80]/45 bg-[#1f4d3a] px-4 py-3 text-center">
                <p className="inline-flex flex-wrap items-center justify-center gap-1.5 text-center text-sm font-extrabold leading-snug text-[#86efac]">
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>¡Le has enviado este mensaje al propietario/a!</span>
                </p>
                {sentWhatsAppAt && (
                  <p className="mt-0.5 text-[10px] font-medium text-[#bbf7d0] tabular-nums">
                    {new Date(sentWhatsAppAt).toLocaleString('es-ES')}
                  </p>
                )}
                <p className="mt-2 whitespace-pre-wrap text-center text-xs leading-relaxed text-white">
                  {sentWhatsAppMessage}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCopiedSentMessage(false);
                    setShowSentMessageModal(true);
                  }}
                  className="mt-2 text-[11px] font-semibold text-[#86efac] underline decoration-[#86efac]/60 underline-offset-2 hover:text-white"
                >
                  Ver en grande / copiar
                </button>
              </div>
            </>
          ) : (
            <>
              <p
                className={`text-center text-xs font-extrabold tabular-nums ${
                  isManagedDark
                    ? 'text-white/90'
                    : isYellowCard
                    ? 'text-[#0f2342]'
                    : 'text-[#64748b]'
                }`}
              >
                Mensajes enviados 0
              </p>
              <div
                onClick={() => onOpenWhatsApp?.(listing)}
                role={onOpenWhatsApp ? 'button' : undefined}
                tabIndex={onOpenWhatsApp ? 0 : undefined}
                onKeyDown={(e) => {
                  if (onOpenWhatsApp && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onOpenWhatsApp(listing);
                  }
                }}
                className={`flex min-h-[124px] flex-1 flex-col items-center justify-center rounded-2xl border-2 px-5 py-4 text-center transition-colors ${
                  isManagedDark
                    ? 'border-white/40 bg-black/15 text-white hover:border-white/60 hover:bg-black/25'
                    : isYellowCard
                    ? 'border-[#0f2342]/30 bg-white/35 text-[#0f2342] hover:border-[#0f2342]/50 hover:bg-white/50'
                    : 'border-[#94a3b8] bg-[#f8fafc] text-[#64748b] hover:border-[#64748b] hover:bg-[#f1f5f9]'
                } ${onOpenWhatsApp ? 'cursor-pointer' : ''}`}
              >
                <p
                  className={`mb-2 text-xs leading-snug font-extrabold uppercase tracking-tight ${
                    isManagedDark ? 'text-white' : 'text-[#0f2342]'
                  }`}
                >
                  ¡TODAVÍA NO HAS CONTACTADO!
                </p>
                <p className="max-w-[180px] text-xs leading-snug font-bold">
                  ¡Aquí aparecerán los mensajes que has enviado por WhatsApp a
                  través del chat de RastreaPisos!
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Clean 2-button one-time access bar below the listing */}
      {(requiresUpgrade || showBuyButton) &&
        !isUnlockedIndividually &&
        (onAddListingToCart || onSelectAccessPass) && (
          <div
            className={`mt-3 border-t pt-3 ${
              isManagedDark
                ? 'border-white/20'
                : isYellowCard
                ? 'border-[#0f2342]/20'
                : 'border-[#e2e8f0]'
            }`}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {onAddListingToCart && (
                <button
                  type="button"
                  onClick={() => onAddListingToCart(listing)}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#f97316] px-4 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#ea580c] sm:text-sm"
                >
                  <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isInCart
                      ? `En carrito · ${singleListingPrice}`
                      : `Este contacto · ${singleListingPrice}`}
                  </span>
                </button>
              )}
              {onSelectAccessPass && (
                <button
                  type="button"
                  onClick={() => setShowAllPlans((prev) => !prev)}
                  aria-expanded={showAllPlans}
                  className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0f2342] px-4 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#1e3a5f] sm:text-sm ${
                    isManagedDark ? 'border border-white/30' : ''
                  }`}
                >
                  <span>Desde 3 € · Despliega para ver ofertas</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      showAllPlans ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>

            <p
              className={`mt-1.5 text-center text-[11px] font-medium ${
                isManagedDark ? 'text-white/75' : 'text-[#64748b]'
              }`}
            >
              Pago único · Acceso inmediato · Sin renovaciones automáticas
            </p>

            {showAllPlans && onSelectAccessPass && (
              <div className="mt-2.5 space-y-1.5 rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-3 text-[#0f2342] shadow-sm">
                <p className="mb-2 text-center text-[11px] font-bold tracking-wide text-[#4f6278] uppercase">
                  Todas las ofertas · Pago único sin renovaciones
                </p>
                <button
                  type="button"
                  onClick={() => onSelectAccessPass('access_1d')}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-3.5 py-2 text-left text-xs font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-[13px]"
                >
                  <span>Accede a todos los contactos durante 1 día por un pago único de 3€</span>
                  <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">3 €</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectAccessPass('access_7d')}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-3.5 py-2 text-left text-xs font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-[13px]"
                >
                  <span>Accede a todos los contactos durante 7 días por un pago único de 5€</span>
                  <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">5 €</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectAccessPass('access_15d')}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-3.5 py-2 text-left text-xs font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-[13px]"
                >
                  <span>Accede a todos los contactos durante 15 días por un pago único de 7€</span>
                  <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">7 €</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectAccessPass('access_30d')}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-3.5 py-2 text-left text-xs font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-[13px]"
                >
                  <span>Accede a todos los contactos durante 30 días por un pago único de 9 €</span>
                  <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">9 €</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectAccessPass('access_60d')}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border-2 border-[#0b7a4b] bg-[#ecfdf5] px-3.5 py-2 text-left text-xs font-extrabold text-[#064e3b] transition-colors hover:bg-[#d1fae5] sm:text-[13px]"
                >
                  <span>
                    Accede a todos los contactos durante 60 días por un pago único de 10 €
                  </span>
                  <span className="shrink-0 text-[10px] font-extrabold tracking-wide text-[#0b7a4b] uppercase">
                    Mejor valor
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

      {/* Optional Restore button inside Mi cuenta */}
      {mode === 'account' && onRestore && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => onRestore(listing.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              isManagedDark
                ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                : 'border-[#cfd6df] bg-white text-[#0f2342] hover:bg-[#f4f6f9]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Volver al listado principal</span>
          </button>
        </div>
      )}

      {/* Sent WhatsApp message preview modal */}
      {showSentMessageModal && sentWhatsAppMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Mensaje enviado por WhatsApp"
          onClick={() => setShowSentMessageModal(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#dce3ec] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <WhatsAppIcon className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#0f2342]">
                    Mensaje enviado por WhatsApp
                  </h3>
                  <p className="text-xs text-[#5c6f84]">
                    Para {ownerName}
                    {sentWhatsAppAt
                      ? ` · ${new Date(sentWhatsAppAt).toLocaleString('es-ES')}`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSentMessageModal(false)}
                aria-label="Cerrar"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0f2342]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 whitespace-pre-wrap rounded-lg border border-[#d4e8dc] bg-[#f2fbf6] p-3.5 text-sm leading-relaxed text-[#0f2342]">
              {sentWhatsAppMessage}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(sentWhatsAppMessage);
                    setCopiedSentMessage(true);
                    setTimeout(() => setCopiedSentMessage(false), 1800);
                  } catch {
                    // ignore clipboard errors
                  }
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3.5 text-xs font-semibold text-[#0f2342] hover:bg-slate-50"
              >
                {copiedSentMessage ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowSentMessageModal(false)}
                className="h-9 rounded-lg bg-[#0f2342] px-4 text-xs font-bold text-white hover:bg-[#193561]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
