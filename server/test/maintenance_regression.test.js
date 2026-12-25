import test from 'node:test'
import assert from 'node:assert/strict'

process.env.MONGODB_URI ||= 'mongodb://127.0.0.1:27017/superstar_test'
process.env.JWT_SECRET ||= 'test-jwt-secret-for-regression-suite'

const { DEFAULT_SETTINGS } = await import('../src/services/setting.service.js')
const { generateAccessToken, generateRefreshToken, verifyToken } = await import('../src/utils/tokens.js')
const { protect } = await import('../src/middleware/auth.js')
const { buildEmail, sendEmail } = await import('../src/services/email.service.js')
const { default: app } = await import('../src/app.js')

test('DEFAULT_SETTINGS uses Superstar Distributors storeName', () => {
  assert.equal(DEFAULT_SETTINGS.storeName, 'Superstar Distributors')
})

test('JWT tokens include type claims and protect rejects refresh tokens', async () => {
  const accessToken = generateAccessToken('user-123', 'customer')
  const refreshToken = generateRefreshToken('user-123', 'customer')

  const decodedAccess = verifyToken(accessToken)
  const decodedRefresh = verifyToken(refreshToken)

  assert.equal(decodedAccess.type, 'access')
  assert.equal(decodedRefresh.type, 'refresh')

  let nextErr = null
  await protect(
    { headers: { authorization: `Bearer ${refreshToken}` } },
    {},
    (err) => {
      nextErr = err
    },
  )

  assert.ok(nextErr, 'Expected protect to pass an error to next()')
  assert.equal(nextErr.statusCode, 401)
})

test('buildEmail and sendEmail handle password_reset without ReferenceError', async () => {
  const html = buildEmail({
    type: 'password_reset',
    name: 'Alex',
    resetUrl: 'https://example.com/reset-password?token=abc',
    expiryMinutes: 45,
  })

  assert.match(html, /Superstar Distributors/)
  assert.match(html, /https:\/\/example\.com\/reset-password\?token=abc/)
  assert.match(html, /45 minutes/)

  const result = await sendEmail({
    to: 'alex@example.com',
    type: 'password_reset',
    name: 'Alex',
    resetUrl: 'https://example.com/reset-password?token=abc',
    expiryMinutes: 45,
  })

  assert.deepEqual(result, { skipped: true })
})

test('Express app enables trust proxy = 1', () => {
  assert.equal(app.get('trust proxy'), 1)
})
