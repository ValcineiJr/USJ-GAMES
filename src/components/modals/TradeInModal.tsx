import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX, FiRepeat, FiCheckCircle } from "react-icons/fi";
import { toast } from "react-toastify";

interface TradeInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TradeInModal({ isOpen, onClose }: TradeInModalProps) {
  const [itemName, setItemName] = useState("");
  const [platform, setPlatform] = useState("PlayStation 2 / PS1");
  const [hasBoxAndManual, setHasBoxAndManual] = useState(true);
  const [quote, setQuote] = useState<{
    cash: number;
    storeCredit: number;
  } | null>(null);

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) {
      toast.error("Informe o nome do jogo ou console para simular.");
      return;
    }

    const base = hasBoxAndManual ? 140 : 75;
    setQuote({
      cash: base,
      storeCredit: Math.round(base * 1.25),
    });
    toast.success("Estimativa de avaliação gerada pela curadoria USJ!");
  };

  const handleResetAndClose = () => {
    setQuote(null);
    setItemName("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleResetAndClose}
          className="fixed inset-0 z-50 bg-surface-inverse/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-elevated border border-border-subtle rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-micro font-bold uppercase text-ink-secondary flex items-center gap-1">
                  <FiRepeat />
                  Trade-in & Avaliação
                </span>
                <h2 className="text-lg font-bold text-ink-primary mt-0.5">
                  Simular avaliação de peça
                </h2>
              </div>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="p-2 rounded-lg hover:bg-surface-subtle cursor-pointer"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSimulate} className="space-y-3.5">
              <div>
                <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                  Jogo ou console
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Ex: Castlevania: Symphony of the Night"
                  className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-border-strong"
                />
              </div>

              <div>
                <label className="block text-micro font-bold uppercase text-ink-secondary mb-1">
                  Plataforma
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-subtle text-xs text-ink-primary focus:outline-none"
                >
                  <option>PlayStation 2 / PS1</option>
                  <option>Nintendo (GameCube / GBA / SNES / Switch)</option>
                  <option>Xbox Clássico / 360 / One</option>
                  <option>SEGA / Dreamcast / Mega Drive</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-ink-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasBoxAndManual}
                  onChange={(e) => setHasBoxAndManual(e.target.checked)}
                  className="rounded"
                />
                Acompanha caixa e manual originais
              </label>

              <button
                type="submit"
                className="w-full h-10 rounded-lg bg-surface-inverse text-ink-inverse text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Calcular estimativa inicial
              </button>
            </form>

            {quote && (
              <div className="p-4 rounded-xl bg-surface-subtle space-y-2 text-xs">
                <p className="font-bold text-ink-primary flex items-center gap-1.5">
                  <FiCheckCircle className="text-tone-verified" />
                  Estimativa prévia ({platform})
                </p>
                <p className="text-ink-secondary">
                  Pagamento via Pix:{" "}
                  <strong className="text-ink-primary">
                    {quote.cash.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </strong>
                </p>
                <p className="text-ink-secondary">
                  Crédito na USJ Games (+25%):{" "}
                  <strong className="text-tone-verified">
                    {quote.storeCredit.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </strong>
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
