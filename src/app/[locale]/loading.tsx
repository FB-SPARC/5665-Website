export default function Loading() {
  return (
    <div
      className="min-h-[60vh] flex items-center justify-center"
      style={{ backgroundColor: "var(--color-bg, #121f3a)" }}
    >
      <div
        className="w-10 h-10 rounded-full border-2 animate-spin"
        style={{
          borderColor: "rgba(255,205,0,0.25)",
          borderTopColor: "#FFCD00",
        }}
      />
    </div>
  );
}
