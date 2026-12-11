import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { getPerfil } from "@/lib/perfil";
import { vozDisponible } from "@/lib/voz";
import { ChatClient } from "./ChatClient";

export const metadata: Metadata = { title: "Charla con el librero" };

export default async function ChatPage() {
  const user = await getUser();
  if (!user) redirect("/acceso?next=/chat");

  // Onboarding: si aún no ha rellenado su perfil, empieza por ahí
  const perfil = await getPerfil(await createClient(), user.id);
  if (!perfil) redirect("/bienvenida");

  return <ChatClient vozDisponible={vozDisponible()} vozInicial={perfil.voz} />;
}
