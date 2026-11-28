import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "react-toastify";

import type {
  GameProduct,
  MockUser,
  OrderRecord,
  ShippingQuote,
} from "../types/games";
import { GAMES_DATA } from "../data/game";

interface StoreContextValue {
  games: GameProduct[];
  cartItems: GameProduct[];
  cartSubtotal: number;
  favoriteIds: string[];
  soldIds: string[];
  shipping: ShippingQuote | null;
  shippingCost: number;
  user: MockUser | null;
  orders: OrderRecord[];
  addToCart: (game: GameProduct) => boolean;
  removeFromCart: (gameId: string) => void;
  toggleFavorite: (gameId: string) => void;
  calculateShipping: (rawCep: string) => ShippingQuote | null;
  loginMock: (email: string, password: string) => boolean;
  registerMock: (
    name: string,
    email: string,
    favoritePlatform: string,
  ) => boolean;
  logoutMock: () => void;
  completeCheckout: (
    paymentMethod: OrderRecord["paymentMethod"],
  ) => OrderRecord | null;
  resetDemoStore: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  cart: "usj_games_cart_v1",
  favorites: "usj_games_favs_v1",
  sold: "usj_games_sold_v1",
  user: "usj_games_user_v1",
  orders: "usj_games_orders_v1",
  shipping: "usj_games_shipping_v1",
};

