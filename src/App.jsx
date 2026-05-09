import PropTypes from 'prop-types'
import { useMemo, useState } from 'react'

function ResultCard({ tone, levelLabel, borderColorClass, text, onCopy, copyState }) {
  const isCopying = copyState === 'copying'
  const isCopied = copyState === 'copied'
  const canCopy = Boolean(text && !text.includes('…'))
  let copyLabel = 'Copy to Anki'
  if (isCopying) copyLabel = 'Копіюю…'
  else if (isCopied) copyLabel = 'Скопійовано'

  return (
    <div
      className={[
        'rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] backdrop-blur',
        'transition hover:border-slate-700',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={['h-2 w-2 rounded-full', borderColorClass].join(' ')} />
            <span className="text-xs font-semibold tracking-wide text-slate-300">{levelLabel}</span>
            <span className="text-xs text-slate-500">•</span>
            <span className="text-xs text-slate-400">{tone}</span>
          </div>
          <p className="mt-3 text-base leading-relaxed text-slate-100">{text}</p>
        </div>

        <button
          type="button"
          onClick={onCopy}
          disabled={!canCopy || isCopying}
          className={[
            'shrink-0 rounded-xl px-3 py-2 text-sm font-semibold',
            'border border-slate-700 bg-slate-800/60 text-slate-100',
            'hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/60 focus:ring-offset-0',
            'disabled:cursor-not-allowed disabled:opacity-60',
          ].join(' ')}
        >
          {copyLabel}
        </button>
      </div>
    </div>
  )
}

ResultCard.propTypes = {
  tone: PropTypes.string.isRequired,
  levelLabel: PropTypes.string.isRequired,
  borderColorClass: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  onCopy: PropTypes.func.isRequired,
  copyState: PropTypes.oneOf(['idle', 'copying', 'copied']).isRequired,
}

export default function App() {
  const [word, setWord] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [copyStates, setCopyStates] = useState({ a1: 'idle', a2: 'idle', funny: 'idle' })

  const cards = useMemo(() => {
    const placeholder = 'Згенеровані приклади зʼявляться тут…'
    return [
      {
        key: 'a1',
        levelLabel: 'A1 Level',
        tone: 'Simple',
        borderColorClass: 'bg-emerald-400',
        text: results?.a1 ?? placeholder,
      },
      {
        key: 'a2',
        levelLabel: 'A2 Level',
        tone: 'Everyday',
        borderColorClass: 'bg-sky-400',
        text: results?.a2 ?? placeholder,
      },
      {
        key: 'funny',
        levelLabel: 'Funny Context',
        tone: 'Memorable',
        borderColorClass: 'bg-fuchsia-400',
        text: results?.funny ?? placeholder,
      },
    ]
  }, [results])

  const handleGenerate = () => {
    const w = word.trim()
    if (!w) return

    setLoading(true)
    setResults(null)

    setTimeout(() => {
      setResults({
        a1: `Ich habe ein ${w}.`,
        a2: `Mein ${w} ist sehr wichtig für mich heute.`,
        funny: `Mein ${w} tanzt nachts in der Küche.`,
      })
      setLoading(false)
    }, 1000)
  }

  const handleCopy = async (key) => {
    const text = results?.[key]
    if (!text) return

    setCopyStates((s) => ({ ...s, [key]: 'copying' }))
    try {
      await navigator.clipboard.writeText(text)
      setCopyStates((s) => ({ ...s, [key]: 'copied' }))
      setTimeout(() => setCopyStates((s) => ({ ...s, [key]: 'idle' })), 900)
    } catch {
      setCopyStates((s) => ({ ...s, [key]: 'idle' }))
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-6 py-14">
        <header className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/40 px-4 py-2 text-xs text-slate-300">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            <span>Disruptive MVP • DE → Anki</span>
          </div>

          <h1 className="mt-6 text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
            ContextGen DE
          </h1>
          <p className="mt-4 text-pretty text-base leading-relaxed text-slate-300 sm:text-lg">
            Проблема: Пошук прикладів для Anki займає години. Рішення: Генеруй контекст миттєво.
          </p>
        </header>

        <section className="mx-auto mt-10 max-w-xl rounded-3xl border border-slate-800 bg-slate-900/40 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur">
          <label htmlFor="de-word" className="block text-sm font-semibold text-slate-200">
            Німецьке слово
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              id="de-word"
              className={[
                'w-full rounded-2xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-slate-100',
                'placeholder:text-slate-500',
                'focus:outline-none focus:ring-2 focus:ring-blue-500/70',
              ].join(' ')}
              placeholder="Введіть німецьке слово (напр. Apfel)"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleGenerate()
              }}
              autoComplete="off"
              inputMode="text"
            />

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !word.trim()}
              className={[
                'rounded-2xl px-5 py-3 font-bold',
                'bg-blue-600 text-white shadow-[0_10px_30px_rgba(37,99,235,0.35)]',
                'hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/70',
                'disabled:cursor-not-allowed disabled:opacity-60',
              ].join(' ')}
            >
              {loading ? 'Генерація…' : 'Згенерувати приклади'}
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            User flow: введи слово → натисни кнопку → скопіюй готові речення в Anki.
          </p>
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold tracking-wide text-slate-200">Результати</h2>
            <span className="text-xs text-slate-500">
              {results ? '3 приклади готові' : 'Поки що — плейсхолдери'}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {cards.map((c) => (
              <ResultCard
                key={c.key}
                levelLabel={c.levelLabel}
                tone={c.tone}
                borderColorClass={c.borderColorClass}
                text={c.text}
                onCopy={() => handleCopy(c.key)}
                copyState={copyStates[c.key]}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
