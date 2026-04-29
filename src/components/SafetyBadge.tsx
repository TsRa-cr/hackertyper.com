type SafetyBadgeProps = {
  label: string;
  tone?: "accent" | "warning";
};

export function SafetyBadge({ label, tone = "accent" }: SafetyBadgeProps) {
  return <span className={`safety-badge safety-${tone}`}>{label}</span>;
}
