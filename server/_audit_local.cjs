// FORENSIC/AUDIT tool - not part of the app
// Connects to LOCAL mongod to enumerate databases, collections, counts, indexes.
const { MongoClient } = require('mongodb');

const LOCAL = 'mongodb://127.0.0.1:27017';

(async () => {
  const c = new MongoClient(LOCAL, { serverSelectionTimeoutMS: 8000 });
  await c.connect();
    const admin = c.db('admin');
  const dbs = (await admin.admin().listDatabases()).databases;
  console.log('=== LOCAL DATABASES ===');
  for (const d of dbs) {
    const empty = await c.db(d.name).collections();
    console.log(d.name, '| collections:', empty.length, '| sizeOnDisk:', d.sizeOnDisk, '| empty:', d.empty === 0);
  }

  // Inspect each non-system DB in full detail
  for (const d of dbs) {
    if (d.name.startsWith('admin') || d.name.startsWith('config') || d.name === 'local') continue;
    const db = c.db(d.name);
    const cols = await db.collections();
    console.log('\n=== DB:', d.name, '| collections:', cols.length, '===');
    for (const col of cols) {
      let count = 0, indexes = [];
      try { count = await col.estimatedDocumentCount(); } catch (e) {}
      try { indexes = await col.indexExists(['_id_']) ? await col.listIndexes().toArray() : []; } catch (e) {}
      console.log('  ' + col.collectionName + ' | count=' + count + ' | indexes=' + JSON.stringify(indexes.map(i => i.name)));
    }
    // sample first doc of each collection
    for (const col of cols) {
      const doc = await col.findOne({}, { _explain: false });
      console.log('\n  -- sample [' + d.name + '.' + col.collectionName + '] keys:', doc ? Object.keys(doc).slice(0, 15) : null);
    }
  }
  await c.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(1); });
