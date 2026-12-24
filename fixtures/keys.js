import { generateKeyPairSync, sign } from 'node:crypto'

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const domain = 'fixture-test-00.clerk.accounts.dev'
const encode = (x) => Buffer.from(JSON.stringify(x)).toString('base64url')

export const env = {
  CLERK_JWT_KEY: publicKey.export({ type: 'spki', format: 'pem' }),
  CLERK_PUBLISHABLE_KEY: 'pk_test_' + Buffer.from(domain + '$').toString('base64'),
  CLERK_SECRET_KEY: 'sk_test_fixture',
  MODAL_TOKEN_ID: 'fixture',
  MODAL_TOKEN_SECRET: 'fixture',
}

export function token(sub, origin, seconds = 3600) {
  const now = Math.floor(Date.now() / 1000)
  const head = encode({ alg: 'RS256', typ: 'JWT', kid: 'test', cat: 'cl_B7d4PD111AAA' })
  const body = encode({
    sub,
    sid: 'sess_example',
    iss: 'https://' + domain,
    azp: origin,
    iat: now,
    nbf: now - 10,
    exp: now + seconds,
  })
  const text = head + '.' + body
  return text + '.' + sign('sha256', Buffer.from(text), privateKey).toString('base64url')
}
