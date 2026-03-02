/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@citationkit/db', '@citationkit/scanner'],
}

module.exports = nextConfig
