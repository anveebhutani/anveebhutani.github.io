import type { Access } from 'payload'

export const editors: Access = ({ req }) => Boolean(req.user)
export const anyone: Access = () => true
export const nobody: Access = () => false
export const publishedOrEditors: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

export const editorsWrite = { create: editors, update: editors, delete: editors }
