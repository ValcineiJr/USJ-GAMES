import { motion } from "framer-motion";
import {
  FiPlus,
  FiCheckCircle,
  FiAlertCircle,
  FiHeart,
  FiLock,
} from "react-icons/fi";
import type { GameProduct } from "../../types/games";

interface GameCardProps {
  game: GameProduct;
  onSelect: (game: GameProduct) => void;
  onAddToCart: (game: GameProduct) => void;
  onToggleFavorite: (gameId: string) => void;
  isInCart: boolean;
  isFavorite: boolean;
  isSold: boolean;
}

export function GameCard({
  game,
  onSelect,
  onAddToCart,
  onToggleFavorite,
  isInCart,
  isFavorite,
  isSold,
}: GameCardProps) {
  const formattedPrice = game.price.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const formattedOriginalPrice =
    typeof game.originalPrice === "number" && game.originalPrice > game.price
      ? game.originalPrice.toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      : null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className={`group flex flex-col bg-surface-elevated border border-border-subtle/60 rounded-xl overflow-hidden transition-colors ${
        isSold ? "opacity-75" : "hover:border-border-strong"
      }`}
    >
      {/* Área da foto com selo de curadoria e favorito */}
      <div className="relative aspect-[4/3] w-full bg-surface-subtle overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(game)}
          className="relative block h-full w-full text-left cursor-pointer overflow-hidden"
        >
          {/* Fundo desfocado: preenche o quadro sem cortar a capa */}
          <img
            src={game.imageUrl}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover scale-110 blur-xl opacity-70 ${
              isSold ? "grayscale" : ""
            }`}
          />
          <img
            src={game.imageUrl}
            alt={game.title}
            className={`relative h-full w-full object-contain p-2 transition-transform duration-300 ${
              isSold ? "grayscale" : "group-hover:scale-105"
            }`}
          />
        </button>

        {isSold ? (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-surface-inverse text-ink-inverse text-micro font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm">
            <FiLock className="text-xs" />
            Vendido
          </span>
        ) : (
          game.badge && (
            <span className="absolute top-3 left-3 bg-accent-primary text-ink-primary text-micro font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm">
              {game.badge}
            </span>
          )
        )}

        <button
          type="button"
          onClick={() => onToggleFavorite(game.id)}
          aria-label={
            isFavorite
              ? `Remover ${game.title} dos favoritos`
              : `Salvar ${game.title} nos favoritos`
          }
          className="absolute top-3 right-3 h-8 w-8 rounded-lg bg-surface-elevated/90 backdrop-blur-xs border border-border-subtle/60 flex items-center justify-center text-ink-primary hover:border-border-strong transition-colors cursor-pointer"
        >
          <FiHeart
            className={
              isFavorite
                ? "fill-tone-alert text-tone-alert"
                : "text-ink-primary"
            }
          />
        </button>

        {!isSold && game.inActiveCart && !isInCart && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 bg-surface-inverse/90 text-ink-inverse text-micro font-medium px-2 py-1 rounded-sm">
            <FiAlertCircle className="text-tone-alert shrink-0" />
            No carrinho de alguém
          </span>
        )}
      </div>

      {/* Informações técnicas do item único */}
      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div>
          <p className="text-micro text-ink-secondary font-medium">
            {game.platformName} • {game.releaseYear}
          </p>
          <button
            type="button"
            onClick={() => onSelect(game)}
            className="mt-1 text-left font-bold text-sm text-ink-primary leading-snug hover:underline cursor-pointer line-clamp-2"
          >
            {game.title}
          </button>

          <div className="mt-2.5 space-y-1 text-mini text-ink-secondary">
            <p className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
              <FiCheckCircle className="text-tone-verified shrink-0" />
              {game.conditionLabel}
            </p>
            <p>{game.completeness}</p>
          </div>
        </div>

        {/* Preço e ação rápida */}
        <div className="pt-3 border-t border-border-subtle/40 flex items-center justify-between gap-2">
          <div>
            {formattedOriginalPrice && (
              <span className="block text-micro text-ink-secondary line-through leading-none mb-0.5">
                {formattedOriginalPrice}
              </span>
            )}
            <span className="block font-bold text-base text-ink-primary leading-tight">
              {formattedPrice}
            </span>
            {game.isUniqueUnit && (
              <span className="text-micro text-ink-secondary">
                {isSold ? "Unidade esgotada" : "Peça única"}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(game)}
            disabled={isInCart || isSold}
            aria-label={`Adicionar ${game.title} à sacola`}
            className={`h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-mini font-semibold transition-colors ${
              isSold || isInCart
                ? "bg-surface-subtle text-ink-secondary cursor-default"
                : "bg-surface-subtle text-ink-primary hover:bg-surface-inverse hover:text-ink-inverse cursor-pointer"
            }`}
          >
            {isSold ? (
              "Esgotado"
            ) : isInCart ? (
              "Na sacola"
            ) : (
              <>
                <FiPlus className="text-sm" />
                <span className="hidden md:inline">Adicionar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
