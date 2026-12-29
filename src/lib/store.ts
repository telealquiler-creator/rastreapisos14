import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { PropertyListing, VerifiedPack } from '../types';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export type StoreProductId =
  | 'single_listing'
  | 'verified_pack'
  | 'access_1d'
  | 'access_7d'
  | 'access_15d'
  | 'access_30d'
  | 'access_60d'
  | 'pack_5'
  | 'pack_15'
  | 'premium_30d'
  | 'visit_concierge'
  | 'whatsapp_priority';

export type AccessPassProductId =
  | 'access_1d'
  | 'access_7d'
  | 'access_15d'
  | 'access_30d'
  | 'access_60d';

export interface StoreProduct {
  id: StoreProductId;
  name: string;
  shortName: string;
  description: string;
  price: number; // EUR (IVA included)
  originalPrice?: number;
  badge?: string;
  credits?: number;
  durationDays?: number;
  isListingSpecific?: boolean;
  stackable: boolean;
  features: string[];
}

export interface CartItem {
  key: string;
  productId: StoreProductId;
  title: string;
  subtitle?: string;
  unitPrice: number;
  quantity: number;
  listingId?: string;
  listingRef?: string;
  packId?: string;
  packListingIds?: string[];
}

export const STORE_PRODUCTS: Record<StoreProductId, StoreProduct> = {
  single_listing: {
    id: 'single_listing',
    name: 'Desbloqueo individual de anuncio',
    shortName: '1 anuncio a la carta',
    description:
      'Accede al teléfono completo, WhatsApp directo, enlace original con fotos reales y descripción de un anuncio concreto.',
    price: 0.99,
    badge: 'A la carta',
    isListingSpecific: true,
    stackable: false,
    features: [
      'Teléfono completo del propietario sin ocultar',
      'Chat directo por WhatsApp',
      'Enlace al anuncio original y fotos reales',
      'Acceso permanente a este anuncio',
    ],
  },
  verified_pack: {
    id: 'verified_pack',
    name: 'Pack de anuncios verificados hoy',
    shortName: 'Pack verificados hoy',
    description:
      'Acceso de pago único a un lote de anuncios comprobados hoy por nuestro equipo de verificadores.',
    price: 0,
    badge: 'Verificados hoy',
    stackable: false,
    features: [
      'Teléfono completo y WhatsApp de cada anuncio del pack',
      'Capturas de prueba del verificador incluidas',
      'Acceso de pago único, sin renovaciones automáticas',
    ],
  },
  access_1d: {
    id: 'access_1d',
    name: 'Acceso a todos los contactos (1 día)',
    shortName: 'Acceso total 1 día',
    description:
      'Accede a todos los contactos, teléfonos, WhatsApp y pruebas de verificación durante 1 día por un pago único.',
    price: 3,
    badge: '24 horas',
    durationDays: 1,
    stackable: false,
    features: [
      'Todos los contactos desbloqueados durante 1 día',
      'Acceso de pago único, sin renovaciones automáticas',
      'Acceso a fotos, descripción y pruebas de verificación',
    ],
  },
  access_7d: {
    id: 'access_7d',
    name: 'Acceso a todos los contactos (7 días)',
    shortName: 'Acceso total 7 días',
    description:
      'Accede a todos los contactos, teléfonos, WhatsApp y pruebas de verificación durante 7 días por un pago único.',
    price: 5,
    badge: '1 semana',
    durationDays: 7,
    stackable: false,
    features: [
      'Todos los contactos desbloqueados durante 7 días',
      'Acceso de pago único, sin renovaciones automáticas',
      'Acceso a fotos, descripción y pruebas de verificación',
    ],
  },
  access_15d: {
    id: 'access_15d',
    name: 'Acceso a todos los contactos (15 días)',
    shortName: 'Acceso total 15 días',
    description:
      'Accede a todos los contactos, teléfonos, WhatsApp y pruebas de verificación durante 15 días por un pago único.',
    price: 7,
    badge: 'Quincenal',
    durationDays: 15,
    stackable: false,
    features: [
      'Todos los contactos desbloqueados durante 15 días',
      'Acceso de pago único, sin renovaciones automáticas',
      'Acceso a fotos, descripción y pruebas de verificación',
    ],
  },
  access_30d: {
    id: 'access_30d',
    name: 'Acceso a todos los contactos (30 días)',
    shortName: 'Acceso total 30 días',
    description:
      'Accede a todos los contactos, teléfonos, WhatsApp y pruebas de verificación durante 30 días por un pago único.',
    price: 9,
    badge: '1 mes',
    durationDays: 30,
    stackable: false,
    features: [
      'Todos los contactos desbloqueados durante 30 días',
      'Acceso de pago único, sin renovaciones automáticas',
      'Acceso a fotos, descripción y pruebas de verificación',
    ],
  },
  access_60d: {
    id: 'access_60d',
    name: 'Acceso a todos los contactos (60 días)',
    shortName: 'Acceso total 60 días',
    description:
      'Accede a todos los contactos, teléfonos, WhatsApp y pruebas de verificación durante 60 días por un pago único.',
    price: 10,
    badge: 'Mejor precio',
    durationDays: 60,
    stackable: false,
    features: [
      'Todos los contactos desbloqueados durante 60 días',
      'Acceso de pago único, sin renovaciones automáticas',
      'Acceso a fotos, descripción y pruebas de verificación',
    ],
  },
  pack_5: {
    id: 'pack_5',
    name: 'Bono 5 contactos',
    shortName: 'Bono 5 contactos',
    description:
      '5 créditos para desbloquear los anuncios que tú elijas cuando los necesites, sin caducidad mensual.',
    price: 4,
    originalPrice: 4.95,
    badge: 'Ahorra 19 %',
    credits: 5,
    stackable: true,
    features: [
      '5 desbloqueos individuales (0,80 € / contacto)',
      'Acceso de pago único, sin renovaciones',
      'Válido para pisos y habitaciones',
      'Usa tus créditos al instante desde cada anuncio',
    ],
  },
  pack_15: {
    id: 'pack_15',
    name: 'Bono 15 contactos',
    shortName: 'Bono 15 contactos',
    description:
      'La opción ideal si vas a visitar varias opciones. 15 desbloqueos flexibles al mejor precio por contacto.',
    price: 9.75,
    originalPrice: 14.85,
    badge: 'Más popular',
    credits: 15,
    stackable: true,
    features: [
      '15 desbloqueos individuales (0,65 € / contacto)',
      'Acceso de pago único, sin renovaciones',
      'Ahorras más de 5 € respecto a compra suelta',
      'Compatible con todos los filtros y favoritos',
    ],
  },
  premium_30d: {
    id: 'premium_30d',
    name: 'Acceso Premium 30 días',
    shortName: 'Premium 30 días',
    description:
      'Acceso ilimitado a todos los anuncios particulares, teléfonos, WhatsApp, fotos y descripciones durante 30 días.',
    price: 29,
    badge: 'Ilimitado',
    durationDays: 30,
    stackable: false,
    features: [
      'Contactos ilimitados durante 30 días naturales',
      'Pago único, sin renovación automática',
      'Acceso completo a fotos y descripciones reales',
      'Soporte prioritario en tu cuenta',
    ],
  },
  visit_concierge: {
    id: 'visit_concierge',
    name: 'Contactamos con el propietario por ti y te ponemos visitas',
    shortName: 'Gestión de visitas',
    description:
      'Nuestro equipo escribe por WhatsApp y llama al propietario particular por ti, confirma disponibilidad real y te deja las visitas concertadas.',
    price: 15,
    badge: 'Servicio VIP',
    stackable: true,
    features: [
      'Contactamos al propietario por WhatsApp y teléfono por ti',
      'Confirmamos que es particular y sigue disponible',
      'Te coordinamos fecha y hora de visita según tu horario',
      'Acceso de pago único, sin renovaciones automáticas',
    ],
  },
  whatsapp_priority: {
    id: 'whatsapp_priority',
    name: 'Plantilla personalizada de primer mensaje',
    shortName: 'Mensaje WhatsApp Pro',
    description:
      'Activación de mensaje de presentación optimizado para aumentar la tasa de respuesta de propietarios particulares.',
    price: 4.9,
    badge: 'Extra',
    stackable: true,
    features: [
      'Mensajes listos para copiar y enviar por WhatsApp',
      'Enfoque directo para perfil solvente / estudiante',
      'Facturación inmediata en tu historial',
    ],
  },
};

