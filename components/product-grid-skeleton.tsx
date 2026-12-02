type ProductGridSkeletonProps = {
  count?: number;
};

export default function ProductGridSkeleton({
  count = 5,
}: ProductGridSkeletonProps) {
  return (
    <ul
      aria-hidden="true"
      className="grid gap-x-6 gap-y-10 motion-safe:animate-pulse sm:grid-cols-2 md:grid-cols-3"
    >
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <div className="aspect-square rounded-md bg-foreground/5" />
          <div className="mt-4 h-4 w-3/4 rounded bg-foreground/5" />
          <div className="mt-2 h-4 w-20 rounded bg-foreground/5" />
        </li>
      ))}
    </ul>
  );
}