const FREE_SHIPPING_MIN = 299;
const DEFAULT_SHIPPING_PRICE = 14.9;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function buildShippingQuote(rawCep: string, subtotal: number): ShippingQuote {
  const digits = rawCep.replace(/\D/g, "");
  const formattedCep = `${digits.slice(0, 5)}-${digits.slice(5)}`;
  const prefix = Number(digits.slice(0, 2));
  const isFree = subtotal >= FREE_SHIPPING_MIN;

  let quote: ShippingQuote;

  if (prefix >= 20 && prefix <= 28) {
    quote = {
      cep: formattedCep,
      cityLabel: "Rio de Janeiro e Região (RJ)",
      method: "Entrega Expressa USJ",
      price: isFree ? 0 : 14.9,
      days: "1 a 2 dias úteis",
    };
  } else if (prefix >= 1 && prefix <= 39) {
    quote = {
      cep: formattedCep,
      cityLabel: "Sudeste (SP / MG / ES)",
      method: "SEDEX Seguro Colecionador",
      price: isFree ? 0 : 22.9,
      days: "2 a 4 dias úteis",
    };
  } else {
    quote = {
      cep: formattedCep,
      cityLabel: "Demais regiões do Brasil",
      method: "PAC / Transportadora Protegida",
      price: isFree ? 0 : 32.9,
      days: "4 a 8 dias úteis",
    };
  }

  return quote;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cartIds, setCartIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.cart, []),
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.favorites, ["zelda-wind-waker"]),
  );
  const [soldIds, setSoldIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.sold, []),
  );
  const [user, setUser] = useState<MockUser | null>(() =>
    readStorage(STORAGE_KEYS.user, null),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage(STORAGE_KEYS.orders, []),
  );
  const [savedShipping, setSavedShipping] = useState<ShippingQuote | null>(() =>
    readStorage(STORAGE_KEYS.shipping, null),
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartIds));
  }, [cartIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sold, JSON.stringify(soldIds));
  }, [soldIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.shipping, JSON.stringify(savedShipping));
  }, [savedShipping]);

  const cartItems = useMemo(
    () =>
      GAMES_DATA.filter(
        (game) => cartIds.includes(game.id) && !soldIds.includes(game.id),
      ),
    [cartIds, soldIds],
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.price, 0),
    [cartItems],
  );

  // O frete é recalculado com o subtotal atual, assim o "frete grátis"
  // some se o cliente remover itens da sacola depois de calcular o CEP.
  const shipping = useMemo(
    () =>
      savedShipping
        ? buildShippingQuote(savedShipping.cep, cartSubtotal)
        : null,
    [savedShipping, cartSubtotal],
  );

  // Valor único de frete usado na sacola e no pedido finalizado.
  const shippingCost = shipping
    ? shipping.price
    : cartSubtotal >= FREE_SHIPPING_MIN
      ? 0
      : DEFAULT_SHIPPING_PRICE;

  const addToCart = (game: GameProduct) => {
    if (soldIds.includes(game.id)) {
      toast.error("Esta peça única já foi vendida.");
      return false;
    }
    if (cartIds.includes(game.id)) {
      toast.info("Esta peça única já está na sua sacola.");
      return false;
    }
    setCartIds((prev) => [...prev, game.id]);
    toast.success(`${game.title} reservado na sua sacola!`);
    return true;
  };

  const removeFromCart = (gameId: string) => {
    const target = GAMES_DATA.find((g) => g.id === gameId);
    setCartIds((prev) => prev.filter((id) => id !== gameId));
    if (target) {
      toast.info(`${target.title} removido da sacola.`);
    }
  };

  const toggleFavorite = (gameId: string) => {
    const target = GAMES_DATA.find((g) => g.id === gameId);
    const exists = favoriteIds.includes(gameId);

    setFavoriteIds((prev) =>
      exists ? prev.filter((id) => id !== gameId) : [...prev, gameId],
    );

    if (target) {
      toast[exists ? "info" : "success"](
        exists
          ? `${target.title} removido dos favoritos.`
          : `${target.title} salvo na lista de desejos!`,
      );
    }
  };

  const calculateShipping = (rawCep: string): ShippingQuote | null => {
    const digits = rawCep.replace(/\D/g, "");
    if (digits.length !== 8) {
      toast.error("Digite um CEP válido com 8 dígitos.");
      return null;
    }

    const quote = buildShippingQuote(digits, cartSubtotal);

    setSavedShipping(quote);
    toast.success(
      quote.price === 0
        ? `Frete grátis aplicado para ${quote.cep}!`
        : `Frete calculado para ${quote.cep}.`,
    );
    return quote;
  };

  const loginMock = (email: string, password: string) => {
    if (!email.trim() || password.trim().length < 4) {
      toast.error(
        "Preencha um e-mail válido e senha com ao menos 4 caracteres.",
      );
      return false;
    }

    const inferredName = email
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    const loggedUser: MockUser = {
      id: "user-lucas-27",
      name:
        email.toLowerCase() === "lucas@usjgames.com.br"
          ? "Lucas Ferreira"
          : inferredName,
      email: email.trim(),
      favoritePlatform: "PS5 • Switch • Retrô",
    };

    setUser(loggedUser);
    toast.success(`Bem-vindo de volta, ${loggedUser.name}!`);
    return true;
  };

  const registerMock = (
    name: string,
    email: string,
    favoritePlatform: string,
  ) => {
    if (name.trim().length < 2 || !email.includes("@")) {
      toast.error("Informe seu nome e um e-mail válido para criar a conta.");
      return false;
    }

    const createdUser: MockUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      favoritePlatform: favoritePlatform || "Multiplataforma",
    };

    setUser(createdUser);
    toast.success(`Conta criada! Olá, ${createdUser.name}.`);
    return true;
  };

  const logoutMock = () => {
    setUser(null);
    toast.info("Você saiu da sua conta.");
  };

  const completeCheckout = (
    paymentMethod: OrderRecord["paymentMethod"],
  ): OrderRecord | null => {
    if (!user) {
      toast.warning("Faça login ou crie uma conta para concluir a compra.");
      return null;
    }

    if (cartItems.length === 0) {
      toast.error("Sua sacola está vazia.");
      return null;
    }

    const availableItems = cartItems.filter(
      (item) => !soldIds.includes(item.id),
    );
    if (availableItems.length === 0) {
      toast.error("As peças selecionadas já foram vendidas.");
      return null;
    }

    const finalShipping: ShippingQuote = shipping ?? {
      cep: "21710-000",
      cityLabel: "Realengo • Rio de Janeiro (RJ)",
      method: "Retirada na loja / Motoboy RJ",
      price: shippingCost,
      days: "Hoje ou 1 dia útil",
    };

    const newOrder: OrderRecord = {
      id: `USJ-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      items: availableItems,
      subtotal: cartSubtotal,
      shipping: finalShipping,
      total: cartSubtotal + finalShipping.price,
      paymentMethod,
      status: "Em separação pela curadoria",
    };

    const purchasedIds = availableItems.map((item) => item.id);
    setSoldIds((prev) => Array.from(new Set([...prev, ...purchasedIds])));
    setCartIds((prev) => prev.filter((id) => !purchasedIds.includes(id)));
    setOrders((prev) => [newOrder, ...prev]);
    toast.success(`Pedido ${newOrder.id} confirmado com sucesso!`);
    return newOrder;
  };

  const resetDemoStore = () => {
    setSoldIds([]);
    setCartIds([]);
    toast.info("Estoque de demonstração restaurado!");
  };

  return (
    <StoreContext.Provider
      value={{
        games: GAMES_DATA,
        cartItems,
        cartSubtotal,
        favoriteIds,
        soldIds,
        shipping,
        shippingCost,
        user,
        orders,
        addToCart,
        removeFromCart,
        toggleFavorite,
        calculateShipping,
        loginMock,
        registerMock,
        logoutMock,
        completeCheckout,
        resetDemoStore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore deve ser usado dentro de StoreProvider");
  }
  return ctx;
}
