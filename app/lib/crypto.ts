async function encryptionKeyMaterial() {
  const { env } = await import("cloudflare:workers");
  const value = (env as unknown as { CONNECTOR_ENCRYPTION_KEY?: string }).CONNECTOR_ENCRYPTION_KEY;
  if (!value) throw new Error("Thiếu khóa mã hóa cấu hình trên máy chủ");
  return value;
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function getKey() {
  const material = new TextEncoder().encode(await encryptionKeyMaterial());
  const hash = await crypto.subtle.digest("SHA-256", material);
  return crypto.subtle.importKey("raw", hash, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function encryptSecret(value: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await getKey(), new TextEncoder().encode(value));
  return { cipher: bytesToBase64(new Uint8Array(cipher)), iv: bytesToBase64(iv) };
}

export async function decryptSecret(cipher: string, iv: string) {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(iv) }, await getKey(), base64ToBytes(cipher));
  return new TextDecoder().decode(plain);
}
