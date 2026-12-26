import { APIError, type CollectionConfig } from 'payload'
import { anyone, editors, editorsWrite, publishedOrEditors } from '@/lib/access'
import { getInstagramEmbed } from '@/lib/embeds'
import { categoriesField, isHttpUrl, orderField, publishedAtField, showInNavField, urlField } from '@/lib/fields'
import { refreshSite } from '@/lib/revalidate'

const RESERVED = ['about', 'admin', 'api', 'archive', 'home', 'map', 'multimedia', 'privacy', 'reading']

const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    group: 'Reporting',
    useAsTitle: 'headline',
    defaultColumns: ['headline', 'publication', 'publishedAt', 'featured', '_status'],
    listSearchableFields: ['headline', 'description'],
  },
  defaultSort: '-publishedAt',
  access: { read: publishedOrEditors, ...editorsWrite },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: refreshSite,
  fields: [
    { name: 'headline', type: 'text', required: true, admin: { description: 'The headline as it was published.' } },
    urlField('url', { label: 'Link to the article', required: true, unique: true }),
    { name: 'description', type: 'textarea', required: true, maxLength: 400, admin: { description: 'One or two sentences.' } },
    {
      type: 'row',
      fields: [
        { name: 'publication', type: 'relationship', relationTo: 'publications', required: true, index: true },
        publishedAtField,
      ],
    },
    {
      name: 'monthOnly',
      label: 'Show only the month and year',
      type: 'checkbox',
      admin: { description: 'For older stories when the exact day isn’t known.' },
    },
    { ...categoriesField('A story can appear in more than one.'), required: true } as never,
    {
      name: 'locations',
      type: 'relationship',
      relationTo: 'locations',
      hasMany: true,
      admin: { description: 'Where the reporting took place. Puts the story on the map.' },
    },
    {
      type: 'collapsible',
      label: 'Picture',
      fields: [
        { name: 'image', label: 'Upload or choose a picture', type: 'upload', relationTo: 'media' },
        urlField('imageUrl', {
          label: 'Or link to the publisher’s picture',
          admin: { description: 'Used only when no picture is uploaded.' },
        }),
      ],
    },
    {
      name: 'featured',
      label: 'Feature on the homepage',
      type: 'checkbox',
      index: true,
      admin: { position: 'sidebar', description: 'The homepage shows the 5 most recent featured stories.' },
    },
  ],
}

const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { group: 'Reporting', useAsTitle: 'name', defaultColumns: ['name', 'slug', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, ...editorsWrite },
  hooks: refreshSite,
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Web address',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'For example, “business” makes the page /business.' },
      validate: (value: unknown) => {
        if (typeof value !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) return 'Use lowercase letters, numbers and hyphens.'
        return !RESERVED.includes(value) || 'That address is already used by another page.'
      },
    },
    { name: 'description', type: 'textarea', required: true },
    orderField,
    showInNavField,
  ],
}

const Publications: CollectionConfig = {
  slug: 'publications',
  admin: { group: 'Reporting', useAsTitle: 'name' },
  defaultSort: 'name',
  access: { read: anyone, ...editorsWrite },
  hooks: refreshSite,
  fields: [
    { name: 'name', type: 'text', required: true, unique: true },
    { name: 'logo', type: 'upload', relationTo: 'media' },
  ],
}

const Locations: CollectionConfig = {
  slug: 'locations',
  admin: { group: 'Reporting', useAsTitle: 'name' },
  defaultSort: 'name',
  access: { read: anyone, ...editorsWrite },
  hooks: refreshSite,
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, admin: { description: 'For example, “Beirut, Lebanon”.' } },
    {
      type: 'row',
      fields: [
        { name: 'latitude', type: 'number', required: true, min: -90, max: 90 },
        { name: 'longitude', type: 'number', required: true, min: -180, max: 180 },
      ],
    },
    {
      type: 'ui',
      name: 'help',
      admin: { components: { Field: '/components/admin/LocationHelp#LocationHelp' } },
    },
  ],
}

