import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { ChatClient } from "./ChatClient";

export const metadata: Metadata = { title: "Charla con el librero" };

export default async function ChatPage() {
  if (!(await getUser())) redirect("/acceso?next=/chat");
  return <ChatClient />;
}
