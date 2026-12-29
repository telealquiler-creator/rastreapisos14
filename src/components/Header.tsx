import { useEffect, useRef, useState } from 'react';
import { LogOut, ShoppingCart } from 'lucide-react';
import { AppView, UserPlan, UserRole } from '../types';
import { formatPremiumDaysLabel, formatPremiumRemainingLabel } from '../lib/billing';

interface HeaderProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  canAccessCrm?: boolean;
  canAccessVerifier?: boolean;
  currentView: AppView;
  favoritesCount: number;
  counts: {
    contacted: number;
    noAnswer?: number;
    discarded: number;
    unavailable: number;
    rejected?: number;
    rented: number;
    pendingInvoices?: number;
  };
  onNavigate: (view: AppView) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  cartCount?: number;
  visitsCount?: number;
  onOpenCart?: () => void;
  userEmail: string | null;
  lastNewItemsAt?: string | null;
  premiumDaysRemaining?: number | null;
  premiumRemainingMs?: number | null;
  canToggleClientPreview?: boolean;
  isClientPreview?: boolean;
  onToggleClientPreview?: () => void;
  canToggleFreemiumPreview?: boolean;
  isFreemiumPreview?: boolean;
  onToggleFreemiumPreview?: () => void;
  userInfo?: {
    displayName: string;
    email: string;
    roleLabel: string;
    planLabel: string;
    isPremium: boolean;
  } | null;
  adminRoleSwitch?: {
    value: string;
    onChange: (role: UserRole, plan: UserPlan) => void;
  } | null;
}

const VIEW_TITLES: Record<AppView, string> = {
  buscar: '¡¡¡Aquí solo verás particulares!!!',
  perfil: 'Perfil y copias de seguridad en Google Drive',
  facturas: 'Facturas',
  favoritos: 'Mis favoritos',
  contactados: 'Anuncios contactados',
  'no-contesta': 'Anuncios sin respuesta (No contesta)',
  descartados: 'Anuncios descartados',
  'no-disponibles': 'Anuncios no disponibles',
  'me-rechaza': 'Anuncios donde me rechazan',
  alquilados: 'Anuncios alquilados',
  tienda: 'Tienda virtual · Compra a la carta',
  crm: 'CRM y Red Comercial · Jerarquía, actividad y comisiones',
  verificador: 'Panel de Verificador · Jornada, acceso y capturas de prueba',
  visitas: 'Mi agenda y calendario de visitas',
  contactar: 'Contactar con RastreaPisos',
};

