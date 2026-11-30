/**
 * Claves de idempotencia para el checkout (`Idempotency-Key`). Una clave identifica UN intento
 * de compra: si la respuesta se pierde (corte de red, tiempo de espera) se reintenta con la
 * misma clave y el servidor devuelve la misma orden en vez de cobrar dos veces.
 */
export function createIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  // randomUUID solo existe en contextos seguros (https o localhost): respaldo con getRandomValues.
  const bytes = new Uint8Array(16);
  cryptoApi.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
