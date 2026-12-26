import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Archive } from '@/components/Archive'
import { getCategories, getStories } from '@/lib/data'
import { absoluteUrl } from '@/lib/env'
import { jsonLd, pageMeta } from '@/lib/meta'

type Props = { params: Promise<{ category: string }> }

export const dynamicParams = false
export const generateStaticParams = () => getCategories().map(({ slug }) => ({ category: slug }))

const findCategory = async (params: Props['params']) => {
  const { category: slug } = await params
  return getCategories().find((category) => category.slug === slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await findCategory(params)
  return category ? pageMeta(category.name, category.description, `/${category.slug}`) : {}
}

export default async function CategoryPage({ params }: Props) {
  const category = await findCategory(params)
  if (!category) notFound()
  return (
    <>
      <script {...jsonLd({ '@type': 'CollectionPage', name: category.name, description: category.description, url: absoluteUrl(`/${category.slug}`), author: { '@type': 'Person', name: 'Anvee Bhutani' } })} />
      <div className="wrap page">
        <h1>{category.name}</h1>
        <p className="page-intro">{category.description}</p>
        <Archive stories={getStories(category.slug)} />
      </div>
    </>
  )
}
