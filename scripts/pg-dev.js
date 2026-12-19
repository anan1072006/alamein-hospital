// Local development database for the demo. Starts a real Postgres server
// inside the sandbox (no root needed) so the app can be tested end to end.
const EmbeddedPostgres = require('embedded-postgres').default;

const pg = new EmbeddedPostgres({
  databaseDir: '/tmp/pgdata',
  user: 'postgres',
  password: 'postgres',
  port: 5432,
  persistent: true
});

(async () => {
  try {
    await pg.initialise();
  } catch (e) {
    console.log('init skipped:', e.message);
  }
  await pg.start();
  try {
    await pg.createDatabase('pccqi');
  } catch (e) {
    console.log('db exists:', e.message);
  }
  console.log('POSTGRES_READY');
  // Keep the process alive so the server keeps running.
  setInterval(() => {}, 1 << 30);
})();
