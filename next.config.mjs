/** @type {import('next').NextConfig} */
export default {
  output: 'export', // Plain files, so GitHub Pages can host the site.
  trailingSlash: true, // One folder per page, which GitHub Pages serves reliably.
  agentRules: false,
}
