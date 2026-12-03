const sec = [
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'X-Frame-Options', value: 'DENY'},
  {key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'"},
  {key: 'Cross-Origin-Opener-Policy', value: 'same-origin'},
  {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'},
  {key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains'},
];
module.exports = {
  eslint: {ignoreDuringBuilds: true},
  poweredByHeader: false,
  output: 'standalone', // image Docker kecil & hanya berisi file yang dibutuhkan
  async headers() {
    return [
      {source: '/:path*', headers: sec},
      {source: '/admin/:path*', headers: [{key: 'Cache-Control', value: 'no-store'}]},
      {source: '/api/admin', headers: [{key: 'Cache-Control', value: 'no-store'}]},
    ];
  },
};
