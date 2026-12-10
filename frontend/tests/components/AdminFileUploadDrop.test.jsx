// tests/components/AdminFileUploadDrop.test.jsx
// Glisser-déposer dans la zone d'envoi du dashboard : dépôt accepté, type refusé, limite respectée.

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import AdminFileUpload from '../../src/components/admin/AdminFileUpload'
import { uploadAdminFile } from '../../src/services/api'
import { matchesAccept } from '../../src/utils/fileAccept'

vi.mock('../../src/services/api', () => ({
  uploadAdminFile: vi.fn(async (file) => ({ url: `/uploads/images/${file.name}` })),
}))

const photo = (name) => new File(['x'], name, { type: 'image/jpeg' })
const pdf = (name) => new File(['x'], name, { type: 'application/pdf' })
const drop = (files) => fireEvent.drop(screen.getByText(/Ajouter un fichier/).closest('label'), { dataTransfer: { files, types: ['Files'] } })

describe('AdminFileUpload — glisser-déposer', () => {
  beforeEach(() => vi.clearAllMocks())

  it('envoie les photos déposées et les ajoute à la liste', async () => {
    const onChange = vi.fn()
    render(<AdminFileUpload value={[]} onChange={onChange} accept="image/*" />)

    drop([photo('a.jpg'), photo('b.jpg')])

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))
    expect(uploadAdminFile).toHaveBeenCalledTimes(2)
    expect(onChange.mock.calls[0][0].map(f => f.file_url)).toEqual(['/uploads/images/a.jpg', '/uploads/images/b.jpg'])
  })

  it('refuse un fichier dont le type ne correspond pas au champ, avec un message', async () => {
    const onChange = vi.fn()
    render(<AdminFileUpload value={[]} onChange={onChange} accept="image/*" />)

    drop([pdf('rapport.pdf')])

    expect(await screen.findByText(/1 fichier n'est pas d'un type accepté ici/)).toBeInTheDocument()
    expect(uploadAdminFile).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('respecte le nombre maximum de fichiers et le signale', async () => {
    const onChange = vi.fn()
    render(<AdminFileUpload value={[{ file_url: '/uploads/images/deja.jpg', label: '' }]} onChange={onChange} accept="image/*" maxFiles={2} />)

    drop([photo('a.jpg'), photo('b.jpg')])

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))
    expect(uploadAdminFile).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/1 fichier non ajouté : 2 au maximum/)).toBeInTheDocument()
  })
})

describe('matchesAccept', () => {
  it('reconnaît les familles, les types exacts et les extensions', () => {
    expect(matchesAccept(photo('a.jpg'), 'image/*')).toBe(true)
    expect(matchesAccept(pdf('a.pdf'), 'image/*')).toBe(false)
    expect(matchesAccept(pdf('a.pdf'), 'application/pdf')).toBe(true)
    expect(matchesAccept(new File(['x'], 'son.M4A', { type: '' }), '.mp3,.m4a')).toBe(true)
    expect(matchesAccept(photo('a.jpg'), '')).toBe(true)
  })
})
