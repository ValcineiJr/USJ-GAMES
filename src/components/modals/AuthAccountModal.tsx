import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiUser,
  FiHeart,
  FiPackage,
  FiLogOut,
  FiRotateCcw,
  FiChevronDown,
  FiCheck,
} from "react-icons/fi";
import { useStore } from "../../context/StoreContext";

interface AuthAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = "login" | "register";
type ProfileTab = "orders" | "favorites";

const PLATFORM_OPTIONS = [
  "PlayStation (PS1 / PS2)",
  "PlayStation (PS3 / PS4 / PS5)",
  "Nintendo (Retrô / GameCube / Switch)",
  "Xbox (Clássico / 360 / One / Series)",
  "SEGA & Outros Retrô",
  "PC",
];

export function AuthAccountModal({ isOpen, onClose }: AuthAccountModalProps) {
  const {
    user,
    loginMock,
    registerMock,
    logoutMock,
    orders,
    games,
    favoriteIds,
    toggleFavorite,
    addToCart,
    resetDemoStore,
  } = useStore();

  const [mode, setMode] = useState<AuthMode>("login");
  const [profileTab, setProfileTab] = useState<ProfileTab>("orders");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("lucas@usjgames.com.br");
  const [password, setPassword] = useState("123456");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    "PlayStation (PS3 / PS4 / PS5)",
    "Nintendo (Retrô / GameCube / Switch)",
  ]);
  const [platformDropdownOpen, setPlatformDropdownOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const favoriteGames = games.filter((g) => favoriteIds.includes(g.id));

  const togglePlatformOption = (option: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option],
    );
  };

  const handleSwitchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFormError(null);
    setPlatformDropdownOpen(false);
    if (nextMode === "register" && email === "lucas@usjgames.com.br") {
      setEmail("");
      setPassword("");
    }
    if (nextMode === "login" && !email) {
      setEmail("lucas@usjgames.com.br");
      setPassword("123456");
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email.includes("@") || password.trim().length < 4) {
      setFormError(
        "Informe um e-mail válido e uma senha com pelo menos 4 caracteres.",
      );
      return;
    }

    if (loginMock(email, password)) {
      setProfileTab("orders");
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError("Digite seu nome completo.");
      return;
    }

    if (!email.includes("@")) {
      setFormError("Digite um e-mail válido.");
      return;
    }

    if (password.trim().length < 4) {
      setFormError("Crie uma senha com pelo menos 4 caracteres.");
      return;
    }

    if (selectedPlatforms.length === 0) {
      setFormError("Selecione ao menos uma plataforma favorita.");
      return;
    }

    const platformSummary = selectedPlatforms.join(" • ");
    if (registerMock(name, email, platformSummary)) {
      setPlatformDropdownOpen(false);
      setProfileTab("orders");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-surface-inverse/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-elevated border border-border-subtle rounded-2xl max-w-lg w-full p-6 space-y-5 my-auto"
          >
            {/* Cabeçalho */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-surface-subtle flex items-center justify-center text-ink-primary">
                  <FiUser />
                </div>
                <div>
                  <span className="text-micro font-bold uppercase text-ink-secondary">
                    Conta simulada • USJ Games
                  </span>
                  <h2 className="text-lg font-bold text-ink-primary">
                    {user ? user.name : "Área do Colecionador"}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela de conta"
                className="p-2 rounded-lg hover:bg-surface-subtle cursor-pointer"
              >
                <FiX />
              </button>
            </div>

            {!user ? (
              <>
                {/* Alternar entre Entrar e Criar conta */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-surface-subtle">
                  <button
                    type="button"
                    onClick={() => handleSwitchMode("login")}
                    className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mode === "login"
                        ? "bg-surface-inverse text-ink-inverse"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode("register")}
                    className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mode === "register"
                        ? "bg-surface-inverse text-ink-inverse"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    Criar conta
                  </button>
                </div>

                {formError && (
                  <p className="p-2.5 rounded-lg bg-tone-alert/15 text-tone-alert text-mini font-semibold">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setName("Lucas Ferreira");
                      setEmail("lucas@usjgames.com.br");
                      setPassword("123456");
                      setSelectedPlatforms([
                        "PlayStation (PS3 / PS4 / PS5)",
                        "Nintendo (Retrô / GameCube / Switch)",
                      ]);
                      setFormError(null);
                    }}
                    className="text-micro font-semibold text-ink-secondary underline hover:text-ink-primary cursor-pointer"
                  >
                    Preencher conta de demonstração
                  </button>
                </div>

                {mode === "login" ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                        E-mail
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                      />
                    </div>

                    <div>
                      <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                        Senha
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 rounded-lg bg-surface-inverse text-ink-inverse text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      Acessar minha conta
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                        Nome completo
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Lucas Ferreira"
                        className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                      />
                    </div>

                    <div>
                      <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                        E-mail
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="voce@email.com"
                        className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                      />
                    </div>

                    <div>
                      <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                        Senha
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo de 4 caracteres"
                        className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                      />
                    </div>

                    {/* Dropdown de múltipla escolha de plataformas */}
                    <div className="relative">
                      <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                        Plataformas favoritas
                      </label>
                      <button
                        type="button"
                        onClick={() => setPlatformDropdownOpen((prev) => !prev)}
                        className="w-full min-h-10 px-3 py-2 rounded-lg bg-surface-subtle text-xs text-ink-primary flex items-center justify-between gap-2 focus:outline-none focus:ring-1 focus:ring-border-strong cursor-pointer text-left"
                      >
                        <span className="truncate">
                          {selectedPlatforms.length > 0
                            ? selectedPlatforms.join(", ")
                            : "Selecione uma ou mais plataformas"}
                        </span>
                        <FiChevronDown
                          className={`shrink-0 transition-transform ${
                            platformDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {platformDropdownOpen && (
                        <div className="mt-1.5 p-2 rounded-xl bg-surface-elevated border border-border-subtle shadow-sm space-y-1 max-h-48 overflow-y-auto">
                          {PLATFORM_OPTIONS.map((option) => {
                            const checked = selectedPlatforms.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => togglePlatformOption(option)}
                                className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer text-left ${
                                  checked
                                    ? "bg-surface-subtle font-semibold text-ink-primary"
                                    : "text-ink-secondary hover:bg-surface-subtle/60 hover:text-ink-primary"
                                }`}
                              >
                                <span>{option}</span>
                                <span
                                  className={`h-4 w-4 rounded-sm border flex items-center justify-center shrink-0 ${
                                    checked
                                      ? "bg-surface-inverse border-surface-inverse text-ink-inverse"
                                      : "border-border-subtle"
                                  }`}
                                >
                                  {checked && (
                                    <FiCheck className="text-[11px]" />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 rounded-lg bg-accent-primary text-ink-primary text-xs font-bold hover:bg-accent-hover cursor-pointer"
                    >
                      Criar conta na USJ Games
                    </button>
                  </form>
                )}
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-surface-subtle flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink-primary truncate">
                      {user.email}
                    </p>
                    <p className="text-micro text-ink-secondary truncate">
                      Setup: {user.favoritePlatform}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={logoutMock}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink-primary cursor-pointer shrink-0"
                  >
                    <FiLogOut />
                    Sair
                  </button>
                </div>

                {/* Abas internas da conta */}
                <div className="flex gap-2 border-b border-border-subtle/50 pb-2">
                  <button
                    type="button"
                    onClick={() => setProfileTab("orders")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      profileTab === "orders"
                        ? "bg-surface-inverse text-ink-inverse"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    <FiPackage />
                    Pedidos ({orders.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileTab("favorites")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      profileTab === "favorites"
                        ? "bg-surface-inverse text-ink-inverse"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    <FiHeart />
                    Favoritos ({favoriteGames.length})
                  </button>
                </div>

                {profileTab === "orders" ? (
                  orders.length === 0 ? (
                    <p className="text-xs text-ink-secondary py-6 text-center">
                      Nenhum pedido simulado finalizado ainda.
                    </p>
                  ) : (
                    <ul className="space-y-2.5 max-h-56 overflow-y-auto">
                      {orders.map((order) => (
                        <li
                          key={order.id}
                          className="p-3 rounded-xl bg-surface-subtle/70 border border-border-subtle/40 text-xs space-y-1"
                        >
                          <div className="flex justify-between font-bold">
                            <span>Pedido #{order.id}</span>
                            <span>
                              {order.total.toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                              })}
                            </span>
                          </div>
                          <p className="text-mini text-ink-secondary">
                            {order.createdAt} • {order.paymentMethod} •{" "}
                            {order.status}
                          </p>
                          <p className="text-mini text-ink-primary">
                            {order.items.map((i) => i.title).join(", ")}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )
                ) : favoriteGames.length === 0 ? (
                  <p className="text-xs text-ink-secondary py-6 text-center">
                    Você ainda não salvou nenhuma peça nos favoritos.
                  </p>
                ) : (
                  <ul className="space-y-2.5 max-h-56 overflow-y-auto">
                    {favoriteGames.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-surface-subtle/70"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink-primary truncate">
                            {item.title}
                          </p>
                          <p className="text-mini text-ink-secondary">
                            {item.platformName} •{" "}
                            {item.price.toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="px-2.5 py-1.5 rounded-lg bg-surface-inverse text-ink-inverse text-micro font-semibold cursor-pointer"
                          >
                            Sacola
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            className="p-1.5 rounded-lg hover:bg-surface-elevated cursor-pointer"
                            aria-label="Remover favorito"
                          >
                            <FiX />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-3 border-t border-border-subtle/50 flex justify-between items-center">
                  <span className="text-micro text-ink-secondary">
                    Modo demonstração local
                  </span>
                  <button
                    type="button"
                    onClick={resetDemoStore}
                    className="inline-flex items-center gap-1.5 text-micro font-bold text-ink-primary underline cursor-pointer"
                  >
                    <FiRotateCcw />
                    Restaurar peças vendidas
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
