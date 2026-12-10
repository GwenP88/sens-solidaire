// tests/components/FormErrorBanner.test.jsx
// Bandeau d'erreur commun aux formulaires du dashboard (tâche 191, étape C5).

import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { FormErrorBanner } from '../../src/components/admin/FormElements'

describe('FormErrorBanner', () => {
  it("n'affiche rien sans message", () => {
    const { container } = render(<FormErrorBanner message={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('affiche le message dans une alerte annoncée par les lecteurs d\'écran', () => {
    render(<FormErrorBanner message="Complétez ou corrigez les champs signalés." />)
    expect(screen.getByRole('alert')).toHaveTextContent('Complétez ou corrigez les champs signalés.')
  })
})
