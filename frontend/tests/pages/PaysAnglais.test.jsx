// tests/pages/PaysAnglais.test.jsx
// Noms de pays en anglais sur le site anglais (tâche 135) : libellé affiché, valeur des filtres toujours en français.

import { render, screen, within, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

import Impact from '../../src/pages/Impact'
import LanguageProvider from '../../src/i18n/LanguageProvider'
import { countryLabel, countriesLabel, countryOption } from '../../src/utils/countryLabel'
import { buildCountryOptions } from '../../src/utils/filters'

// Actions terrain telles que renvoyées par le serveur avec ?lang=en (country_en ajouté à côté de country)
const action = (id, title, countries) => ({
  id, slug: `action-${id}`, title, description: 'Summary', image_url: null,
  tags: [{ tag: 'Biodiversité' }], odds: [{ odd_number: 15 }],
  countries: countries.map(([country, country_en]) => ({ country, country_en })),
})

vi.mock('../../src/services/api', () => ({
  fetchFieldActions: vi.fn(() => Promise.resolve([
    action(1, 'Well in Senegal', [['Sénégal', 'Senegal']]),
    action(2, 'Reforestation', [['Kenya', 'Kenya'], ['Pérou', 'Peru']]),
  ])),
}))

// ── Utilitaire ───────────────────────────────────────────────────────────

describe('countryLabel / countriesLabel / countryOption', () => {
  const mission = { country: 'Pérou', country_en: 'Peru' }

  it('anglais : nom anglais ; français : nom enregistré', () => {
    expect(countryLabel(mission, 'en')).toBe('Peru')
    expect(countryLabel(mission, 'fr')).toBe('Pérou')
  })

  it('sans nom anglais (réponse en français, ancienne donnée) : repli sur le nom enregistré', () => {
    expect(countryLabel({ country: 'Pérou' }, 'en')).toBe('Pérou')
    expect(countryLabel(null, 'en')).toBe('')
    expect(countryLabel('Sénégal', 'en')).toBe('Sénégal')
  })

  it('autres champs : délégation (pays), rapport de mission (destination)', () => {
    expect(countryLabel({ pays: 'Sénégal', pays_en: 'Senegal' }, 'en', 'pays')).toBe('Senegal')
    expect(countryLabel({ destination: 'Pérou', destination_en: 'Peru' }, 'en', 'destination')).toBe('Peru')
  })

  it('pays d\'une action terrain : liste séparée par des virgules', () => {
    const countries = [{ country: 'Sénégal', country_en: 'Senegal' }, { country: 'Kenya', country_en: 'Kenya' }]
    expect(countriesLabel(countries, 'en')).toBe('Senegal, Kenya')
    expect(countriesLabel(countries, 'fr')).toBe('Sénégal, Kenya')
    expect(countriesLabel(undefined, 'en')).toBe('')
  })

  it('option de filtre : valeur française, libellé anglais ; tri sur le libellé affiché', () => {
    expect(countryOption(mission, 'en')).toEqual({ value: 'Pérou', label: 'Peru' })
    expect(countryOption({ country: null }, 'en')).toBeNull()
    const options = buildCountryOptions(
      [countryOption({ country: 'Suisse', country_en: 'Switzerland' }, 'en'), countryOption(mission, 'en'), 'Kenya', null],
      { lang: 'en' },
    )
    expect(options).toEqual([
      { value: 'Kenya', label: 'Kenya' },
      { value: 'Pérou', label: 'Peru' },
      { value: 'Suisse', label: 'Switzerland' },
    ])
  })

  it('valeur en minuscules (page Témoignages) : toujours le nom français', () => {
    expect(buildCountryOptions([countryOption(mission, 'en')], { lowercaseValue: true, lang: 'en' }))
      .toEqual([{ value: 'pérou', label: 'Peru' }])
  })
})

// ── Page Notre impact, site anglais ──────────────────────────────────────

const renderEn = (url = '/en/notre-impact') => render(
  <MemoryRouter initialEntries={[url]}>
    <LanguageProvider lang="en"><Impact /></LanguageProvider>
  </MemoryRouter>,
)

const countrySelect = () => screen.getAllByRole('combobox').find(s => within(s).queryByText('All countries'))

describe('Notre impact en anglais', () => {
  it('les cartes affichent les pays en anglais', async () => {
    renderEn()
    await screen.findByText('Well in Senegal')
    // selector 'span' : le pays de la carte, pas l'option du filtre
    expect(screen.getByText('Senegal', { selector: 'span' })).toBeInTheDocument()
    expect(screen.getByText('Kenya, Peru', { selector: 'span' })).toBeInTheDocument()
  })

  it('filtre pays : libellés anglais, valeurs françaises, filtrage inchangé', async () => {
    renderEn()
    await screen.findByText('Well in Senegal')
    const options = within(countrySelect()).getAllByRole('option')
    expect(options.map(o => o.textContent)).toEqual(['All countries', 'Kenya', 'Peru', 'Senegal'])
    expect(options.map(o => o.value)).toEqual(['', 'Kenya', 'Pérou', 'Sénégal'])

    fireEvent.change(countrySelect(), { target: { value: 'Pérou' } })
    expect(screen.getByText('Reforestation')).toBeInTheDocument()
    expect(screen.queryByText('Well in Senegal')).not.toBeInTheDocument()
  })

  it('lien partagé ?pays=Sénégal (nom français) : filtre appliqué sur le site anglais', async () => {
    renderEn('/en/notre-impact?pays=Sénégal')
    expect(await screen.findByText('Well in Senegal')).toBeInTheDocument()
    expect(screen.queryByText('Reforestation')).not.toBeInTheDocument()
  })
})
