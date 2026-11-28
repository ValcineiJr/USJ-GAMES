import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiTrash2,
  FiTruck,
  FiCheckCircle,
  FiArrowRight,
  FiArrowLeft,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";
import { useStore } from "../../context/StoreContext";
import type { OrderRecord } from "../../types/games";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

type CheckoutStep = "bag" | "checkout" | "receipt";

export function CartDrawer({ isOpen, onClose, onOpenAuth }: CartDrawerProps) {
  const {
    cartItems,
    cartSubtotal,
    removeFromCart,
    shipping,
    calculateShipping,
    user,
    completeCheckout,
  } = useStore();

  const [step, setStep] = useState<CheckoutStep>("bag");
  const [cepInput, setCepInput] = useState(shipping?.cep ?? "");
  const [address, setAddress] = useState(
    "Rua Bernardo de Vasconcelos, 120 - Realengo, RJ",
  );
  const [paymentMethod, setPaymentMethod] =
    useState<OrderRecord["paymentMethod"]>("Pix");
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  const shippingCost = shipping
    ? shipping.price
    : cartSubtotal >= 299
      ? 0
      : 14.9;
  const totalAmount = cartSubtotal + shippingCost;

  const handleClose = () => {
    if (step === "receipt") {
      setStep("bag");
      setLastOrder(null);
    }
    onClose();
  };

  const handleGoToCheckout = () => {
    if (cartItems.length === 0) return;
    setLastOrder(null);
    setStep("checkout");
  };

  const handleBackToBag = () => {
    setLastOrder(null);
    setStep("bag");
  };

  const handleConfirmOrder = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step !== "checkout") return;
    if (!user || address.trim().length < 6) return;

    const order = completeCheckout(paymentMethod);
    if (order) {
      setLastOrder(order);
      setStep("receipt");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-surface-inverse/60 backdrop-blur-xs flex justify-end"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-elevated h-full flex flex-col border-l border-border-subtle overflow-hidden"
          >
            {/* Topo do Drawer */}
            <div className="shrink-0 px-5 py-4 border-b border-border-subtle/50 flex items-center justify-between gap-3 bg-surface-elevated">
              <div className="flex items-center gap-2 min-w-0">
                {step === "checkout" && (
                  <button
                    type="button"
                    onClick={handleBackToBag}
                    className="p-1.5 rounded-lg hover:bg-surface-subtle cursor-pointer shrink-0"
                    aria-label="Voltar para sacola"
                  >
                    <FiArrowLeft />
                  </button>
                )}
                <h2 className="text-base font-bold text-ink-primary truncate">
                  {step === "bag" && `Sua Sacola (${cartItems.length})`}
                  {step === "checkout" && "Finalizar Pedido"}
                  {step === "receipt" && "Pedido Confirmado"}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar sacola"
                className="p-2 rounded-lg hover:bg-surface-subtle cursor-pointer shrink-0"
              >
                <FiX />
              </button>
            </div>

            {/* Corpo com rolagem única */}
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4">
              {step === "bag" && (
                <>
                  {cartItems.length === 0 ? (
                    <div className="py-16 text-center space-y-3">
                      <FiShoppingBag className="mx-auto text-3xl text-ink-secondary" />
                      <p className="text-sm font-bold text-ink-primary">
                        Sua sacola está vazia
                      </p>
                      <p className="text-xs text-ink-secondary max-w-xs mx-auto">
                        Explore o catálogo da USJ Games e reserve sua próxima
                        peça antes que outro colecionador leve.
                      </p>
                    </div>
                  ) : (
                    <>
                      <ul className="space-y-3">
                        {cartItems.map((item) => (
                          <li
                            key={item.id}
                            className="flex gap-3 p-3 rounded-xl bg-surface-subtle/70 border border-border-subtle/40"
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="h-16 w-16 rounded-lg object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-micro text-ink-secondary truncate">
                                {item.platformName} • {item.completeness}
                              </p>
                              <h3 className="text-xs font-bold text-ink-primary truncate">
                                {item.title}
                              </h3>
                              <p className="text-xs font-bold text-ink-primary mt-1">
                                {item.price.toLocaleString("pt-BR", {
                                  style: "currency",
                                  currency: "BRL",
                                })}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Remover ${item.title}`}
                              className="self-start p-1.5 text-ink-secondary hover:text-tone-alert cursor-pointer shrink-0"
                            >
                              <FiTrash2 />
                            </button>
                          </li>
                        ))}
                      </ul>

                      {/* Cálculo de frete na sacola */}
                      <div className="p-3.5 rounded-xl bg-surface-subtle space-y-2">
                        <label
                          htmlFor="drawer-cep-input"
                          className="flex items-center gap-1.5 text-micro font-bold uppercase text-ink-secondary"
                        >
                          <FiTruck className="shrink-0" />
                          Frete por CEP
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="drawer-cep-input"
                            type="text"
                            maxLength={9}
                            value={cepInput}
                            onChange={(e) => setCepInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                calculateShipping(cepInput);
                              }
                            }}
                            placeholder="00000-000"
                            className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-surface-elevated text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                          />
                          <button
                            type="button"
                            onClick={() => calculateShipping(cepInput)}
                            className="h-9 px-3.5 rounded-lg bg-surface-inverse text-ink-inverse text-xs font-semibold hover:opacity-90 cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            Calcular
                          </button>
                        </div>
                        {shipping && (
                          <p className="text-mini text-ink-primary font-medium leading-snug">
                            {shipping.cityLabel} — {shipping.days} (
                            {shipping.price === 0
                              ? "Grátis"
                              : shipping.price.toLocaleString("pt-BR", {
                                  style: "currency",
                                  currency: "BRL",
                                })}
                            )
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </>
              )}

              {step === "checkout" && (
                <form
                  id="checkout-form"
                  onSubmit={handleConfirmOrder}
                  className="space-y-4"
                >
                  {/* Status da conta: aviso clean quando não logado */}
                  {!user ? (
                    <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-subtle/70 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ink-primary flex items-center gap-1.5">
                          <FiUser className="text-ink-secondary shrink-0" />
                          <span>Login necessário para concluir</span>
                        </p>
                        <p className="text-mini text-ink-secondary mt-0.5 leading-snug">
                          Entre ou crie sua conta para registrar o pedido.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAuth();
                        }}
                        className="h-8 px-3 rounded-lg bg-surface-inverse text-ink-inverse text-micro font-semibold hover:opacity-90 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        Entrar
                      </button>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-subtle/50 space-y-0.5">
                      <span className="text-micro font-bold uppercase text-ink-secondary flex items-center gap-1.5">
                        <FiUser />
                        Comprador
                      </span>
                      <p className="text-xs font-bold text-ink-primary truncate">
                        {user.name} • {user.email}
                      </p>
                    </div>
                  )}

                  {/* Endereço de entrega */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkout-address-input"
                      className="block text-micro font-bold uppercase text-ink-secondary"
                    >
                      Endereço de entrega
                    </label>
                    <input
                      id="checkout-address-input"
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                    />
                  </div>

                  {/* Forma de pagamento simulada */}
                  <div className="space-y-2">
                    <span className="block text-micro font-bold uppercase text-ink-secondary">
                      Forma de pagamento (Simulação)
                    </span>
                    <div className="space-y-2">
                      {(
                        ["Pix", "Cartão de Crédito", "Crédito USJ"] as const
                      ).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            paymentMethod === method
                              ? "border-border-strong bg-surface-subtle text-ink-primary"
                              : "border-border-subtle/60 bg-surface-elevated text-ink-secondary hover:text-ink-primary"
                          }`}
                        >
                          <span className="truncate">{method}</span>
                          {method === "Pix" && (
                            <span className="bg-accent-primary text-ink-primary text-micro font-bold px-2 py-0.5 rounded-sm shrink-0 whitespace-nowrap">
                              Aprovação imediata
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </form>
              )}

              {step === "receipt" && lastOrder && (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-accent-primary/30 border border-tone-verified/40 text-center space-y-2">
                    <FiCheckCircle className="mx-auto text-3xl text-tone-verified" />
                    <h3 className="text-base font-bold text-ink-primary">
                      Peça reservada com sucesso!
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      Código do pedido: <strong>{lastOrder.id}</strong>
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-surface-subtle space-y-2 text-xs">
                    <p>
                      <strong>Status:</strong> {lastOrder.status}
                    </p>
                    <p>
                      <strong>Pagamento:</strong> {lastOrder.paymentMethod}
                    </p>
                    <p>
                      <strong>Entrega:</strong> {lastOrder.shipping.method} (
                      {lastOrder.shipping.days})
                    </p>
                    <p>
                      <strong>Total pago:</strong>{" "}
                      {lastOrder.total.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé fixo do Drawer */}
            {cartItems.length > 0 && step !== "receipt" && (
              <div className="shrink-0 p-5 border-t border-border-subtle/50 space-y-3.5 bg-surface-canvas">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-ink-secondary">
                    <span>Subtotal</span>
                    <span>
                      {cartSubtotal.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-secondary">
                    <span>Frete estimado</span>
                    <span>
                      {shippingCost === 0
                        ? "Grátis"
                        : shippingCost.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-ink-primary pt-1.5 border-t border-border-subtle/30">
                    <span>Total</span>
                    <span>
                      {totalAmount.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </span>
                  </div>
                </div>

                {step === "bag" ? (
                  <button
                    key="go-to-checkout"
                    type="button"
                    onClick={handleGoToCheckout}
                    className="w-full h-11 px-4 rounded-lg bg-surface-inverse text-ink-inverse text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    <span>Ir para o checkout</span>
                    <FiArrowRight className="shrink-0" />
                  </button>
                ) : (
                  <button
                    key="submit-order"
                    type="submit"
                    form="checkout-form"
                    disabled={!user || address.trim().length < 6}
                    className={`w-full h-11 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                      !user || address.trim().length < 6
                        ? "bg-surface-subtle text-ink-secondary border border-border-subtle cursor-not-allowed"
                        : "bg-accent-primary text-ink-primary hover:bg-accent-hover cursor-pointer"
                    }`}
                  >
                    {!user ? "Faça login para finalizar" : "Finalizar pedido"}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
