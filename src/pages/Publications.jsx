import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heading } from '../components/Heading.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { PublicationRow } from '../components/PublicationRow.jsx'
import { Tabs } from '../components/Tabs.jsx'
import { count, intro, kinds, publications } from '../lib/publications.js'

const used = kinds.filter(({ id }) => count(id) > 0)
const tabs = [
  { id: 'all', label: 'Everything', count: publications.length },
  ...used.map((kind) => ({ ...kind, count: count(kind.id) })),
]

export function Publications() {
  const [filter, setFilter] = useState('all')
  const shown = filter === 'all' ? used : used.filter((kind) => kind.id === filter)
  return (
    <>
      <PageHeader title="Publications" intro={intro} />
      <div className="section">
        <Tabs items={tabs} value={filter} onChange={setFilter} label="Filter publications" />
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map(({ id, label }) => (
            <motion.section
              key={id}
              layout="position"
              className="publication-group"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Heading>{label}</Heading>
              <div className="publication-list">
                {publications
                  .filter((item) => item.type === id)
                  .map((item) => (
                    <PublicationRow key={item.title} item={item} />
                  ))}
              </div>
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
