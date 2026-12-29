import { useEffect } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { computeTaxBreakdown } from '../lib/billing';
import {
  CartItem,
  STORE_PRODUCTS,
  formatEur,
  getCartCount,
  getCartTotal,
} from '../lib/store';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onGoToStore: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onGoToStore,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const total = getCartTotal(items);
  const count = getCartCount(items);
  const tax = computeTaxBreakdown(total);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#06143d]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compra"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#dce3ec] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e6ecf2] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#fff0ee] text-[#ff4d36]">
              <ShoppingCart className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-[#06143d]">
                Tu carrito
              </h2>
              <p className="text-xs text-[#5c6f84] tabular-nums">
                {count} {count === 1 ? 'artículo' : 'artículos'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar carrito"
            className="rounded-lg p-1.5 text-[#5c6f84] transition-colors hover:bg-[#f4f6f9] hover:text-[#0f2342]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f4f6f9] text-[#94a3b8]">
                <ShoppingCart className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-[#0f2342]">
                Tu carrito está vacío
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#5c6f84]">
                Añade anuncios individuales a la carta por 0,99 € o elige un
                bono de contactos en la tienda virtual.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToStore();
                }}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#06143d] px-4 text-sm font-bold text-white transition-colors hover:bg-[#102766]"
              >
                <span>Ir a la tienda</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const product = STORE_PRODUCTS[item.productId];
                const lineTotal = Number(
                  (item.unitPrice * item.quantity).toFixed(2)
                );
                return (
                  <li
                    key={item.key}
                    className="rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#06143d]">
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p className="mt-0.5 truncate text-xs text-[#5c6f84]">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Quitar ${item.title} del carrito`}
                        className="shrink-0 rounded-md p-1 text-[#94a3b8] transition-colors hover:bg-white hover:text-[#dc2626]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      {product?.stackable ? (
                        <div className="inline-flex items-center rounded-lg border border-[#cfd6df] bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Reducir cantidad de ${item.title}`}
                            className="flex h-8 w-8 items-center justify-center text-[#0f2342] hover:bg-[#f4f6f9]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[28px] text-center text-xs font-bold text-[#0f2342] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Aumentar cantidad de ${item.title}`}
                            disabled={item.quantity >= 20}
                            className="flex h-8 w-8 items-center justify-center text-[#0f2342] hover:bg-[#f4f6f9] disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-[#5c6f84]">
                          Cant.: 1
                        </span>
                      )}

                      <div className="text-right tabular-nums">
                        {item.quantity > 1 && (
                          <span className="mr-2 text-[11px] text-[#64748b]">
                            {formatEur(item.unitPrice)} c/u
                          </span>
                        )}
                        <span className="font-display text-sm font-extrabold text-[#06143d]">
                          {formatEur(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer totals & checkout button */}
        {items.length > 0 && (
          <div className="border-t border-[#e6ecf2] bg-white px-5 py-4">
            <div className="space-y-1.5 text-xs text-[#5c6f84] tabular-nums">
              <div className="flex justify-between">
                <span>Base imponible</span>
                <span>{formatEur(tax.baseAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>IVA ({tax.taxRate}%)</span>
                <span>{formatEur(tax.taxAmount)}</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#e6ecf2] pt-2 text-[#06143d]">
                <span className="text-sm font-bold">Total</span>
                <span className="font-display text-xl font-extrabold">
                  {formatEur(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ff4d36] px-4 text-sm font-bold text-white transition-colors hover:bg-[#e63e28]"
            >
              <span>Finalizar compra ({formatEur(total)})</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToStore();
              }}
              className="mt-2 h-9 w-full rounded-lg border border-[#cfd6df] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:bg-[#f8fafc]"
            >
              Seguir viendo la tienda
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
