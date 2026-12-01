import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { adminPassword, isAdmin, usingDevPassword } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar al panel", robots: { index: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const disabled = !adminPassword();

  return (
    <main className="grid min-h-svh place-items-center p-4">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-ink-2 p-8">
        <Image src="/brand/logo-full.png" alt="PLAZA" width={240} height={186} className="mx-auto w-40" priority />
        <h1 className="mt-6 text-center font-display text-3xl">Panel de administración</h1>
        {disabled ? (
          <p className="mt-6 rounded-2xl bg-pink/15 p-4 text-sm text-pink">
            El panel está desactivado: configura la variable <code>ADMIN_PASSWORD</code> en el servidor.
          </p>
        ) : (
          <LoginForm />
        )}
        {usingDevPassword() && (
          <p className="mt-6 text-center text-xs text-muted">
            Modo desarrollo: la contraseña es <code className="text-yellow">plaza-dev</code>. Define{" "}
            <code>ADMIN_PASSWORD</code> en <code>.env.local</code> para cambiarla.
          </p>
        )}
      </div>
    </main>
  );
}
