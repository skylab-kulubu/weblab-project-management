
const { Client } = require('pg');
const client = new Client({
    connectionString: "postgresql://weblab:weblabpassword@127.0.0.1:5432/weblab_db?schema=public"
});
console.log('Testing PG connection...');
client.connect()
    .then(() => {
        console.log('✅ PG Connected successfully!');
        return client.query('SELECT NOW()');
    })
    .then(res => {
        console.log('Time:', res.rows[0]);
        client.end();
    })
    .catch(e => {
        console.error('❌ PG Connection Error:', e);
        process.exit(1);
    });
