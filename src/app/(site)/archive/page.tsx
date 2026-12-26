import type { Metadata } from 'next'
import { Archive } from '@/components/Archive'
import { SubscribeForm } from '@/components/SubscribeForm'
import { readFilters } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q, publication, page = 1 } = readFilters(await searchParams)
  return pageMeta('All stories', 'Every published story by Anvee Bhutani, searchable by keyword and publication.', page > 1 ? `/archive?page=${page}` : '/archive', { noindex: Boolean(q || publication) })
}

export default async function ArchivePage({ searchParams }: Props) {
  return (
    <>
      <div className="wrap page">
        <h1>All stories</h1>
        <Archive path="/archive" filters={readFilters(await searchParams)} />
      </div>
      <SubscribeForm />
    </>
  )
}
