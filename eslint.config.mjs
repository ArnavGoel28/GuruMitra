import next from "eslint-config-next/core-web-vitals";

const config = [
  ...next,
  // Signing in or out loads a fresh page on purpose, so nothing from the last person stays in memory.
  { rules: { "@next/next/no-location-assign-relative-destination": "off" } },
  { ignores: [".next/**", "docs/**", "public/**", "test-results/**"] },
];
export default config;
