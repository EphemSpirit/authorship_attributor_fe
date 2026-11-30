import { render, screen, within } from '@testing-library/react'
import AuthorShow from './AuthorShow'
import Author from '@/app/types/author'

const author: Author = {
  id: 1,
  author_metadata: {
    age: 42,
    bio: 'Writes things.',
  },
  name: 'Ursula K. Le Guin',
  style_profiles: [],
}

const authorWithProfile: Author = {
  ...author,
  style_profiles: [
    {
      author_id: 1,
      computed_at: '2026-07-21T17:25:46.221560',
      id: 1,
      model_version: 'v1',
      num_documents_used: 12,
      features: [
        {
          id: 1,
          feature_type: 'function_word_freq',
          feature_names: ['the', 'of', 'and'],
          profile_vector: [0.021, 0.104, 0.0087],
        },
      ],
    },
  ],
}

describe('AuthorShow', () => {
  it("renders the author's name", () => {
    render(<AuthorShow author={author} />)

    expect(screen.getByText(author.name, { exact: false })).toBeInTheDocument()
  })

  it('shows a message when the author has no style profile', () => {
    render(<AuthorShow author={author} />)

    expect(screen.getByText(/no style profile has been generated/i)).toBeInTheDocument()
  })

  it('shows the profile details', () => {
    render(<AuthorShow author={authorWithProfile} />)

    expect(screen.getByText('July 21, 2026')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('v1')).toBeInTheDocument()
    expect(screen.getByText('Function Word Frequency')).toBeInTheDocument()
  })

  it('lists features from highest to lowest value with their share and comparison to the average', () => {
    render(<AuthorShow author={authorWithProfile} />)

    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    const cells = rows.map((row) => within(row).getAllByRole('cell').slice(0, 5).map((cell) => cell.textContent))

    // total = 0.1337, mean = 0.04457
    expect(cells).toEqual([
      ['1', 'of', '0.104', '77.8%', '2.33×'],
      ['2', 'the', '0.0210', '15.7%', '0.47×'],
      ['3', 'and', '0.00870', '6.5%', '0.20×'],
    ])
  })
})