const SocialPosts: CollectionConfig = {
  slug: 'social-posts',
  labels: { singular: 'Social media post', plural: 'Social media' },
  admin: { group: 'Multimedia', useAsTitle: 'title', defaultColumns: ['title', 'platform', 'publishedAt'] },
  defaultSort: '-publishedAt',
  access: { read: anyone, ...editorsWrite },
  hooks: refreshSite,
  fields: [
    {
      ...urlField('url', { label: 'Link to the post', required: true, unique: true }),
      validate: (value: unknown, { siblingData }: { siblingData: { platform?: string } }) => {
        if (!isHttpUrl(value)) return 'Use a full web address that starts with https://'
        if (siblingData?.platform === 'instagram' && !getInstagramEmbed(value as string))
          return 'Paste the link to one Reel or post, like https://www.instagram.com/reel/ABC123/'
        return true
      },
    } as never,
    {
      name: 'platform',
      type: 'select',
      required: true,
      defaultValue: 'instagram',
      options: [
        { label: 'Instagram', value: 'instagram' },
        { label: 'TikTok', value: 'tiktok' },
        { label: 'LinkedIn', value: 'linkedin' },
        { label: 'Other', value: 'other' },
      ],
      admin: { description: 'Instagram plays on the site. Other platforms open in a new tab.' },
    },
    { name: 'title', label: 'Title or short description', type: 'text', required: true },
    publishedAtField,
    categoriesField(),
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Recommended: Instagram doesn’t provide a picture. Vertical, 9:16.' },
    },
  ],
}

const Videos: CollectionConfig = {
  slug: 'videos',
  labels: { singular: 'TV or video appearance', plural: 'TV & video' },
  admin: { group: 'Multimedia', useAsTitle: 'title', defaultColumns: ['title', 'network', 'kind', 'publishedAt'] },
  defaultSort: '-publishedAt',
  access: { read: anyone, ...editorsWrite },
  hooks: refreshSite,
  fields: [
    urlField('url', {
      label: 'Link to the video',
      required: true,
      unique: true,
      admin: { description: 'YouTube and Vimeo play on the site. Anything else links to the original.' },
    }),
    { name: 'title', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'network', label: 'Network, publication or channel', type: 'text', required: true, index: true },
        publishedAtField,
      ],
    },
    {
      name: 'kind',
      label: 'Type',
      type: 'select',
      required: true,
      defaultValue: 'tv',
      options: [
        { label: 'TV appearance', value: 'tv' },
        { label: 'Online video', value: 'online' },
        { label: 'Panel or event', value: 'panel' },
      ],
    },
    { name: 'description', type: 'textarea', required: true },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Landscape, 16:9. YouTube videos use their own picture if you leave this empty.' },
    },
    {
      name: 'duration',
      type: 'text',
      admin: { description: 'Optional, for example 4:32' },
      validate: (value: unknown) => !value || /^(\d+:)?\d{1,2}:\d{2}$/.test(String(value)) || 'Use minutes:seconds, for example 4:32',
    },
    categoriesField(),
  ],
}

const ReadingList: CollectionConfig = {
  slug: 'reading-list',
  labels: { singular: 'Reading list entry', plural: 'Reading list' },
  admin: { group: 'More', useAsTitle: 'title', defaultColumns: ['title', 'author', 'publisher'] },
  defaultSort: '-createdAt',
  access: { read: anyone, ...editorsWrite },
  hooks: refreshSite,
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'author', type: 'text', required: true },
    { name: 'publisher', label: 'Publication or publisher', type: 'text' },
    urlField('url', { label: 'Link', required: true }),
    { name: 'note', label: 'Why you recommend it', type: 'textarea', maxLength: 400 },
  ],
}

const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Picture', plural: 'Pictures' },
  admin: { group: 'More' },
  access: { read: anyone, ...editorsWrite },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    imageSizes: [{ name: 'card', width: 960, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 78 } } }],
    adminThumbnail: 'card',
  },
  fields: [
    { name: 'alt', label: 'Describe the picture', type: 'text', required: true, admin: { description: 'Read aloud to people who can’t see it.' } },
  ],
}

const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Editor', plural: 'Editors' },
  admin: { group: 'More', useAsTitle: 'email' },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000 },
  access: { read: editors, admin: ({ req }) => Boolean(req.user), ...editorsWrite },
  hooks: {
    beforeValidate: [
      ({ operation, req, data }) => {
        // Without this, the first visitor to /admin on a new deployment could claim the site.
        if (operation === 'create' && !req.user && req.payloadAPI !== 'local' && process.env.NODE_ENV === 'production') {
          throw new APIError('Create the first editor with “npm run seed”.', 403, null, true)
        }
        return data
      },
    ],
  },
  fields: [{ name: 'name', type: 'text' }],
}

export const collections = [
  Articles, Categories, Publications, Locations, SocialPosts, Videos, ReadingList, Media, Users,
]
