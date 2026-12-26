export const siteUrl = 'https://anveebhutani.com'

export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString()
