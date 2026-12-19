/* eslint-disable */
// CLI entry point: npm run db:seed   (or: node prisma/seed.js)
const { runSeed } = require('../lib/seed');

runSeed()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
