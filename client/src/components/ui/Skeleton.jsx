export function Skeleton({ width, height, radius, circle = false, className = '', style }) {
  return (
    <div
      className={`skeleton ${circle ? 'skeleton--circle' : ''} ${className}`}
      style={{
        width: width || (circle ? 40 : '100%'),
        height: height || (circle ? 40 : 12),
        borderRadius: radius,
        ...style,
      }}
      aria-hidden="true"
    />
  )
}

export function SkeletonText({ lines = 3 }) {
  return (
    <div className="skeleton-stack">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '62%' : '100%'} />
      ))}
    </div>
  )
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid grid-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="skeleton--card" height={132} radius="var(--radius-lg)" />
      ))}
    </div>
  )
}

export function SkeletonRows({ rows = 6 }) {
  return (
    <div className="skeleton-stack">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height={54} radius="var(--radius-md)" />
      ))}
    </div>
  )
}

export function SkeletonChart({ height = 280 }) {
  return <Skeleton height={height} radius="var(--radius-lg)" />
}
