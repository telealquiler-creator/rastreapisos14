import { FormEvent, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Send,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  CommissionConditions,
  CrmActivityEvent,
  CrmActivityType,
  CrmUserRecord,
  CrmUserStatus,
  ListingVerificationRecord,
  USER_PLAN_LABELS,
  USER_ROLE_LABELS,
  UserPlan,
  UserRole,
  VerifierSession,
} from '../types';
import {
  computeVerifierStats,
  formatDurationMs,
} from '../lib/verifications';
import {
  BILLING_MODE_LABELS,
  CRM_ACTIVITY_LABELS,
  CRM_STATUS_LABELS,
  buildReferralUrl,
  formatDateEs,
  formatDateTimeEs,
  formatEurCrm,
  getAdminPct,
  getEffectiveConditions,
} from '../lib/crm';

interface CrmUserDrawerProps {
  user: CrmUserRecord | null;
  allUsers: CrmUserRecord[];
  activityEvents: CrmActivityEvent[];
  globalConditions: CommissionConditions;
  canManageAll: boolean;
  onClose: () => void;
  onOpenConditions: (u: CrmUserRecord) => void;
  onUpdateUser: (
    userId: string,
    patch: Partial<
      Pick<CrmUserRecord, 'role' | 'plan' | 'status' | 'parentId' | 'distributorId'>
    >
  ) => void;
  onAddNote: (userId: string, text: string, followUpDate?: string) => void;
  onDeleteUser?: (userId: string) => void;
  verifierSessions?: VerifierSession[];
  verifications?: ListingVerificationRecord[];
}

