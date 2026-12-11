export const SITE = {
  name: "Envuelto",
  tagline: "Una cita a ciegas con tu próximo libro",
  description:
    "Charla con nuestro librero, recibe un libro envuelto en tres pistas y, si te atreves, descubre en tu correo cuál es.",
  // TODO(grupo): cambiar por el correo de contacto real del proyecto
  contactEmail: "hola@envuelto.example",
};

/** Máximo de mensajes del usuario por conversación. */
export const USER_MESSAGE_LIMIT = 12;
/** Mensajes del usuario necesarios antes de poder pedir la cita. */
export const MIN_USER_MESSAGES_FOR_CITA = 2;
/** Longitud máxima de cada mensaje. */
export const MAX_MESSAGE_CHARS = 1200;

export const GREETING =
  "¡Hola! Soy el librero de Envuelto. Antes de envolverte un libro quiero conocerte un poco. Para empezar: ¿qué fue lo último que te enganchó de verdad? Un libro, una serie, una peli… lo que sea.";