export function Header({
  isAuthenticated,
  isAdmin,
  canAccessCrm = false,
  canAccessVerifier = false,
  currentView,
  favoritesCount,
  counts,
  onNavigate,
  onOpenAuth,
  onLogout,
  cartCount = 0,
  visitsCount = 0,
  onOpenCart,
  lastNewItemsAt,
  premiumDaysRemaining = null,
  premiumRemainingMs = null,
  canToggleClientPreview = false,
  isClientPreview = false,
  onToggleClientPreview,
  canToggleFreemiumPreview = false,
  isFreemiumPreview = false,
  onToggleFreemiumPreview,
  userInfo,
  adminRoleSwitch = null,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tickNow, setTickNow] = useState(() => Date.now());
  const dropdownRef = useRef<HTMLDivElement>(null);
  const baseMountRef = useRef<{ ms: number | null; at: number }>({
    ms: premiumRemainingMs,
    at: Date.now(),
  });

  useEffect(() => {
    baseMountRef.current = { ms: premiumRemainingMs, at: Date.now() };
    setTickNow(Date.now());
  }, [premiumRemainingMs]);

  useEffect(() => {
    if (typeof premiumRemainingMs !== 'number' || premiumRemainingMs > 24 * 60 * 60 * 1000) {
      return;
    }
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [premiumRemainingMs]);

  const livePremiumLabel =
    typeof premiumRemainingMs === 'number'
      ? formatPremiumRemainingLabel(
          Math.max(0, (baseMountRef.current.ms ?? premiumRemainingMs) - (tickNow - baseMountRef.current.at))
        )
      : typeof premiumDaysRemaining === 'number'
      ? formatPremiumDaysLabel(premiumDaysRemaining)
      : null;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelect = (view: AppView) => {
    if (!isAuthenticated && view !== 'buscar' && view !== 'tienda') {
      setMenuOpen(false);
      onOpenAuth('login');
      return;
    }
    onNavigate(view);
    setMenuOpen(false);
  };

  const isCentralRole = userInfo?.roleLabel === 'Central';
  const isVerifierRole = userInfo?.roleLabel === 'Verificador';
  const isPartnerRestrictedRole =
    userInfo?.roleLabel === 'Distribuidor' ||
    userInfo?.roleLabel === 'Afiliado' ||
    userInfo?.roleLabel === 'Verificador';
  const isAgendaRole = isCentralRole || isPartnerRestrictedRole;
  const crmLabel = isCentralRole
    ? 'CRM Admin'
    : userInfo?.roleLabel === 'Distribuidor'
    ? 'CRM Distribuidor'
    : userInfo?.roleLabel === 'Afiliado'
    ? 'CRM Afiliado'
    : isVerifierRole
    ? 'CRM Verificador'
    : 'CRM';

  const accountMenuItems: { label: string; view: AppView; count?: number }[] = [
    { label: 'Perfil', view: 'perfil' },
    {
      label: isPartnerRestrictedRole ? 'Cobros' : 'Facturas',
      view: 'facturas',
      count: counts.pendingInvoices,
    },
    {
      label: isAgendaRole ? 'Mi agenda' : 'Visitas',
      view: 'visitas',
      count: visitsCount,
    },
    ...(!isPartnerRestrictedRole
      ? [{ label: 'Tienda a la carta', view: 'tienda' as AppView }]
      : []),
    ...(!isPartnerRestrictedRole && canAccessVerifier
      ? [{ label: 'Verificador', view: 'verificador' as AppView }]
      : []),
    ...(canAccessCrm
      ? [{ label: crmLabel, view: 'crm' as AppView }]
      : []),
    { label: 'Contactar', view: 'contactar' },
  ];

  const listMenuItems: { label: string; view: AppView; count?: number }[] = [
    { label: 'Favoritos', view: 'favoritos', count: favoritesCount },
    { label: 'Contactados', view: 'contactados', count: counts.contacted },
    { label: 'No contesta', view: 'no-contesta', count: counts.noAnswer ?? 0 },
    { label: 'Descartados', view: 'descartados', count: counts.discarded },
    {
      label: 'No disponibles',
      view: 'no-disponibles',
      count: counts.unavailable,
    },
    { label: 'Me rechaza', view: 'me-rechaza', count: counts.rejected ?? 0 },
    { label: 'Alquilados', view: 'alquilados', count: counts.rented },
  ];

  return (
    <div className="sticky top-0 z-30">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-3 sm:px-5 lg:gap-6">
          {/* Left group: Brand logo + Buscar */}
          <div className="flex shrink-0 items-center gap-5">
            <button
              type="button"
              onClick={() => handleSelect('buscar')}
              aria-label="Ir al inicio de RastreaPisos"
              className="flex shrink-0 items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342]"
            >
              <img
                src="/assets/aistudio/image_99db041c.png"
                alt="RastreaPisos"
                className="h-8 w-auto object-contain sm:h-9"
              />
            </button>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-4 md:flex"
            >
              <button
                type="button"
                onClick={() => handleSelect('buscar')}
                className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                  currentView === 'buscar'
                    ? 'text-[#ff4d36]'
                    : 'text-[#4f6278] hover:text-[#0f2342]'
                }`}
              >
                Buscar
              </button>
              <button
                type="button"
                onClick={() => handleSelect('tienda')}
                className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                  currentView === 'tienda'
                    ? 'text-[#ff4d36]'
                    : 'text-[#4f6278] hover:text-[#0f2342]'
                }`}
              >
                Tienda
              </button>
              {!isVerifierRole && (
                <button
                  type="button"
                  onClick={() => handleSelect('visitas')}
                  className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold transition-colors ${
                    currentView === 'visitas'
                      ? 'text-[#ff4d36]'
                      : 'text-[#4f6278] hover:text-[#0f2342]'
                  }`}
                >
                  <span>{isAgendaRole ? 'Mi agenda' : 'Visitas'}</span>
                  {visitsCount > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0b7a4b] px-1 text-[10px] font-bold text-white tabular-nums">
                      {visitsCount}
                    </span>
                  )}
                </button>
              )}
              {!isPartnerRestrictedRole && canAccessVerifier && (
                <button
                  type="button"
                  onClick={() => handleSelect('verificador')}
                  className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                    currentView === 'verificador'
                      ? 'text-[#0b7a4b]'
                      : 'text-[#4f6278] hover:text-[#0f2342]'
                  }`}
                >
                  Verificador
                </button>
              )}
            </nav>
          </div>

          {/* Center: Last update timestamp + Premium days countdown */}
          <div className="hidden min-w-0 items-center justify-center gap-3 md:flex lg:gap-4">
            {lastNewItemsAt && (
              <p className="truncate rounded bg-[#f4f6f9] px-2.5 py-1 text-center text-xs font-medium text-[#0b7a4b] tabular-nums">
                ÚLTIMA ACTUALIZACIÓN:{' '}
                {new Date(lastNewItemsAt).toLocaleDateString('es-ES')}
              </p>
            )}
            {livePremiumLabel && (
              <p className="shrink-0 whitespace-nowrap text-xs font-extrabold tracking-tight text-[#e87a1a] tabular-nums">
                {livePremiumLabel}
              </p>
            )}
          </div>

          {/* Right zone */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Abrir carrito (${cartCount} artículos)`}
                className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36]"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Carrito</span>
                {cartCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff4d36] px-1 text-[11px] font-extrabold text-white tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-1 py-1 text-sm font-bold text-[#06143d] transition-colors hover:text-[#ff4d36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342]"
                  >
                    <span>Mi cuenta</span>
                    {userInfo && (
                      <span
                        className={`inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold leading-none sm:text-[11px] ${
                          userInfo.roleLabel === 'Verificador' ||
                          userInfo.roleLabel === 'Afiliado'
                            ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                            : userInfo.isPremium
                            ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#0b7a4b]'
                            : 'border-[#cbd5e1] bg-[#f1f5f9] text-[#0f2342]'
                        }`}
                      >
                        {userInfo.roleLabel}
                        {userInfo.planLabel && (
                          <span className="hidden sm:inline">
                            {' '}
                            · {userInfo.isPremium ? 'Premium' : 'Freemium'}
                          </span>
                        )}
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`inline-block text-[10px] text-[#ff4d36] transition-transform duration-150 ${
                        menuOpen ? 'rotate-180' : ''
                      }`}
                    >
                      ▼
                    </span>
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      aria-label="Opciones de Mi cuenta"
                      className={`absolute right-0 mt-2.5 max-h-[82vh] overflow-y-auto rounded-2xl border border-[#e2e8f0] bg-white shadow-xl ${
                        isPartnerRestrictedRole
                          ? 'w-[min(92vw,260px)]'
                          : 'w-[min(92vw,420px)]'
                      }`}
                    >
                      {userInfo && (
                        <div className="border-b border-[#eef2f6] bg-[#f8fafc] px-4 py-2.5 text-[11px] text-[#4f6278]">
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                            <p className="truncate text-[#06143d]">
                              <span className="font-bold">USUARIO:</span>{' '}
                              {userInfo.displayName}
                            </p>
                            <span
                              className={
                                userInfo.roleLabel === 'Verificador' ||
                                userInfo.roleLabel === 'Afiliado'
                                  ? 'font-extrabold text-[#1d4ed8]'
                                  : userInfo.isPremium
                                  ? 'font-extrabold text-[#0f7a3d]'
                                  : 'font-extrabold text-[#0f2342]'
                              }
                            >
                              {userInfo.planLabel
                                ? `${userInfo.roleLabel} · ${userInfo.planLabel}`
                                : userInfo.roleLabel}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate">{userInfo.email}</p>
                        </div>
                      )}

                      <div
                        className={`p-2 ${
                          isPartnerRestrictedRole
                            ? 'grid grid-cols-1'
                            : 'grid grid-cols-1 divide-y divide-[#eef2f6] sm:grid-cols-2 sm:gap-2 sm:divide-y-0'
                        }`}
                      >
                        <div
                          className={
                            isPartnerRestrictedRole
                              ? ''
                              : 'pb-2 sm:border-r sm:border-[#eef2f6] sm:pr-2 sm:pb-0'
                          }
                        >
                          <p className="px-2.5 pb-1 text-[10px] font-extrabold tracking-wide text-[#64748b] uppercase">
                            Mi cuenta
                          </p>
                          <div className="space-y-0.5">
                            {accountMenuItems.map((item) => (
                              <button
                                key={item.view}
                                role="menuitem"
                                type="button"
                                onClick={() => handleSelect(item.view)}
                                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] font-bold transition-colors ${
                                  currentView === item.view
                                    ? 'bg-[#fff3f1] text-[#ff4d36]'
                                    : 'text-[#06143d] hover:bg-[#f4f6f9]'
                                }`}
                              >
                                <span className="truncate">{item.label}</span>
                                {typeof item.count === 'number' &&
                                  item.count > 0 && (
                                    <span className="ml-2 shrink-0 rounded bg-[#eef2f6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#475569] tabular-nums">
                                      {item.count}
                                    </span>
                                  )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {!isPartnerRestrictedRole && (
                          <div className="pt-2 sm:pt-0">
                            <p className="px-2.5 pb-1 text-[10px] font-extrabold tracking-wide text-[#64748b] uppercase">
                              Mis listas
                            </p>
                            <div className="space-y-0.5">
                              {listMenuItems.map((item) => (
                                <button
                                  key={item.view}
                                  role="menuitem"
                                  type="button"
                                  onClick={() => handleSelect(item.view)}
                                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] font-bold transition-colors ${
                                    currentView === item.view
                                      ? 'bg-[#fff3f1] text-[#ff4d36]'
                                      : 'text-[#06143d] hover:bg-[#f4f6f9]'
                                  }`}
                                >
                                  <span className="truncate">{item.label}</span>
                                  {typeof item.count === 'number' &&
                                    item.count > 0 && (
                                      <span className="ml-2 shrink-0 rounded bg-[#eef2f6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#475569] tabular-nums">
                                        {item.count}
                                      </span>
                                    )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {!isPartnerRestrictedRole && (
                        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[#eef2f6] bg-[#f8fafc] px-3 py-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {canToggleClientPreview && onToggleClientPreview && (
                              <button
                                role="menuitem"
                                type="button"
                                onClick={() => {
                                  setMenuOpen(false);
                                  onToggleClientPreview();
                                }}
                                className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#0073b7] transition-colors hover:bg-[#e6f3fb]"
                              >
                                {isClientPreview
                                  ? 'Volver a modo Admin'
                                  : 'Ver como Cliente'}
                              </button>
                            )}

                            {canToggleFreemiumPreview && onToggleFreemiumPreview && (
                              <button
                                role="menuitem"
                                type="button"
                                onClick={() => {
                                  setMenuOpen(false);
                                  onToggleFreemiumPreview();
                                }}
                                className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#b45309] transition-colors hover:bg-[#fef3c7]"
                              >
                                {isFreemiumPreview
                                  ? 'Volver a mi plan Premium'
                                  : 'Probar como Freemium'}
                              </button>
                            )}
                          </div>

                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              onLogout();
                            }}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#64748b] transition-colors hover:bg-[#e2e8f0]/60 hover:text-[#06143d]"
                          >
                            Cerrar sesión
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Cerrar sesión y salir"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="whitespace-nowrap text-sm font-bold text-[#06143d] hover:text-[#ff4d36]"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="hidden h-9 items-center rounded-lg bg-[#ff4d36] px-4 text-xs font-bold text-white transition-colors hover:bg-[#e63e28] whitespace-nowrap sm:inline-flex"
                >
                  Crear cuenta
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Clean navy title band — includes persistent admin "Ver como" switcher on all views */}
      <div className="bg-[#06143d] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-1.5 sm:px-5">
          <p
            className={`text-xs font-semibold sm:text-[13px] ${
              adminRoleSwitch ? 'text-left' : 'w-full text-center'
            }`}
          >
            {currentView === 'perfil' && !isAdmin
              ? 'Perfil de usuario'
              : currentView === 'facturas' && isPartnerRestrictedRole
              ? 'Cobros'
              : currentView === 'visitas' && isAgendaRole
              ? 'Mi agenda'
              : currentView === 'crm'
              ? crmLabel
              : VIEW_TITLES[currentView]}
          </p>
          {adminRoleSwitch && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="admin-view-as-select"
                className="whitespace-nowrap text-[11px] font-bold tracking-wide text-[#cbd5e1] uppercase"
              >
                Ver como:
              </label>
              <select
                id="admin-view-as-select"
                value={adminRoleSwitch.value}
                onChange={(e) => {
                  const [rawRole, rawPlan] = e.target.value.split(':');
                  adminRoleSwitch.onChange(
                    rawRole as UserRole,
                    (rawPlan as UserPlan) || 'premium'
                  );
                }}
                className="h-7 rounded-md border border-white/25 bg-white px-2 text-xs font-bold text-[#0f2342] shadow-sm focus:border-[#ff4d36] focus:outline-none"
              >
                <option value="central:premium">Central (Admin)</option>
                <option value="distribuidor:premium">Distribuidor</option>
                <option value="afiliado:premium">Afiliado</option>
                <option value="verificador:premium">Verificador</option>
                <option value="cliente:premium">Cliente · Premium</option>
                <option value="cliente:freemium">Cliente · Freemium</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Show orange enjoyment countdown on narrow/preview widths too */}
      {livePremiumLabel && (
        <div className="border-b border-[#fed7aa] bg-[#fff7ed] px-3 py-1 text-center md:hidden">
          <p className="text-xs font-extrabold tracking-tight text-[#e87a1a] tabular-nums">
            {livePremiumLabel}
          </p>
        </div>
      )}
    </div>
  );
}
