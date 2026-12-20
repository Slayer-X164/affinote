import styles from "./Skeleton.module.css";

export default function Skeleton({ className }: { className: string }) {
  return <span aria-hidden className={`${styles.placeholder} ${className}`} />;
}

export function LoadingStatus({ children }: { children: string }) {
  return (
    <span className="sr-only" role="status">
      {children}
    </span>
  );
}
