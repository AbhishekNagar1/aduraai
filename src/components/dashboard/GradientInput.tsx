interface GradientInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export const GradientInput = ({ value, onChange, placeholder }: GradientInputProps) => (
  <div className="relative rounded-full p-[2px] bg-gradient-to-r from-purple-400 via-pink-300 to-blue-400">
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-full bg-background px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
    />
  </div>
);