export const ACCESS_PASS_PRODUCT_IDS: AccessPassProductId[] = [
  'access_1d',
  'access_7d',
  'access_15d',
  'access_30d',
  'access_60d',
];

export const STORE_CATALOG_LIST: StoreProduct[] = [
  STORE_PRODUCTS.visit_concierge,
  STORE_PRODUCTS.access_1d,
  STORE_PRODUCTS.access_7d,
  STORE_PRODUCTS.access_15d,
  STORE_PRODUCTS.access_30d,
  STORE_PRODUCTS.access_60d,
  STORE_PRODUCTS.pack_5,
  STORE_PRODUCTS.pack_15,
  STORE_PRODUCTS.whatsapp_priority,
];

const CART_STORAGE_PREFIX = 'rastreapisos_cart_v1:';
const UNLOCKED_STORAGE_PREFIX = 'rastreapisos_unlocked_listings_v1:';
const CREDITS_STORAGE_PREFIX = 'rastreapisos_unlock_credits_v1:';

export function formatEur(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${safe.toFixed(2).replace('.', ',')} €`;
}

export function buildSingleListingCartKey(listingId: string): string {
  return `single_listing:${listingId}`;
}

export function buildVerifiedPackCartKey(packId: string): string {
  return `verified_pack:${packId}`;
}

export function createVerifiedPackCartItem(
  pack: VerifiedPack,
  resolvedListingIds: string[]
): CartItem {
  const count = resolvedListingIds.length;
  return {
    key: buildVerifiedPackCartKey(pack.id),
    productId: 'verified_pack',
    title: pack.name,
    subtitle: `${count} ${count === 1 ? 'anuncio verificado hoy' : 'anuncios verificados hoy'} · Pago único`,
    unitPrice: Number(pack.price.toFixed(2)),
    quantity: 1,
    packId: pack.id,
    packListingIds: resolvedListingIds,
  };
}

export function createListingCartItem(
  listing: PropertyListing,
  rastreaRef: string
): CartItem {
  const location =
    listing.neighborhood &&
    listing.neighborhood.trim().toLowerCase() !== listing.city.trim().toLowerCase()
      ? `${listing.neighborhood}, ${listing.city}`
      : listing.city;
  return {
    key: buildSingleListingCartKey(listing.id),
    productId: 'single_listing',
    title: `Anuncio ${rastreaRef} · ${listing.type}`,
    subtitle: `${location} · ${listing.price} €/mes`,
    unitPrice: STORE_PRODUCTS.single_listing.price,
    quantity: 1,
    listingId: listing.id,
    listingRef: rastreaRef,
  };
}

export function createProductCartItem(
  productId: Exclude<StoreProductId, 'single_listing'>,
  overridePrice?: number
): CartItem {
  const product = STORE_PRODUCTS[productId];
  const price =
    typeof overridePrice === 'number' && overridePrice > 0
      ? overridePrice
      : product.price;
  return {
    key: productId,
    productId,
    title: product.name,
    subtitle: product.credits
      ? `Incluye ${product.credits} créditos de desbloqueo`
      : product.durationDays
      ? `Duración: ${product.durationDays} días naturales`
      : 'Servicio digital puntual',
    unitPrice: price,
    quantity: 1,
  };
}

export function addItemToCart(cart: CartItem[], item: CartItem): CartItem[] {
  const existing = cart.find((entry) => entry.key === item.key);
  if (existing) {
    const product = STORE_PRODUCTS[item.productId];
    if (!product?.stackable) {
      return cart;
    }
    return cart.map((entry) =>
      entry.key === item.key
        ? { ...entry, quantity: Math.min(20, entry.quantity + 1) }
        : entry
    );
  }
  return [...cart, item];
}

export function updateCartQuantity(
  cart: CartItem[],
  key: string,
  delta: number
): CartItem[] {
  return cart
    .map((entry) => {
      if (entry.key !== key) return entry;
      const product = STORE_PRODUCTS[entry.productId];
      if (!product?.stackable && delta > 0) return entry;
      return { ...entry, quantity: entry.quantity + delta };
    })
    .filter((entry) => entry.quantity > 0 && entry.quantity <= 20);
}

export function removeCartItem(cart: CartItem[], key: string): CartItem[] {
  return cart.filter((entry) => entry.key !== key);
}

export function getCartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartTotal(cart: CartItem[]): number {
  const raw = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  return Number(raw.toFixed(2));
}

export function summarizeCartPurchase(cart: CartItem[]): {
  concept: string;
  listingIds: string[];
  creditsToAdd: number;
  grantsPremium: boolean;
  total: number;
} {
  const listingIds: string[] = [];
  let creditsToAdd = 0;
  let grantsPremium = false;

  for (const item of cart) {
    const product = STORE_PRODUCTS[item.productId];
    if (item.productId === 'single_listing' && item.listingId) {
      if (!listingIds.includes(item.listingId)) {
        listingIds.push(item.listingId);
      }
    }
    if (item.productId === 'verified_pack' && Array.isArray(item.packListingIds)) {
      for (const id of item.packListingIds) {
        if (id && !listingIds.includes(id)) {
          listingIds.push(id);
        }
      }
    }
    if (product?.credits) {
      creditsToAdd += product.credits * item.quantity;
    }
    if (product?.durationDays) {
      grantsPremium = true;
    }
  }

  const total = getCartTotal(cart);
  const concept =
    cart.length === 1
      ? cart[0].quantity > 1
        ? `${cart[0].title} × ${cart[0].quantity}`
        : cart[0].title
      : `Pedido a la carta RastreaPisos (${getCartCount(cart)} artículos)`;

  return {
    concept,
    listingIds,
    creditsToAdd,
    grantsPremium,
    total,
  };
}

export function loadCart(userKey: string): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${CART_STORAGE_PREFIX}${userKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.key === 'string' &&
        typeof item.productId === 'string' &&
        item.productId in STORE_PRODUCTS &&
        typeof item.title === 'string' &&
        typeof item.unitPrice === 'number' &&
        Number.isFinite(item.unitPrice) &&
        typeof item.quantity === 'number' &&
        item.quantity >= 1 &&
        item.quantity <= 20
    );
  } catch {
    return [];
  }
}

export function saveCart(userKey: string, cart: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${CART_STORAGE_PREFIX}${userKey}`,
      JSON.stringify(cart)
    );
  } catch {
    // ignore storage errors
  }
}

