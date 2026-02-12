import { motion } from "framer-motion";

interface GeneratingOverlayProps {
  progress: number;
  visible: boolean;
}

export const GeneratingOverlay = ({ progress, visible }: GeneratingOverlayProps) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-background rounded-3xl p-8 shadow-2xl flex flex-col items-center gap-4 min-w-[240px]"
      >
        <p className="text-lg font-semibold text-foreground">Generating Video...</p>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="w-10 h-10 rounded-full border-3 border-muted border-t-primary"
          style={{ borderWidth: 3 }}
        />
        <p className="text-base font-medium text-muted-foreground">{progress}%</p>
      </motion.div>
    </div>
  );
};