export function CrmUserDrawer({
  user,
  allUsers,
  activityEvents,
  globalConditions,
  canManageAll,
  onClose,
  onOpenConditions,
  onUpdateUser,
  onAddNote,
  onDeleteUser,
  verifierSessions = [],
  verifications = [],
}: CrmUserDrawerProps) {
  const [noteText, setNoteText] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [activityFilter, setActivityFilter] = useState<'all' | CrmActivityType>('all');
  const [copiedRef, setCopiedRef] = useState(false);
  const [showAllLogins, setShowAllLogins] = useState(false);

  if (!user) return null;

  const eff = getEffectiveConditions(user, globalConditions);
  const adminPct = getAdminPct(eff.conditions);
  const parentUser = user.parentId
    ? allUsers.find((u) => u.uid === user.parentId)
    : undefined;
  const directChildren = allUsers.filter((u) => u.parentId === user.uid);
  const userEvents = activityEvents.filter(
    (ev) =>
      ev.userId === user.uid &&
      (activityFilter === 'all' || ev.type === activityFilter)
  );
  const referralUrl = buildReferralUrl(user.referralCode);
  const cleanPhone = (user.phone || '').replace(/\D/g, '');
  const waHref = cleanPhone
    ? `https://wa.me/${cleanPhone.length === 9 ? `34${cleanPhone}` : cleanPhone}`
    : '';

  const eligibleParents = allUsers.filter(
    (u) => u.uid !== user.uid && u.role !== 'cliente'
  );

  const handleCopyRef = () => {
    void navigator.clipboard?.writeText(referralUrl).then(() => {
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2000);
    });
  };

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote(user.uid, noteText.trim(), followUpDate || undefined);
    setNoteText('');
    setFollowUpDate('');
  };

  const handleParentChange = (nextParentId: string) => {
    const p = allUsers.find((u) => u.uid === nextParentId);
    const nextDistId =
      user.role === 'distribuidor'
        ? ''
        : p?.role === 'distribuidor'
        ? p.uid
        : p?.distributorId || '';
    onUpdateUser(user.uid, {
      parentId: nextParentId,
      distributorId: nextDistId,
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#06143d]/45"
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha de ${user.displayName}`}
    >
      <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#d6dee8] bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#e2e8f0] bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold text-[#06143d]">
              {user.displayName}
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#64748b]">
              <span>{USER_ROLE_LABELS[user.role]}</span>
              <span aria-hidden="true">·</span>
              <span>{USER_PLAN_LABELS[user.plan]}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  user.status === 'activo'
                    ? 'font-semibold text-[#0b7a4b]'
                    : user.status === 'suspendido'
                    ? 'font-semibold text-[#dc2626]'
                    : 'font-semibold text-[#b45309]'
                }
              >
                {CRM_STATUS_LABELS[user.status]}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f4f6f9] hover:text-[#06143d]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 px-5 py-5">
          {/* Quick actions */}
          <div className="flex flex-wrap items-center gap-2">
            {canManageAll && (
              <button
                type="button"
                onClick={() => onOpenConditions(user)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ff4d36] px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Configurar condiciones</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyRef}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] hover:bg-[#f4f6f9]"
            >
              {copiedRef ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0b7a4b]" />
                  <span>Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar enlace referido</span>
                </>
              )}
            </button>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-3 text-xs font-bold text-[#15803d] hover:bg-[#dcfce7]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>

          {/* Contact & Key Data */}
          <section className="space-y-2 border-b border-[#e2e8f0] pb-5">
            <h3 className="text-xs font-extrabold text-[#06143d]">
              Datos clave y contacto
            </h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-[#64748b]">Email</dt>
                <dd className="truncate font-semibold text-[#06143d]">
                  {user.email}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748b]">Teléfono</dt>
                <dd className="font-semibold text-[#06143d] tabular-nums">
                  {user.phone || 'Sin indicar'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748b]">Provincia</dt>
                <dd className="font-semibold text-[#06143d]">
                  {user.preferredProvince || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748b]">DNI / NIF / CIF</dt>
                <dd className="font-semibold text-[#06143d] tabular-nums">
                  {user.taxId || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748b]">Código referido</dt>
                <dd className="font-mono font-bold text-[#06143d]">
                  {user.referralCode}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748b]">Superior directo</dt>
                <dd className="font-semibold text-[#06143d]">
                  {parentUser
                    ? `${parentUser.displayName} (${USER_ROLE_LABELS[parentUser.role]})`
                    : user.role === 'central'
                    ? 'Nivel máximo (Admin)'
                    : 'Directo bajo Admin'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Hierarchy & Status Editing (Admin) */}
          {canManageAll && user.role !== 'central' && (
            <section className="space-y-3 border-b border-[#e2e8f0] pb-5">
              <h3 className="text-xs font-extrabold text-[#06143d]">
                Gestión de nivel, jerarquía y plan
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-bold text-[#475569]">
                    Tipo de usuario
                  </span>
                  <select
                    value={user.role}
                    onChange={(e) =>
                      onUpdateUser(user.uid, { role: e.target.value as UserRole })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 py-2 text-xs font-semibold text-[#06143d]"
                  >
                    <option value="distribuidor">Distribuidor</option>
                    <option value="afiliado">Afiliado</option>
                    <option value="verificador">Verificador</option>
                    <option value="cliente">Cliente</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold text-[#475569]">
                    Plan
                  </span>
                  <select
                    value={user.plan}
                    onChange={(e) =>
                      onUpdateUser(user.uid, { plan: e.target.value as UserPlan })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 py-2 text-xs font-semibold text-[#06143d]"
                  >
                    <option value="freemium">Freemium</option>
                    <option value="premium">Premium</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold text-[#475569]">
                    Estado
                  </span>
                  <select
                    value={user.status}
                    onChange={(e) =>
                      onUpdateUser(user.uid, {
                        status: e.target.value as CrmUserStatus,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 py-2 text-xs font-semibold text-[#06143d]"
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                    <option value="suspendido">Suspendido</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold text-[#475569]">
                    Asignado debajo de
                  </span>
                  <select
                    value={user.parentId}
                    onChange={(e) => handleParentChange(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 py-2 text-xs font-semibold text-[#06143d]"
                  >
                    <option value="">Central (Admin directo)</option>
                    {eligibleParents.map((p) => (
                      <option key={p.uid} value={p.uid}>
                        {p.displayName} ({USER_ROLE_LABELS[p.role]})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>
          )}

          {/* Effective Commission Conditions */}
          <section className="space-y-2 border-b border-[#e2e8f0] pb-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-[#06143d]">
                Condiciones vigentes
              </h3>
              <span className="text-[11px] font-semibold text-[#64748b]">
                {eff.isCustom ? 'Personalizadas' : 'Globales'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[11px] text-[#64748b]">Precio</p>
                <p className="font-extrabold text-[#06143d] tabular-nums">
                  {formatEurCrm(eff.conditions.servicePrice)}
                </p>
                <p className="text-[10px] text-[#64748b]">
                  {BILLING_MODE_LABELS[eff.conditions.billingMode]}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748b]">Distribuidor</p>
                <p className="font-extrabold text-[#1d4ed8] tabular-nums">
                  {eff.conditions.distributorPct}%
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748b]">Afiliado</p>
                <p className="font-extrabold text-[#0b7a4b] tabular-nums">
                  {eff.conditions.affiliatePct}%
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748b]">Central (resto)</p>
                <p className="font-extrabold text-[#06143d] tabular-nums">
                  {adminPct}%
                </p>
              </div>
            </div>
          </section>

          {/* Verifier Work Metrics (when role is verificador or has verifications) */}
          {(user.role === 'verificador' ||
            verifierSessions.some((s) => s.verifierUid === user.uid) ||
            verifications.some((v) => v.verifierUid === user.uid)) && (() => {
            const vStats = computeVerifierStats(user.uid, verifierSessions, verifications);
            return (
              <section className="space-y-2 border-b border-[#e2e8f0] pb-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold text-[#0b7a4b]">
                    Actividad como Verificador
                  </h3>
                  {vStats.activeSession && (
                    <span className="text-[11px] font-bold text-[#15803d]">
                      Jornada activa
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] p-3 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-[#166534]">Jornadas</p>
                    <p className="font-extrabold text-[#064e3b] tabular-nums">
                      {vStats.sessionsCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#166534]">Tiempo total</p>
                    <p className="font-extrabold text-[#064e3b] tabular-nums">
                      {formatDurationMs(vStats.totalDurationMs)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#166534]">Abiertos</p>
                    <p className="font-extrabold text-[#064e3b] tabular-nums">
                      {vStats.totalAdsOpened}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#166534]">Verificados</p>
                    <p className="font-extrabold text-[#064e3b] tabular-nums">
                      {vStats.totalVerified}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#166534]">Publicados</p>
                    <p className="font-bold text-[#0b7a4b] tabular-nums">
                      {vStats.publishedCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#166534]">No disp.</p>
                    <p className="font-bold text-[#b91c1c] tabular-nums">
                      {vStats.unavailableCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#166534]">Capturas</p>
                    <p className="font-bold text-[#0073b7] tabular-nums">
                      {vStats.totalProofs}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#166534]">Última verif.</p>
                    <p className="font-semibold text-[#064e3b] tabular-nums">
                      {vStats.lastVerifiedAt ? formatDateEs(vStats.lastVerifiedAt) : '—'}
                    </p>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* Metrics & Economic Summary */}
          <section className="space-y-2 border-b border-[#e2e8f0] pb-5">
            <h3 className="text-xs font-extrabold text-[#06143d]">
              Resumen de uso y facturación
            </h3>
            <div className="grid grid-cols-3 gap-3 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#64748b]">Pagado</p>
                <p className="font-extrabold text-[#06143d] tabular-nums">
                  {formatEurCrm(user.totalPaid)}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Facturas</p>
                <p className="font-extrabold text-[#06143d] tabular-nums">
                  {user.invoicesCount}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Desbloqueos</p>
                <p className="font-extrabold text-[#06143d] tabular-nums">
                  {user.unlockedCount}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Créditos</p>
                <p className="font-extrabold text-[#06143d] tabular-nums">
                  {user.unlockCredits}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Favoritos</p>
                <p className="font-bold text-[#06143d] tabular-nums">
                  {user.favoritesCount}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Contactados</p>
                <p className="font-bold text-[#06143d] tabular-nums">
                  {user.contactedCount}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">No contesta</p>
                <p className="font-bold text-[#06143d] tabular-nums">
                  {user.noAnswerCount}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Me rechaza</p>
                <p className="font-bold text-[#06143d] tabular-nums">
                  {user.rejectedCount}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Subusuarios</p>
                <p className="font-bold text-[#06143d] tabular-nums">
                  {directChildren.length}
                </p>
              </div>
            </div>
          </section>

          {/* Login Dates & Return Visits */}
          <section className="space-y-2 border-b border-[#e2e8f0] pb-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-[#06143d]">
                Registro y fechas en que volvió a entrar
              </h3>
              <span className="text-xs font-semibold text-[#64748b] tabular-nums">
                {user.loginCount} accesos
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[#64748b]">Fecha de registro</p>
                <p className="font-semibold text-[#06143d] tabular-nums">
                  {formatDateTimeEs(user.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Último acceso</p>
                <p className="font-semibold text-[#06143d] tabular-nums">
                  {user.loginCount > 0
                    ? formatDateTimeEs(user.lastLoginAt)
                    : 'Pendiente de primer acceso'}
                </p>
              </div>
            </div>
            {user.loginHistory.length > 0 && (
              <div className="pt-1">
                <ul className="space-y-1 text-xs text-[#475569] tabular-nums">
                  {(showAllLogins
                    ? user.loginHistory
                    : user.loginHistory.slice(0, 5)
                  ).map((iso, idx) => (
                    <li key={`${iso}-${idx}`} className="flex justify-between">
                      <span>
                        {idx === 0 ? 'Última entrada' : `Acceso anterior #${user.loginHistory.length - idx}`}
                      </span>
                      <span className="font-medium text-[#06143d]">
                        {formatDateTimeEs(iso)}
                      </span>
                    </li>
                  ))}
                </ul>
                {user.loginHistory.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAllLogins((v) => !v)}
                    className="mt-2 text-xs font-bold text-[#1d4ed8] hover:underline"
                  >
                    {showAllLogins
                      ? 'Mostrar menos'
                      : `Ver las ${user.loginHistory.length} entradas`}
                  </button>
                )}
              </div>
            )}
          </section>

          {/* CRM Internal Notes */}
          <section className="space-y-3 border-b border-[#e2e8f0] pb-5">
            <h3 className="text-xs font-extrabold text-[#06143d]">
              Notas internas de seguimiento
            </h3>
            <form onSubmit={handleNoteSubmit} className="space-y-2">
              <textarea
                rows={2}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Añade una nota sobre llamada, acuerdo, incidencia o próximo seguimiento..."
                className="w-full rounded-lg border border-[#d6dee8] px-3 py-2 text-xs text-[#06143d] focus:border-[#06143d] focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-[11px] text-[#64748b]">
                  <span>Próximo seguimiento:</span>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="rounded border border-[#d6dee8] px-2 py-1 text-xs text-[#06143d]"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#06143d] px-3 text-xs font-bold text-white hover:bg-[#0f2342]"
                >
                  <Send className="h-3 w-3" />
                  <span>Guardar nota</span>
                </button>
              </div>
            </form>
            {user.crmNotes.length === 0 ? (
              <p className="text-xs text-[#64748b]">
                Aún no hay notas internas para este usuario.
              </p>
            ) : (
              <ul className="space-y-2">
                {user.crmNotes.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-xs"
                  >
                    <p className="text-[#06143d]">{n.text}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-[#64748b] tabular-nums">
                      <span>{n.authorName}</span>
                      <span>·</span>
                      <span>{formatDateTimeEs(n.createdAt)}</span>
                      {n.followUpDate && (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-[#b45309]">
                            Seguimiento: {formatDateEs(n.followUpDate)}
                          </span>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Activity Timeline */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-[#06143d]">
                Histórico de lo que hizo ({userEvents.length})
              </h3>
              <select
                value={activityFilter}
                onChange={(e) =>
                  setActivityFilter(e.target.value as 'all' | CrmActivityType)
                }
                className="rounded-lg border border-[#d6dee8] bg-white px-2 py-1 text-xs text-[#06143d]"
              >
                <option value="all">Todo</option>
                {Object.entries(CRM_ACTIVITY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            {userEvents.length === 0 ? (
              <p className="text-xs text-[#64748b]">
                No hay eventos registrados con este filtro.
              </p>
            ) : (
              <ul className="space-y-2">
                {userEvents.slice(0, 60).map((ev) => (
                  <li
                    key={ev.id}
                    className="border-b border-[#f1f5f9] pb-2 text-xs last:border-b-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-[#06143d]">{ev.title}</span>
                      <span className="shrink-0 text-[11px] text-[#64748b] tabular-nums">
                        {formatDateTimeEs(ev.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#64748b]">
                      {CRM_ACTIVITY_LABELS[ev.type]}
                      {ev.details ? ` · ${ev.details}` : ''}
                      {typeof ev.amount === 'number' && ev.amount > 0
                        ? ` · ${formatEurCrm(ev.amount)}`
                        : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {canManageAll && user.isPendingInvite && onDeleteUser && (
            <div className="border-t border-[#e2e8f0] pt-4">
              <button
                type="button"
                onClick={() => {
                  onDeleteUser(user.uid);
                  onClose();
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#fecaca] bg-white px-3 text-xs font-bold text-[#dc2626] hover:bg-[#fef2f2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar alta pendiente</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
