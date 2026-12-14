import { useId } from 'react'
import { motion } from 'motion/react'
import { spring } from './motionPresets'

/**
 * Onglets soulignés avec indicateur glissant (ressort).
 * items : [{ key, label, count? }]
 */
export default function Tabs({ items, value, onChange, label = 'Filtrer', className = '' }) {
  const groupId = useId()

  return (
    <div className={`no-scrollbar -mx-1 overflow-x-auto px-1 ${className}`}>
      <div role="group" aria-label={label} className="relative inline-flex items-center gap-1 border-b border-line">
        {items.map((item) => {
          const active = item.key === value
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.key)}
              className={`relative inline-flex h-10 items-center gap-2 whitespace-nowrap px-3 text-sm font-semibold transition-colors duration-200 ${
                active ? 'text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {item.label}
              {item.count !== undefined ? (
                <span
                  className={`rounded-sm px-1.5 py-px text-[0.7rem] font-bold tabular transition-colors duration-200 ${
                    active ? 'bg-vert text-white' : 'bg-paper-2 text-muted'
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
              {active ? (
                <motion.span
                  layoutId={`tab-indicator-${groupId}`}
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-px h-[3px] bg-vert"
                  transition={spring.snappy}
                />
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
