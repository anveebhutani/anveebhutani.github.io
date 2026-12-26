import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Archive } from '@/components/Archive'
import { SubscribeForm } from '@/components/SubscribeForm'
import { getCategories, readFilters } from '@/lib/data'
import { absoluteUrl } from '@/lib/env'
import { jsonLd, pageMeta } from '@/lib/meta'

type Props = { params: Promise<{ category: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

const findCategory = async (slug: string) => (await getCategories()).find((category) => category.slug === slug)

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = await findCategory((await params).category)
  if (!category) return {}
  const { q, publication, page = 1 } = readFilters(await searchParams)
  const path = page > 1 ? `/${category.slug}?page=${page}` : `/${category.slug}`
  return pageMeta(category.name, category.description, path, { noindex: Boolean(q || publication) })
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await findCategory((await params).category)
  if (!category) notFound()
  const path = `/${category.slug}`
  return (
    <>
      <script {...jsonLd({ '@type': 'CollectionPage', name: category.name, description: category.description, url: absoluteUrl(path), author: { '@type': 'Person', name: 'Anvee Bhutani' } })} />
      <div className="wrap page">
        <h1>{category.name}</h1>
        <p className="page-intro">{category.description}</p>
        <Archive path={path} filters={readFilters(await searchParams)} categoryId={category.id} />
      </div>
      <SubscribeForm />
    </>
  )
}
