import { useState, useMemo, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiArrowUpRight,
  FiShield,
  FiCheckSquare,
  FiRefreshCw,
  FiMenu,
  FiX,
  FiHeart,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import { StoreProvider, useStore } from "./context/StoreContext";
import { GameCard } from "./components/catalog/GameCard";
import { GameDetailModal } from "./components/catalog/GameDetailModal";
import { CartDrawer } from "./components/cart/CartDrawer";
import { AuthAccountModal } from "./components/modals/AuthAccountModal";
import { TradeInModal } from "./components/modals/TradeInModal";
import type {
  CatalogFilter,
  ConditionLevel,
  GameProduct,
  PlatformId,
} from "./types/games";

const ITEMS_PER_PAGE = 8;

const PLATFORM_CARDS: {
  id: PlatformId;
  name: string;
  era: string;
  accentClass: string;
}[] = [
  {
    id: "nintendo",
    name: "Nintendo",
    era: "NES ao Switch",
    accentClass: "bg-surface-subtle border-tone-verified/30",
  },
  {
    id: "playstation",
    name: "PlayStation",
    era: "PS1 ao PS5",
    accentClass: "bg-surface-subtle border-tone-warm/40",
  },
  {
    id: "xbox",
    name: "Xbox",
    era: "Clássico ao Series X",
    accentClass: "bg-surface-subtle border-tone-verified/30",
  },
  {
    id: "sega-outros",
    name: "SEGA & retrô",
    era: "Os ícones continuam vivos",
    accentClass: "bg-surface-subtle border-tone-alert/30",
  },
];

const FILTER_TABS: { id: CatalogFilter; label: string }[] = [
  { id: "todos", label: "Todos os jogos" },
  { id: "seminovos", label: "Seminovos" },
  { id: "retro", label: "Retrô" },
  { id: "colecionaveis", label: "Colecionáveis" },
];

function Storefront() {
  const {
    games,
    cartItems,
    favoriteIds,
    soldIds,
    user,
    addToCart,
    toggleFavorite,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CatalogFilter>("todos");
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | "all">(
    "all",
  );
  const [selectedCondition, setSelectedCondition] = useState<
    ConditionLevel | "all"
  >("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedGame, setSelectedGame] = useState<GameProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [tradeInOpen, setTradeInOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const hasCartItems = cartItems.length > 0;

  const scrollToCatalog = () => {
    window.setTimeout(() => {
      document
        .getElementById("catalogo")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchesCategory =
        activeCategory === "todos" || game.category === activeCategory;
      const matchesPlatform =
        selectedPlatform === "all" || game.platformId === selectedPlatform;
      const matchesCondition =
        selectedCondition === "all" || game.condition === selectedCondition;
      const matchesFavorite = !onlyFavorites || favoriteIds.includes(game.id);
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.platformName.toLowerCase().includes(q) ||
        game.completeness.toLowerCase().includes(q);

      return (
        matchesCategory &&
        matchesPlatform &&
        matchesCondition &&
        matchesFavorite &&
        matchesQuery
      );
    });
  }, [
    games,
    activeCategory,
    selectedPlatform,
    selectedCondition,
    onlyFavorites,
    favoriteIds,
    searchQuery,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredGames.length / ITEMS_PER_PAGE),
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    activeCategory,
    selectedPlatform,
    selectedCondition,
    onlyFavorites,
    searchQuery,
  ]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedGames = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredGames.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredGames, currentPage]);

  const handleGoToPage = (page: number) => {
    const safePage = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(safePage);
    scrollToCatalog();
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes("@")) {
      toast.error("Digite um e-mail válido para entrar na lista de drops.");
      return;
    }
    toast.success("E-mail cadastrado nos alertas de drops da USJ Games!");
    setNewsletterEmail("");
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-surface-canvas text-ink-primary">
      {/* Barra superior de aviso */}
      <div className="bg-surface-inverse text-ink-inverse text-micro text-center py-2 px-4">
        Bons jogos merecem uma segunda rodada. Frete grátis acima de R$ 299.
      </div>

      {/* Header principal */}
      <header className="sticky top-0 z-30 bg-surface-canvas/95 backdrop-blur border-b border-border-subtle/50">
        <div className="max-w-7xl mx-auto px-3 md:px-8 h-16 flex items-center justify-between gap-2 md:gap-4">
          <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-1.5 rounded-lg text-ink-primary hover:bg-surface-subtle cursor-pointer shrink-0"
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? (
                <FiX className="text-lg" />
              ) : (
                <FiMenu className="text-lg" />
              )}
            </button>
            <a
              href="#"
              onClick={() => {
                setActiveCategory("todos");
                setSelectedPlatform("all");
                setSelectedCondition("all");
                setOnlyFavorites(false);
                setSearchQuery("");
                setCurrentPage(1);
                setMobileMenuOpen(false);
              }}
              className="font-bold text-base md:text-xl tracking-tight text-ink-primary whitespace-nowrap shrink-0"
            >
              USJ GAMES<span className="text-micro align-top ml-0.5">®</span>
            </a>
          </div>

          {/* Busca desktop/tablet */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar jogos, consoles, edições raras..."
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-surface-subtle/80 text-xs text-ink-primary placeholder:text-ink-secondary focus:outline-none focus:ring-1 focus:ring-border-strong"
            />
          </div>

          {/* Ações do topo */}
          <div className="flex items-center gap-1 md:gap-2.5 text-xs font-medium shrink-0">
            <button
              type="button"
              onClick={() => setTradeInOpen(true)}
              className="hidden lg:inline-block text-ink-primary hover:text-ink-secondary cursor-pointer whitespace-nowrap mr-1"
            >
              Venda ou troque seus jogos
            </button>

            <button
              type="button"
              onClick={() => {
                setOnlyFavorites((prev) => !prev);
                setMobileMenuOpen(false);
                scrollToCatalog();
              }}
              aria-label="Filtrar favoritos"
              className={`h-9 w-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                onlyFavorites ? "bg-surface-subtle" : "hover:bg-surface-subtle"
              }`}
            >
              <FiHeart
                className={`text-base shrink-0 ${
                  onlyFavorites || favoriteIds.length > 0
                    ? "text-tone-alert"
                    : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              aria-label="Minha conta"
              className="h-9 px-2 md:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 hover:bg-surface-subtle cursor-pointer shrink-0 whitespace-nowrap"
            >
              <FiUser className="text-base shrink-0" />
              <span className="hidden md:inline text-mini font-semibold">
                {user ? user.name.split(" ")[0] : "Entrar"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir sacola com ${cartItems.length} itens`}
              className={`h-9 px-2.5 md:px-3 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                hasCartItems
                  ? "bg-accent-primary text-ink-primary font-bold hover:bg-accent-hover"
                  : "bg-surface-subtle text-ink-primary hover:bg-surface-inverse hover:text-ink-inverse"
              }`}
            >
              <FiShoppingBag className="text-base shrink-0" />
              <span className="hidden md:inline">Sacola</span>
              <span>({cartItems.length})</span>
            </button>
          </div>
        </div>

        {/* Navegação secundária */}
        <nav className="hidden md:block border-t border-border-subtle/30">
          <div className="max-w-7xl mx-auto px-8 h-11 flex items-center gap-6 text-xs font-medium text-ink-secondary">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCategory(tab.id);
                  scrollToCatalog();
                }}
                className={`cursor-pointer transition-colors ${
                  activeCategory === tab.id
                    ? "text-ink-primary font-bold"
                    : "hover:text-ink-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Menu mobile expansível */}
        {mobileMenuOpen && (
          <div className="md:hidden px-3 pb-3 pt-2 border-t border-border-subtle/30 flex flex-wrap gap-2 bg-surface-canvas">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCategory(tab.id);
                  setMobileMenuOpen(false);
                  scrollToCatalog();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeCategory === tab.id
                    ? "bg-surface-inverse text-ink-inverse"
                    : "bg-surface-subtle text-ink-secondary"
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTradeInOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-accent-primary text-ink-primary text-xs font-bold cursor-pointer"
            >
              Trocar / Vender
            </button>
          </div>
        )}

        {/* Busca mobile */}
        <div className="md:hidden px-3 pb-3">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary text-xs" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar jogo ou console..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-subtle text-xs text-ink-primary placeholder:text-ink-secondary focus:outline-none"
            />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Editorial */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 pt-6 md:pt-10">
          <div className="grid grid-cols-1 md:grid-cols-12 rounded-2xl overflow-hidden bg-surface-subtle border border-border-subtle/40">
            <div className="md:col-span-6 p-6 md:p-10 lg:p-14 flex flex-col justify-center">
              <span className="text-micro font-bold uppercase tracking-widest text-ink-secondary">
                INSIRA A NOSTALGIA. APERTE PLAY.
              </span>
              <h1 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight text-ink-primary leading-tight">
                Bons jogos.
                <br />
                Grandes segundas vidas.
              </h1>
              <p className="mt-4 text-sm text-ink-secondary max-w-md leading-relaxed">
                Clássicos retrô, edições completas na caixa e títulos seminovos
                autenticados pela curadoria da USJ Games. Sem espera no Direct.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="#catalogo"
                  className="inline-flex items-center gap-2 bg-surface-inverse text-ink-inverse text-xs font-semibold px-5 py-3 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Explorar catálogo
                  <FiArrowUpRight />
                </a>
              </div>

              <p className="mt-6 text-mini text-ink-secondary font-medium">
                ★★★★★ 4.9/5 avaliado por mais de 2.400 jogadores
              </p>
            </div>

            <div className="md:col-span-6 relative min-h-[240px] md:min-h-[380px] bg-tone-warm/20">
              <img
                src="https://images.unsplash.com/photo-1551103782-8ab07afd45c1?auto=format&fit=crop&w=1200&q=80"
                alt="Consoles e cartuchos retrô curados pela USJ Games"
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-4 right-4 bg-accent-primary text-ink-primary px-3.5 py-2 rounded-md shadow-sm rotate-[-2deg]">
                <p className="text-micro font-bold uppercase">100% Testado</p>
                <p className="text-micro font-medium">Pronto para jogar</p>
              </div>
            </div>
          </div>

          {/* Selos de Confiança */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-b border-border-subtle/40">
            <div className="flex items-start gap-3">
              <FiShield className="text-lg text-ink-primary mt-0.5 shrink-0" />
              <div>
                <h2 className="text-xs font-bold text-ink-primary">
                  Testado e autenticado
                </h2>
                <p className="text-mini text-ink-secondary mt-0.5">
                  Cada mídia e placa é inspecionada manualmente contra réplicas.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FiCheckSquare className="text-lg text-ink-primary mt-0.5 shrink-0" />
              <div>
                <h2 className="text-xs font-bold text-ink-primary">
                  Condição transparente
                </h2>
                <p className="text-mini text-ink-secondary mt-0.5">
                  Fotos reais da mídia, encarte e manual antes de fechar o
                  pedido.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FiRefreshCw className="text-lg text-ink-primary mt-0.5 shrink-0" />
              <div>
                <h2 className="text-xs font-bold text-ink-primary">
                  Garantia de 30 dias
                </h2>
                <p className="text-mini text-ink-secondary mt-0.5">
                  Compra segura com cálculo automático de frete por CEP.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Escolha sua era / Plataforma */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-ink-primary">
              Escolha sua era.
            </h2>
            {selectedPlatform !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedPlatform("all")}
                className="text-xs font-semibold text-ink-primary underline cursor-pointer"
              >
                Limpar plataforma
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {PLATFORM_CARDS.map((platform) => {
              const isSelected = selectedPlatform === platform.id;
              return (
                <button
                  key={platform.id}
                  type="button"
                  onClick={() => {
                    setSelectedPlatform(isSelected ? "all" : platform.id);
                    scrollToCatalog();
                  }}
                  className={`p-4 md:p-5 rounded-xl border text-left transition-all cursor-pointer ${
                    platform.accentClass
                  } ${
                    isSelected
                      ? "ring-2 ring-border-strong"
                      : "hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-sm text-ink-primary">
                    <span>{platform.name}</span>
                    <FiArrowUpRight />
                  </div>
                  <p className="mt-1 text-mini text-ink-secondary">
                    {platform.era}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Vitrine / Drops recentes */}
        <section
          id="catalogo"
          className="scroll-mt-32 max-w-7xl mx-auto px-4 md:px-8 py-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-ink-primary">
                Achados recentes. Memórias familiares.
              </h2>
              <p className="text-xs text-ink-secondary mt-1">
                Peças únicas na prateleira — quando sai, não volta igual. (
                {filteredGames.length}{" "}
                {filteredGames.length === 1 ? "peça" : "peças"})
              </p>
            </div>

            {/* Filtros rápidos + condição */}
            <div className="flex flex-wrap items-center gap-2">
              {FILTER_TABS.map((tab) => {
                const active = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-surface-inverse text-ink-inverse"
                        : "bg-surface-subtle text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              <select
                aria-label="Filtrar por estado de conservação"
                value={selectedCondition}
                onChange={(e) =>
                  setSelectedCondition(e.target.value as ConditionLevel | "all")
                }
                className="h-8 px-2.5 rounded-lg bg-surface-subtle text-xs font-semibold text-ink-primary focus:outline-none cursor-pointer"
              >
                <option value="all">Qualquer estado</option>
                <option value="Excelente">Excelente</option>
                <option value="Muito bom">Muito bom</option>
                <option value="Bom">Bom</option>
              </select>

              {onlyFavorites && (
                <button
                  type="button"
                  onClick={() => setOnlyFavorites(false)}
                  className="px-3 py-1.5 rounded-lg bg-accent-primary text-ink-primary text-xs font-bold cursor-pointer"
                >
                  Apenas favoritos ×
                </button>
              )}
            </div>
          </div>

          {paginatedGames.length === 0 ? (
            <div className="p-12 rounded-2xl bg-surface-subtle text-center space-y-3">
              <p className="text-sm font-bold text-ink-primary">
                Nenhuma peça encontrada com esses filtros.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("todos");
                  setSelectedPlatform("all");
                  setSelectedCondition("all");
                  setOnlyFavorites(false);
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="px-4 py-2 rounded-lg bg-surface-inverse text-ink-inverse text-xs font-semibold cursor-pointer"
              >
                Limpar todos os filtros
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <AnimatePresence mode="popLayout">
                  {paginatedGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      onSelect={setSelectedGame}
                      onAddToCart={addToCart}
                      onToggleFavorite={toggleFavorite}
                      isInCart={cartItems.some((item) => item.id === game.id)}
                      isFavorite={favoriteIds.includes(game.id)}
                      isSold={soldIds.includes(game.id)}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {/* Paginação */}
              {totalPages > 1 && (
                <div className="mt-8 pt-6 border-t border-border-subtle/40 flex flex-col md:flex-row items-center justify-between gap-4">
                  <span className="text-mini text-ink-secondary">
                    Página {currentPage} de {totalPages}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleGoToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      aria-label="Página anterior"
                      className="h-9 px-3 rounded-lg border border-border-subtle/70 text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed hover:border-border-strong cursor-pointer"
                    >
                      <FiChevronLeft />
                      <span>Anterior</span>
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, idx) => idx + 1,
                    ).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handleGoToPage(pageNum)}
                        className={`h-9 w-9 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          currentPage === pageNum
                            ? "bg-surface-inverse text-ink-inverse"
                            : "bg-surface-subtle text-ink-secondary hover:text-ink-primary"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => handleGoToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      aria-label="Próxima página"
                      className="h-9 px-3 rounded-lg border border-border-subtle/70 text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed hover:border-border-strong cursor-pointer"
                    >
                      <span>Próxima</span>
                      <FiChevronRight />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Banner de Trade-In */}
        <section id="troca" className="max-w-7xl mx-auto px-4 md:px-8 py-8">
          <div className="rounded-2xl bg-accent-primary p-6 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-micro font-bold uppercase tracking-wider text-ink-primary/80">
                RENOVE SUA ESTANTE
              </span>
              <h2 className="mt-1 text-xl md:text-3xl font-bold text-ink-primary">
                Sua coleção também merece uma segunda vida.
              </h2>
              <p className="mt-1.5 text-xs md:text-sm text-ink-primary/80">
                Troque jogos e consoles parados por crédito na loja ou Pix
                rápido.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setTradeInOpen(true)}
              className="self-start md:self-center inline-flex items-center gap-2 bg-surface-inverse text-ink-inverse text-xs font-semibold px-5 py-3 rounded-lg hover:opacity-90 transition-opacity cursor-pointer shrink-0"
            >
              Simular avaliação
              <FiArrowUpRight />
            </button>
          </div>
        </section>
      </main>

      {/* Modais e Drawer */}
      <GameDetailModal
        game={selectedGame}
        onClose={() => setSelectedGame(null)}
        onOpenCart={() => setCartOpen(true)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <AuthAccountModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      <TradeInModal
        isOpen={tradeInOpen}
        onClose={() => setTradeInOpen(false)}
      />

      {/* Rodapé */}
      <footer className="mt-12 bg-surface-inverse text-ink-inverse">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col md:flex-row justify-between gap-6 border-b border-ink-secondary/30">
          <div>
            <h3 className="text-xl font-bold">
              Os melhores achados saem rápido.
            </h3>
            <p className="text-xs text-ink-inverse/70 mt-1">
              Receba alertas de drops raros e novidades antes de irem para as
              redes.
            </p>
          </div>
          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col md:flex-row gap-2 w-full md:w-auto"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Seu melhor e-mail"
              className="h-10 px-4 rounded-lg bg-ink-inverse/10 text-xs text-ink-inverse placeholder:text-ink-inverse/50 focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-accent-primary text-ink-primary text-xs font-bold hover:bg-accent-hover transition-colors cursor-pointer"
            >
              Entrar na lista
            </button>
          </form>
        </div>
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 text-micro text-ink-inverse/60 flex flex-wrap justify-between gap-4">
          <span>© 2026 USJ Games — Projeto UI/UX UniSãoJosé</span>
          <span>Curadoria de Jogos Retrô, Seminovos & Colecionáveis</span>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <StoreProvider>
      <Storefront />
      <ToastContainer
        position="bottom-right"
        autoClose={2600}
        newestOnTop
        theme="dark"
      />
    </StoreProvider>
  );
}

export default App;
