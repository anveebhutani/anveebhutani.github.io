import type { GlobalConfig } from 'payload'
import { anyone, editors } from '@/lib/access'
import { urlField } from '@/lib/fields'
import { refreshSiteGlobal } from '@/lib/revalidate'

const access = { read: anyone, update: editors }
const hooks = { afterChange: [refreshSiteGlobal] }

const Profile: GlobalConfig = {
  slug: 'profile',
  label: 'Introduction & contact',
  admin: { group: 'Pages' },
  access,
  hooks,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', label: 'Title', type: 'text', required: true, admin: { description: 'For example, “Reporter at The Wall Street Journal”.' } },
    { name: 'intro', label: 'Short biography', type: 'textarea', required: true, admin: { description: 'Shown at the top of the homepage.' } },
    { name: 'photo', type: 'upload', relationTo: 'media', admin: { description: 'Replaces the standard photograph.' } },
    { name: 'email', type: 'email', required: true },
    {
      name: 'links',
      label: 'Social and professional profiles',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }, urlField('url', { required: true })],
    },
  ],
}

const About: GlobalConfig = {
  slug: 'about',
  label: 'About page',
  admin: { group: 'Pages' },
  access,
  hooks,
  fields: [
    { name: 'biography', type: 'richText', required: true },
    {
      name: 'experience',
      type: 'array',
      fields: [
        { name: 'organisation', label: 'Organization', type: 'text', required: true },
        { name: 'detail', type: 'text' },
        { name: 'years', type: 'text' },
      ],
    },
    {
      name: 'education',
      type: 'array',
      fields: [{ name: 'school', type: 'text', required: true }, { name: 'detail', type: 'text' }],
    },
    {
      name: 'languages',
      type: 'array',
      fields: [{ name: 'language', type: 'text', required: true }, { name: 'level', type: 'text' }],
    },
    { name: 'regions', label: 'Where you’ve reported from', type: 'textarea' },
    {
      name: 'awards',
      label: 'Awards, fellowships and accomplishments',
      type: 'array',
      fields: [{ name: 'title', type: 'text', required: true }, { name: 'detail', type: 'text' }],
    },
    {
      name: 'book',
      label: 'Book project',
      type: 'group',
      fields: [
        { name: 'show', label: 'Show this section', type: 'checkbox', defaultValue: true },
        { name: 'heading', type: 'text' },
        { name: 'text', type: 'textarea' },
      ],
    },
  ],
}

export const globals = [Profile, About]
