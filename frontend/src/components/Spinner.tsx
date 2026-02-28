"use client";

export default function Spinner({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <div className="flex items-center justify-center py-12">
      <div
        className={`${className} animate-spin rounded-full border-4 border-brand-600 border-t-transparent`}
      />
    </div>
  );
}
