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
          className={`flex items-center justify-between px-6 py-3 rounded-2xl shadow-2xl backdrop-blur-md border w-auto min-w-[200px] max-w-md ${
            type === "error"
              ? "bg-red-50/90 border-red-200 text-red-800"
              : "bg-green-50/90 border-green-200 text-green-800"
          }`}
        >
          <p className="text-sm font-medium flex-1 text-center">{message}</p>
          <button onClick={onClose} className="ml-4 opacity-60 hover:opacity-100 flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);
