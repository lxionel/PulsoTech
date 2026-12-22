"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Product, ProductColor, CartItem, Coupon } from "@/types";
import { STORE_SETTINGS } from "@/data/products";
import { getAssetUrl } from "@/utils/paths";
import { useProducts } from "@/context/ProductsContext";
import { addCartItem, setCartQuantity, inspectCart, inspectCheckout, cartQuantityLimit, cartTotals } from "@/lib/cart-stock";
import { createMutationQueue, confirmMutation } from "@/lib/confirmed-mutation";
import { validateCoupon, parseCoupons } from "@/lib/coupon-validation";
import { cartForCache, restoreCart, persistBrowserValues } from "@/lib/browser-cache";
import {
  fetchCouponsFromSupabase,
  saveCouponsToSupabase,
  fetchStoreSettingsFromSupabase,
  saveStoreSettingsToSupabase,
  isSupabaseReady,
} from "@/lib/supabase";

export const DEFAULT_COUPONS: Coupon[] = [];

export interface CheckoutDraft {
  customerName: string;
  customerAddress: string;
  customerReference: string;
  paymentMethod: "contra_entrega" | "transferencia";
}

interface CartContextType {
  items: CartItem[];
  stockIssues: Map<string, string>;
  stockNotice: string;
  clearStockNotice: () => void;
  isCheckingStock: boolean;
  isInventoryLoading: boolean;
  isCartLoading: boolean;
  quantityLimit: (productId: string, color: string) => number;
  validateCart: () => Promise<{ items: CartItem[]; discountAmount: number; total: number; coupon: Coupon | null; whatsappNumber: string } | null>;
  addItem: (product: Product, color?: ProductColor, quantity?: number) => void;
  removeItem: (productId: string, colorName: string) => void;
  updateQuantity: (productId: string, colorName: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  checkoutDraft: CheckoutDraft;
  setCheckoutDraft: React.Dispatch<React.SetStateAction<CheckoutDraft>>;
  selectedProductForModal: Product | null;
  setSelectedProductForModal: (product: Product | null) => void;
  subtotal: number;
  discountAmount: number;
  shipping: number;
  total: number;
  itemsCount: number;
  freeShippingRemaining: number;
  whatsappNumber: string;
  setWhatsappNumber: (num: string) => Promise<void>;
  // Favorites
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  favoritesCount: number;
  isFavoritesLoading: boolean;
  isFavoritesOpen: boolean;
  // Cupones
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  addCoupon: (coupon: Omit<Coupon, "id">) => Promise<void>;
  deleteCoupon: (id: string) => Promise<void>;
  toggleCoupon: (id: string) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const RETIRED_WHATSAPP_NUMBERS = new Set(["51902377567"]);

function resolveActiveWhatsApp(candidate?: string | null): string {
  return candidate && /^51\d{9}$/.test(candidate) && !RETIRED_WHATSAPP_NUMBERS.has(candidate)
    ? candidate
    : STORE_SETTINGS.whatsappNumber;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { products, isLoading: isInventoryLoading, refreshFromCloud } = useProducts();
  const [cartState, setCartState] = useState<{ items: CartItem[]; notice: string }>({ items: [], notice: "" });
  const savedItems = cartState.items;
  const setItems = (next: CartItem[] | ((previous: CartItem[]) => CartItem[])) => {
    setCartState((previous) => ({ ...previous, items: typeof next === "function" ? next(previous.items) : next }));
  };
  const inspected = useMemo(() => inspectCart(savedItems, products), [savedItems, products]);
  const items = isInventoryLoading ? savedItems : inspected.items;
  const stockIssues = isInventoryLoading ? new Map<string, string>() : inspected.issues;
  const [isCheckingStock, setIsCheckingStock] = useState(false);
  const checkingStock = useRef(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const isCartOpen = /^\/bolsa\/?$/.test(pathname || "");
  const cartOrigin = useRef("/#catalogo");
  const cartNavigationPending = useRef(false);
  const [isCartLoading, setIsCartLoading] = useState(true);
  const isFavoritesOpen = /^\/favoritos\/?$/.test(pathname || "");
  const [isFavoritesLoading, setIsFavoritesLoading] = useState(true);
  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft>({
    customerName: "", customerAddress: "", customerReference: "", paymentMethod: "contra_entrega",
  });
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(STORE_SETTINGS.whatsappNumber);
  const [isLoaded, setIsLoaded] = useState(false);

  // Cupones
  const [coupons, setCouponsState] = useState<Coupon[]>(DEFAULT_COUPONS);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponsReady, setCouponsReady] = useState(!isSupabaseReady());
  const couponsRef = useRef(coupons);
  const [enqueue] = useState(() => createMutationQueue());
  const setCoupons = (next: Coupon[]) => { couponsRef.current = next; setCouponsState(next); };
  const effectiveCoupon = coupons.find((coupon) => coupon.id === appliedCoupon?.id && coupon.isActive) || null;

  useEffect(() => {
    cartNavigationPending.current = false;
  }, [pathname]);

  const setIsCartOpen = (isOpen: boolean) => {
    if (isOpen) {
      if (isCartOpen || cartNavigationPending.current) return;
      if (pathname?.startsWith("/") && !pathname.startsWith("//")) {
        cartOrigin.current = pathname + window.location.search + window.location.hash;
      }
      cartNavigationPending.current = true;
      router.push("/bolsa/");
    } else if (isCartOpen && !cartNavigationPending.current) {
      cartNavigationPending.current = true;
      router.push(cartOrigin.current);
    }
  };

  // Cargar datos de localStorage una sola vez tras montar en el cliente y sincronizar cupones de Supabase
  useEffect(() => {
    let isCancelled = false;
    const timer = setTimeout(async () => {
      try {
        try {
          const savedCart = localStorage.getItem("pulsotech_cart");
          if (savedCart) {
            if (!isCancelled) setItems(restoreCart(JSON.parse(savedCart)));
          }
        } catch {
          // An unavailable or invalid cache starts an empty, usable bag.
        } finally {
          if (!isCancelled) setIsCartLoading(false);
        }

        try {
          const savedFavs = localStorage.getItem("pulsotech_favorites");
          if (savedFavs) {
            const parsedFavs: unknown = JSON.parse(savedFavs);
            if (Array.isArray(parsedFavs) && !isCancelled) {
              setFavorites([...new Set(parsedFavs.filter((id): id is string => typeof id === "string"))]);
            }
          }
        } catch { /* Favorites remain usable when their cache is unavailable. */ }
        finally { if (!isCancelled) setIsFavoritesLoading(false); }

        if (isSupabaseReady()) {
          // Optional browser storage cannot interrupt authoritative settings reads.
          const [cloudCoupons, cloudSettings] = await Promise.all([fetchCouponsFromSupabase(), fetchStoreSettingsFromSupabase()]);
          if (!isCancelled) {
            setCoupons(cloudCoupons || []);
            setCouponsReady(cloudCoupons !== null);
            setWhatsappNumber(resolveActiveWhatsApp(cloudSettings?.whatsappNumber));
          }
        } else {
          try {
            const savedCoupons = localStorage.getItem("pulsotech_coupons");
            if (savedCoupons && !isCancelled) setCoupons(parseCoupons(JSON.parse(savedCoupons)));
            const savedPhone = localStorage.getItem("pulsotech_phone");
            if (!isCancelled) setWhatsappNumber(resolveActiveWhatsApp(savedPhone));
          } catch { /* Invalid optional settings leave an empty coupon list. */ }
        }
      } catch {
        // Ignorar error de parsing
      } finally {
        if (!isCancelled) setIsLoaded(true);
      }
    }, 0);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // Guardar en localStorage únicamente después de haber completado la carga inicial
  useEffect(() => {
    if (!isLoaded) return;
    try {
      persistBrowserValues(localStorage, [
        ["pulsotech_cart", JSON.stringify(cartForCache(savedItems))],
      ]);
    } catch { /* Storage can be disabled entirely; the current session remains usable. */ }
  }, [savedItems, isLoaded]);

  // Coupon or contact changes must not overwrite another tab's current bag.
  useEffect(() => {
    if (!isLoaded) return;
    try {
      persistBrowserValues(localStorage, [
        ["pulsotech_phone", whatsappNumber],
        ["pulsotech_coupons", JSON.stringify(coupons)],
      ]);
    } catch { /* Storage can be disabled entirely; the current session remains usable. */ }
  }, [whatsappNumber, coupons, isLoaded]);

  useEffect(() => {
    if (isFavoritesLoading) return;
    try {
      persistBrowserValues(localStorage, [["pulsotech_favorites", JSON.stringify(favorites)]]);
    } catch { /* Favorites still work for this session when storage is disabled. */ }
  }, [favorites, isFavoritesLoading]);

  const clearStockNotice = () => setCartState((previous) => ({ ...previous, notice: "" }));
  const setStockNotice = (notice: string) => setCartState((previous) => ({ ...previous, notice }));
  const quantityLimit = (productId: string, color: string) => cartQuantityLimit(items, products, productId, color);

  const addItem = (product: Product, color?: ProductColor, quantity = 1) => {
    if (checkingStock.current) return;
    setIsCartOpen(true);
    if (isInventoryLoading) {
      setStockNotice("Estamos cargando la disponibilidad. Intenta de nuevo en un momento.");
      return;
    }
    const validColor = color || product.colors?.[0] || {
      name: "Original", hex: "#18181b", image: product.images?.[0] || getAssetUrl("/placeholder-earbuds.svg"),
    };
    setCartState((previous) => addCartItem(previous.items, products, product.id, validColor, quantity));
  };

  const removeItem = (productId: string, colorName: string) => {
    if (checkingStock.current) return;
    setCartState((previous) => ({
      items: previous.items.filter((item) => !(item.product.id === productId && (item.selectedColor?.name || "Original") === colorName)),
      notice: "",
    }));
  };

  const updateQuantity = (productId: string, colorName: string, quantity: number) => {
    if (checkingStock.current) return;
    if (isInventoryLoading) {
      setStockNotice("Estamos cargando la disponibilidad. Intenta de nuevo en un momento.");
      return;
    }
    setCartState((previous) => setCartQuantity(previous.items, products, productId, colorName, quantity));
  };

  const clearCart = () => {
    if (checkingStock.current) return;
    setCartState({ items: [], notice: "" });
    setAppliedCoupon(null);
  };

  const validateCart = async () => {
    if (checkingStock.current || savedItems.length === 0) return null;
    if (isInventoryLoading) {
      setStockNotice("Estamos cargando la disponibilidad. Intenta de nuevo en un momento.");
      return null;
    }
    checkingStock.current = true;
    setIsCheckingStock(true);
    try {
      const cloud = isSupabaseReady();
      const [latestProducts, latestCoupons, latestSettings] = cloud
        ? await Promise.all([refreshFromCloud(), fetchCouponsFromSupabase(), fetchStoreSettingsFromSupabase()])
        : [products, coupons, { whatsappNumber }];
      if (latestProducts === null || latestCoupons === null || latestSettings === null) {
        setStockNotice("No pudimos comprobar la disponibilidad y las condiciones de tu pedido. Intenta de nuevo.");
        return null;
      }
      const recipient = resolveActiveWhatsApp(latestSettings.whatsappNumber);
      if (!/^51\d{9}$/.test(recipient)) { setStockNotice("El contacto de la tienda no está disponible. Intenta más tarde."); return null; }
      setWhatsappNumber(recipient);
      const checked = inspectCheckout(savedItems, latestProducts, effectiveCoupon, latestCoupons);
      setCoupons(latestCoupons); setCouponsReady(true);
      setAppliedCoupon(checked.coupon);
      setItems(checked.items);
      if (checked.issues.size > 0) {
        setStockNotice("Revisa los productos marcados en tu bolsa antes de continuar.");
        return null;
      }
      if (checked.pricesChanged) {
        setStockNotice("Se actualizaron los precios de tu bolsa. Revisa el total y vuelve a pulsar Pedir por WhatsApp.");
        return null;
      }
      if (checked.couponChanged) {
        setStockNotice("El cupón cambió o ya no está disponible. Actualizamos el total; revísalo antes de continuar.");
        return null;
      }
      clearStockNotice();
      return { items: checked.items, discountAmount: checked.discountAmount, total: checked.total, coupon: checked.coupon, whatsappNumber: recipient };
    } catch {
      setStockNotice("No pudimos comprobar el stock. Intenta de nuevo antes de enviar tu pedido.");
      return null;
    } finally {
      checkingStock.current = false;
      setIsCheckingStock(false);
    }
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  // Manejadores de Cupones
  const applyCoupon = (code: string): { success: boolean; message: string } => {
    if (!couponsReady) return { success: false, message: "No pudimos cargar los cupones. Vuelve a cargar la página e intenta de nuevo." };
    const cleanCode = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === cleanCode);

    if (!found) {
      return { success: false, message: "El cupón ingresado no existe." };
    }
    if (!found.isActive) {
      return { success: false, message: "Este cupón ya no está activo." };
    }
    if (found.minPurchase && subtotal < found.minPurchase) {
      return {
        success: false,
        message: `El monto mínimo para este cupón es de ${STORE_SETTINGS.currencySymbol}${found.minPurchase.toFixed(2)}.`,
      };
    }

    setAppliedCoupon(found);
    return { success: true, message: `¡Cupón ${found.code} aplicado correctamente!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const persistCoupons = async (next: Coupon[]) => {
    if (!couponsReady) throw new Error("Carga los cupones actuales antes de modificarlos para evitar reemplazar la lista.");
    const commit = () => { couponsRef.current = next; setCoupons(next); setCouponsReady(true); };
    if (isSupabaseReady()) await confirmMutation(() => saveCouponsToSupabase(next), commit);
    else commit();
  };

  const addCoupon = (data: Omit<Coupon, "id">) => enqueue(async () => {
    validateCoupon(data);
    const code = data.code.trim().toUpperCase();
    if (couponsRef.current.some((coupon) => coupon.code.toUpperCase() === code)) throw new Error("Ya existe ese cupón.");
    await persistCoupons([{ ...data, code, id: crypto.randomUUID() }, ...couponsRef.current]);
  });
  const deleteCoupon = (id: string) => enqueue(async () => {
    await persistCoupons(couponsRef.current.filter((coupon) => coupon.id !== id));
    if (appliedCoupon?.id === id) setAppliedCoupon(null);
  });
  const toggleCoupon = (id: string) => enqueue(async () => {
    await persistCoupons(couponsRef.current.map((coupon) => coupon.id === id ? { ...coupon, isActive: !coupon.isActive } : coupon));
  });

  // Cálculos de Totales - El total es exactamente subtotal menos descuento (sin cargos ocultos de envío)
  const { subtotal, discountAmount, total } = cartTotals(items, effectiveCoupon);

  // Costo de envío es 0 ya que se coordina vía WhatsApp
  const shipping = 0;
  const itemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingRemaining = 0;
  const favoritesCount = favorites.length;

  const handleSetWhatsappNumber = (num: string) => enqueue(async () => {
    if (!/^51\d{9}$/.test(num)) throw new Error("Ingresa un número de Perú con el código 51 y nueve dígitos.");
    const commit = () => setWhatsappNumber(num);
    if (isSupabaseReady()) await confirmMutation(() => saveStoreSettingsToSupabase("whatsapp_number", num), commit);
    else commit();
  });

  return (
    <CartContext.Provider
      value={{
        items,
        stockIssues,
        stockNotice: cartState.notice,
        clearStockNotice,
        isCheckingStock,
        isInventoryLoading,
        isCartLoading,
        quantityLimit,
        validateCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        checkoutDraft,
        setCheckoutDraft,
        selectedProductForModal,
        setSelectedProductForModal,
        subtotal,
        discountAmount,
        shipping,
        total,
        itemsCount,
        freeShippingRemaining,
        whatsappNumber,
        setWhatsappNumber: handleSetWhatsappNumber,
        favorites,
        toggleFavorite,
        isFavorite,
        favoritesCount,
        isFavoritesLoading,
        isFavoritesOpen,
        coupons,
        appliedCoupon: effectiveCoupon,
        applyCoupon,
        removeCoupon,
        addCoupon,
        deleteCoupon,
        toggleCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de un CartProvider");
  }
  return context;
}
