/** Datos INVENTADOS para el panel de demostración. No se lee nada de la base de datos. */

export const DEMO_RESUMEN = {
  usuarios: 128,
  confirmados: 119,
  nuevosSemana: 21,
  onboarding: 97,
  citas: 342,
  aceptadas: 148,
  reveladas: 121,
  personas14: 64,
  porDia: [4, 7, 5, 9, 12, 8, 6, 11, 15, 13, 10, 18, 16, 14],
};

export const DEMO_USUARIOS = [
  { correo: "ana.demo@ejemplo.com", confirmado: true, creada: "12/12/26 18:02", acceso: "13/12/26 09:15", citas: 5, onboarding: true, admin: false },
  { correo: "bruno.demo@ejemplo.com", confirmado: true, creada: "12/12/26 11:40", acceso: "12/12/26 20:31", citas: 2, onboarding: true, admin: false },
  { correo: "carla.demo@ejemplo.com", confirmado: false, creada: "12/12/26 10:05", acceso: null, citas: 0, onboarding: false, admin: false },
  { correo: "dario.demo@ejemplo.com", confirmado: true, creada: "11/12/26 21:18", acceso: "13/12/26 08:02", citas: 9, onboarding: true, admin: false },
  { correo: "equipo.demo@ejemplo.com", confirmado: true, creada: "10/12/26 16:44", acceso: "13/12/26 10:20", citas: 3, onboarding: true, admin: true },
  { correo: "flor.demo@ejemplo.com", confirmado: true, creada: "10/12/26 09:30", acceso: "11/12/26 19:57", citas: 1, onboarding: false, admin: false },
];

export const DEMO_CITAS = [
  {
    estado: "revelada",
    fecha: "13/12/26 09:20",
    usuario: "ana.demo@ejemplo.com",
    libro: "Frankenstein",
    autor: "Mary Shelley",
    pistas: [
      "Un joven científico paga un precio altísimo por su ambición.",
      "Una criatura busca su lugar en un mundo que la rechaza.",
      "Ideal si te apetece una lectura que mezcla ciencia, culpa y soledad.",
    ],
  },
  {
    estado: "aceptada",
    fecha: "12/12/26 20:35",
    usuario: "bruno.demo@ejemplo.com",
    libro: "El principito",
    autor: "Antoine de Saint-Exupéry",
    pistas: [
      "Un aviador perdido en el desierto recibe una visita inesperada.",
      "Una historia breve donde lo importante no se ve a simple vista.",
      "Perfecta para releer a cualquier edad y con la mente tranquila.",
    ],
  },
  {
    estado: "propuesta",
    fecha: "12/12/26 18:10",
    usuario: "dario.demo@ejemplo.com",
    libro: "Drácula",
    autor: "Bram Stoker",
    pistas: [
      "Un abogado viaja a un castillo remoto y nada es lo que parece.",
      "Cartas, diarios y recortes de prensa van armando el miedo.",
      "Para quien busca una noche de lectura con escalofríos clásicos.",
    ],
  },
];

export const DEMO_SISTEMA = [
  { nombre: "Variables de entorno", estado: "ok", detalle: "Las 10 están definidas" },
  { nombre: "Gemini (IA)", estado: "ok", detalle: "Responde en 840 ms" },
  { nombre: "ElevenLabs (voz)", estado: "aviso", detalle: "Créditos usados: 9.120 de 10.000" },
  { nombre: "Open Library", estado: "ok", detalle: "3 resultados en 410 ms" },
  { nombre: "Correo (SMTP)", estado: "ok", detalle: "Conexión y contraseña correctas (630 ms)" },
] as const;
