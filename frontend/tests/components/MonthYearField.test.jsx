// tests/components/MonthYearField.test.jsx
// Champ « Date » des publications limité au mois et à l'année (deux listes déroulantes).

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MonthYearField } from '../../src/components/admin/FormElements'

describe('MonthYearField', () => {
  it('affiche le mois et l\'année de la valeur, même si elle contient un jour', () => {
    render(<MonthYearField label="Date" name="date" value="2025-11-17" onChange={() => {}} />)
    expect(screen.getByLabelText('Date : mois')).toHaveValue('11')
    expect(screen.getByLabelText('Date : année')).toHaveValue('2025')
  })

  it('renvoie le 1er du mois choisi', () => {
    const onChange = vi.fn()
    render(<MonthYearField label="Date" name="date" value="2025-11-01" onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Date : mois'), { target: { value: '3' } })
    expect(onChange).toHaveBeenLastCalledWith('2025-03-01')

    fireEvent.change(screen.getByLabelText('Date : année'), { target: { value: '2024' } })
    expect(onChange).toHaveBeenLastCalledWith('2024-11-01')
  })

  it('propose une année ancienne déjà enregistrée, même hors de la liste habituelle', () => {
    render(<MonthYearField label="Date" name="date" value="1998-05-01" onChange={() => {}} firstYear={2000} />)
    expect(screen.getByLabelText('Date : année')).toHaveValue('1998')
  })
})
