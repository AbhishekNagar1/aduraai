import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface CustomToastProps {
  message: string;
  visible: boolean;
  onClose: () => void;
  type?: "error" | "success";
}

export const CustomToast = ({ message, visible, onClose, type = "error" }: CustomToastProps) => (
  <AnimatePresence>
    {visible && (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100]"
      >
        <div
          className={`flex items-center gap-3 px-6 py-3 rounded-2xl shadow-2xl backdrop-blur-md border ${
            type === "error"
              ? "bg-red-50/90 border-red-200 text-red-800"
              : "bg-green-50/90 border-green-200 text-green-800"
          }`}
        >
          <span className="text-lg">{type === "error" ? "✕" : "✓"}</span>
          <p className="text-sm font-medium">{message}</p>
          <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);
