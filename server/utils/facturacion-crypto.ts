import * as crypto from 'crypto'

const ALGORITHM = 'aes-256-cbc'
const IV_LENGTH = 16

function getKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY
  if (!key) throw new Error('Variable de entorno ENCRYPTION_KEY no configurada')
  // Pad or truncate to exactly 32 bytes for AES-256
  return Buffer.from(key.padEnd(32, '0').substring(0, 32), 'utf8')
}

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv)
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  return iv.toString('hex') + ':' + encrypted.toString('hex')
}

export function decrypt(encryptedText: string): string {
  const [ivHex, encryptedHex] = encryptedText.split(':')
  if (!ivHex || !encryptedHex) throw new Error('Formato de valor cifrado inválido')
  const iv = Buffer.from(ivHex, 'hex')
  const encrypted = Buffer.from(encryptedHex, 'hex')
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv)
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()])
  return decrypted.toString('utf8')
}

export function isEncrypted(value: string): boolean {
  return typeof value === 'string' && /^[0-9a-f]{32}:[0-9a-f]+$/.test(value)
}

export function maskKey(value: string): string {
  if (!value) return ''
  return value.substring(0, 4) + '****'
}
