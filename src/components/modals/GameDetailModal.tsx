import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiCheckCircle,
  FiHeart,
  FiTruck,
  FiShield,
  FiShoppingBag,
  FiLock,
} from "react-icons/fi";
import type { GameProduct } from "../../types/games";
import { useStore } from "../../context/StoreContext";

interface GameDetailModalProps {
  game: GameProduct | null;
  onClose: () => void;
  onOpenCart: () => void;
}

export function GameDetailModal({
  game,
  onClose,
  onOpenCart,
}: GameDetailModalProps) {
  const {
    addToCart,
    toggleFavorite,
    favoriteIds,
    cartItems,
    soldIds,
    shipping,
    calculateShipping,
  } = useStore();

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [cepInput, setCepInput] = useState(shipping?.cep ?? "");

  // Ao abrir outro jogo (ou reabrir o modal), volta para a primeira foto.
  useEffect(() => {
    setActivePhotoIndex(0);
  }, [game?.id]);

  if (!game) return null;

  const photos =
    game.gallery && game.gallery.length > 0 ? game.gallery : [game.imageUrl];
  const currentPhoto = photos[activePhotoIndex] ?? game.imageUrl;
  const isFavorite = favoriteIds.includes(game.id);
  const isInCart = cartItems.some((item) => item.id === game.id);
  const isSold = soldIds.includes(game.id);

  const formattedOriginalPrice =
    typeof game.originalPrice === "number" && game.originalPrice > game.price
      ? game.originalPrice.toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      : null;

  const handleCepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    calculateShipping(cepInput);
  };

  const handleReserve = () => {
    const added = addToCart(game);
    if (added) {
      onClose();
      onOpenCart();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-surface-inverse/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-surface-elevated border border-border-subtle rounded-2xl max-w-2xl w-full p-5 md:p-7 space-y-5 my-auto"
        >
          {/* Cabeçalho */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-micro font-bold uppercase tracking-wider text-ink-secondary">
                  {game.platformName} • {game.releaseYear} • {game.region}
                </span>
                {game.badge && !isSold && (
                  <span className="bg-accent-primary text-ink-primary text-micro font-bold px-2 py-0.5 rounded-sm">
                    {game.badge}
                  </span>
                )}
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-ink-primary mt-1">
                {game.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavorite(game.id)}
                aria-label="Favoritar peça"
                className="p-2 rounded-lg border border-border-subtle/70 hover:border-border-strong cursor-pointer"
              >
                <FiHeart
                  className={
                    isFavorite ? "fill-tone-alert text-tone-alert" : ""
                  }
                />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar detalhes"
                className="p-2 rounded-lg hover:bg-surface-subtle cursor-pointer"
              >
                <FiX />
              </button>
            </div>
          </div>

          {/* Galeria + Especificações */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-6 space-y-2.5">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-surface-subtle border border-border-subtle/50">
                {/* Fundo desfocado: preenche o quadro sem cortar a imagem */}
                <img
                  src={currentPhoto}
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-70 ${isSold ? "grayscale" : ""}`}
                />
                <img
                  src={currentPhoto}
                  alt={game.title}
                  className={`relative w-full h-full object-contain p-2 ${isSold ? "grayscale" : ""}`}
                />
              </div>

              {photos.length > 1 && (
                <div className="flex gap-2">
                  {photos.map((photo, idx) => (
                    <button
                      key={photo + idx}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`h-14 w-16 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                        activePhotoIndex === idx
                          ? "border-border-strong"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={photo}
                        alt={`Foto ${idx + 1} de ${game.title}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-6 flex flex-col justify-between space-y-4">
              <div className="bg-surface-subtle p-4 rounded-xl space-y-2.5 text-xs">
                <p className="inline-flex items-center gap-1.5 font-bold text-ink-primary">
                  <FiCheckCircle className="text-tone-verified shrink-0" />
                  {game.conditionLabel}
                </p>
                <p>
                  <strong className="text-ink-primary">Itens inclusos:</strong>{" "}
                  <span className="text-ink-secondary">
                    {game.completeness}
                  </span>
                </p>
                <p>
                  <strong className="text-ink-primary">Disponibilidade:</strong>{" "}
                  <span className="text-ink-secondary">
                    {isSold
                      ? "Peça única vendida"
                      : "1 unidade disponível em estoque"}
                  </span>
                </p>
                <p className="text-ink-secondary pt-1 border-t border-border-subtle/50 leading-relaxed">
                  “{game.curatorNote}”
                </p>
              </div>

              {/* Simulador de Frete por CEP */}
              <form onSubmit={handleCepSubmit} className="space-y-2">
                <label className="flex items-center gap-1.5 text-micro font-bold uppercase text-ink-secondary">
                  <FiTruck />
                  Calcular entrega automática
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={9}
                    value={cepInput}
                    onChange={(e) => setCepInput(e.target.value)}
                    placeholder="Ex: 21710-000"
                    className="flex-1 h-9 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary placeholder:text-ink-secondary focus:outline-none focus:ring-1 focus:ring-border-strong"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-lg border border-border-strong text-xs font-semibold hover:bg-surface-inverse hover:text-ink-inverse transition-colors cursor-pointer"
                  >
                    Calcular
                  </button>
                </div>
                {shipping && (
                  <p className="text-mini text-tone-verified font-medium">
                    {shipping.method} ({shipping.days}):{" "}
                    {shipping.price === 0
                      ? "Grátis"
                      : shipping.price.toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Rodapé do modal */}
          <div className="pt-4 border-t border-border-subtle/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-micro text-ink-secondary flex items-center gap-1">
                <FiShield className="text-tone-verified" />
                Garantia USJ Games de 30 dias
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                {formattedOriginalPrice && (
                  <span className="text-sm text-ink-secondary line-through">
                    {formattedOriginalPrice}
                  </span>
                )}
                <span className="text-2xl font-bold text-ink-primary">
                  {game.price.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </span>
              </div>
            </div>

            {isSold ? (
              <span className="inline-flex items-center justify-center gap-2 bg-surface-subtle text-ink-secondary text-xs font-semibold px-5 py-3 rounded-lg">
                <FiLock />
                Item já adquirido por outro colecionador
              </span>
            ) : isInCart ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="inline-flex items-center justify-center gap-2 bg-accent-primary text-ink-primary text-xs font-bold px-5 py-3 rounded-lg hover:bg-accent-hover cursor-pointer"
              >
                <FiShoppingBag />
                Ver na sacola
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReserve}
                className="inline-flex items-center justify-center gap-2 bg-surface-inverse text-ink-inverse text-xs font-semibold px-5 py-3 rounded-lg hover:opacity-90 cursor-pointer"
              >
                <FiShoppingBag />
                Garantir peça única
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
