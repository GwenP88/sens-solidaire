// tests/unit/translationService.test.js
// Proposition DeepL (tâche 135) : appel simulé, jamais de vraie requête ; messages compréhensibles en cas de problème.

import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals'
import { translateToEnglish, MESSAGES } from '../../src/services/translationService.js'

const originalFetch = globalThis.fetch
const reply = (status, body = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body })

describe('translateToEnglish', () => {
  beforeEach(() => { globalThis.fetch = jest.fn() })
  afterEach(() => { globalThis.fetch = originalFetch })

  test('sans clé : aucun appel, message « pas encore activée »', async () => {
    await expect(translateToEnglish(['Bonjour'], { apiKey: '' })).rejects.toMatchObject({ status: 503, message: MESSAGES.notConfigured })
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  test('clé de l\'offre gratuite : adresse gratuite, français → anglais britannique, mise en forme conservée', async () => {
    globalThis.fetch.mockResolvedValue(reply(200, { translations: [{ text: 'Hello' }, { text: '- one\n\n- two' }] }))
    const out = await translateToEnglish(['Bonjour', '- un\n\n- deux'], { apiKey: 'cle-test:fx' })

    expect(out).toEqual(['Hello', '- one\n\n- two'])
    const [url, options] = globalThis.fetch.mock.calls[0]
    expect(url).toBe('https://api-free.deepl.com/v2/translate')
    expect(options.headers.Authorization).toBe('DeepL-Auth-Key cle-test:fx')
    expect(JSON.parse(options.body)).toMatchObject({ text: ['Bonjour', '- un\n\n- deux'], source_lang: 'FR', target_lang: 'EN-GB', preserve_formatting: true })
  })

  test('clé de l\'offre payante : adresse payante', async () => {
    globalThis.fetch.mockResolvedValue(reply(200, { translations: [{ text: 'Hello' }] }))
    await translateToEnglish(['Bonjour'], { apiKey: 'cle-payante' })
    expect(globalThis.fetch.mock.calls[0][0]).toBe('https://api.deepl.com/v2/translate')
  })

  test.each([
    [456, MESSAGES.quota],
    [429, MESSAGES.busy],
    [403, MESSAGES.unavailable],
    [500, MESSAGES.unavailable],
  ])('réponse %i de DeepL → message pour la cliente', async (status, message) => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    globalThis.fetch.mockResolvedValue(reply(status))
    await expect(translateToEnglish(['Bonjour'], { apiKey: 'k:fx' })).rejects.toMatchObject({ message })
  })

  test('service injoignable → message « ne répond pas »', async () => {
    globalThis.fetch.mockRejectedValue(new Error('ECONNREFUSED'))
    await expect(translateToEnglish(['Bonjour'], { apiKey: 'k:fx' })).rejects.toMatchObject({ status: 503, message: MESSAGES.unavailable })
  })
})
