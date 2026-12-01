import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center p-6 text-center">
      <div>
        <Image src="/brand/croc.png" alt="" width={400} height={237} className="mx-auto w-48 animate-float" />
        <h1 className="mt-8 font-display text-7xl text-yellow">404</h1>
        <p className="mt-3 text-muted">El cocodrilo se comió esta página.</p>
        <Link href="/" className="btn-primary mt-8">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
