const { initDb, runAsync, db } = require('./db');
const models = require('./models');

async function run() {
  await initDb();
  const database = db();
  // create a test user and household
  const u = await models.createUser('test@example.com', 'password', 'Test User');
  const h = await models.createHousehold(u.id, 'Test Household');
  await models.addMember(h.id, 'Alice', '2010-05-01');
  await models.addMember(h.id, 'Bob', '1985-02-10');
  await models.createTask(h.id, 'Pay Rent', 'Monthly rent', '2026-07-01', 800, 80, { financial: true });
  console.log('Seed complete');
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1) });