export function loadUnlockedListingIds(userKey: string): string[] {
  if (typeof window === 'undefined' || !userKey) return [];
  try {
    const raw = window.localStorage.getItem(
      `${UNLOCKED_STORAGE_PREFIX}${userKey}`
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter((id): id is string => typeof id === 'string' && id.length > 0)
      )
    );
  } catch {
    return [];
  }
}

export function saveUnlockedListingIds(userKey: string, ids: string[]): void {
  if (typeof window === 'undefined' || !userKey) return;
  try {
    window.localStorage.setItem(
      `${UNLOCKED_STORAGE_PREFIX}${userKey}`,
      JSON.stringify(Array.from(new Set(ids)))
    );
  } catch {
    // ignore storage errors
  }
}

export function loadUnlockCredits(userKey: string): number {
  if (typeof window === 'undefined' || !userKey) return 0;
  try {
    const raw = window.localStorage.getItem(`${CREDITS_STORAGE_PREFIX}${userKey}`);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveUnlockCredits(userKey: string, credits: number): void {
  if (typeof window === 'undefined' || !userKey) return;
  try {
    const safe = Math.max(0, Math.floor(credits));
    window.localStorage.setItem(`${CREDITS_STORAGE_PREFIX}${userKey}`, String(safe));
  } catch {
    // ignore storage errors
  }
}

/** Basic Luhn check for simulated card entry validation. */
export function isValidCardNumberFormat(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidCardExpiry(raw: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(raw.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const expDate = new Date(year, month, 0, 23, 59, 59);
  return expDate.getTime() >= now.getTime();
}

function canSyncCart(userId: string): boolean {
  const current = auth.currentUser;
  return Boolean(current && current.uid === userId && current.emailVerified);
}

function sanitizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof (item as CartItem).key === 'string' &&
        typeof (item as CartItem).productId === 'string' &&
        (item as CartItem).productId in STORE_PRODUCTS &&
        typeof (item as CartItem).title === 'string' &&
        typeof (item as CartItem).unitPrice === 'number' &&
        Number.isFinite((item as CartItem).unitPrice) &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity >= 1 &&
        (item as CartItem).quantity <= 20
    )
    .slice(0, 30)
    .map((item) => ({
      key: item.key.slice(0, 140),
      productId: item.productId,
      title: item.title.slice(0, 140),
      subtitle: typeof item.subtitle === 'string' ? item.subtitle.slice(0, 200) : '',
      unitPrice: Number(item.unitPrice.toFixed(2)),
      quantity: Math.floor(item.quantity),
      ...(typeof item.listingId === 'string' ? { listingId: item.listingId.slice(0, 128) } : {}),
      ...(typeof item.listingRef === 'string' ? { listingRef: item.listingRef.slice(0, 60) } : {}),
      ...(typeof item.packId === 'string' ? { packId: item.packId.slice(0, 128) } : {}),
      ...(Array.isArray(item.packListingIds)
        ? {
            packListingIds: item.packListingIds
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 100),
          }
        : {}),
    }));
}

export async function loadCartFromFirestore(
  userId: string,
  fallbackLocal: CartItem[] = []
): Promise<CartItem[]> {
  if (!canSyncCart(userId)) return fallbackLocal;
  const path = `users/${userId}/state/cart`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'state', 'cart'));
    if (!snap.exists()) {
      if (fallbackLocal.length > 0) {
        await saveCartToFirestore(userId, fallbackLocal);
      }
      return fallbackLocal;
    }
    const raw = snap.data() as Record<string, unknown>;
    const items = sanitizeCartItems(raw.items);
    saveCart(userId, items);
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveCartToFirestore(
  userId: string,
  cart: CartItem[]
): Promise<void> {
  if (!canSyncCart(userId)) return;
  const path = `users/${userId}/state/cart`;
  try {
    await setDoc(doc(db, 'users', userId, 'state', 'cart'), {
      ownerId: userId,
      items: sanitizeCartItems(cart),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
