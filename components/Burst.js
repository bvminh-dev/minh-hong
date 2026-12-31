// Pháo giấy rơi một lượt; đổi key để rơi lại.
export default function Burst({ icons }) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 30 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.07}s` }}>
          {icons[i % icons.length]}
        </i>
      ))}
    </div>
  );
}
