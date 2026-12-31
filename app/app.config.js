// Adds the Firebase file to app.json. It is not in git: CI and EAS pass its path, a computer keeps it here.
const { existsSync } = require('node:fs');
const { resolve } = require('node:path');

module.exports = ({ config }) => {
  const file = process.env.GOOGLE_SERVICES_JSON ?? './google-services.json';
  if (!existsSync(resolve(__dirname, file))) return config;
  return { ...config, android: { ...config.android, googleServicesFile: file } };
};
