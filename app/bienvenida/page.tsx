import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { getPerfil, PERFIL_VACIO } from "@/lib/perfil";
import { OnboardingClient } from "./OnboardingClient";

export const metadata: Metadata = { title: "Bienvenida" };

export default async function Bienvenida() {
  const user = await getUser();
  if (!user) redirect("/acceso?next=/bienvenida");
  const supabase = await createClient();
  const perfil = await getPerfil(supabase, user.id);

  return (
    <section className="section">
      <div className="wrap narrow">
        <OnboardingClient inicial={perfil ?? PERFIL_VACIO} esNuevo={!perfil} />
      </div>
    </section>
  );
}
