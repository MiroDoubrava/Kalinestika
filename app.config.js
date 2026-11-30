// Doplňuje app.json o cestu, pod kterou běží webová verze (např. GitHub Pages: /kalistenika).
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
