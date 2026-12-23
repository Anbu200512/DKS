const mongoose = require('mongoose');
const env = require('./env');

function redactMongoUri(uri = '') {
  return uri.replace(/\/\/([^:@/]+):([^@/]+)@/, '//$1:***@');
}

function useAtlasSrvUri(uri) {
  // Atlas seedlist URIs copied from older setups can fail TLS/selection on
  // networks where the SRV connection method is required.
  const match = uri.match(/^mongodb:\/\/([^/]+)\/([^?]*)(?:\?(.*))?$/i);
  if (!match) return uri;

  const [, authority, database, rawOptions = ''] = match;
  const hostStart = authority.lastIndexOf('@') + 1;
  const hosts = authority.slice(hostStart).split(',');
  const firstHost = hosts[0].split(':')[0];
  const srvHost = firstHost.replace(/-shard-00-00(?=\.)/i, '');
  if (srvHost === firstHost || !/\.mongodb\.net$/i.test(srvHost)) return uri;

  const credentials = authority.slice(0, hostStart);
  const options = new URLSearchParams(rawOptions);
  options.delete('replicaSet');
  const query = options.toString();
  return `mongodb+srv://${credentials}${srvHost}/${database}${query ? `?${query}` : ''}`;
}

async function connectDB() {
  if (!env.mongoUri) {
    console.warn('MONGODB_URI not set; starting API without DB connection.');
    return;
  }

  const configuredUri = env.mongoUri.trim();
  console.log('MongoDB URI configured:', Boolean(configuredUri));
console.log('MongoDB URI protocol:', configuredUri.split('://')[0]);
console.log('MongoDB URI contains database:', configuredUri.split('/')[3]?.split('?')[0] || 'Not detected');
  const uri = useAtlasSrvUri(configuredUri);
  if (uri !== configuredUri) {
    console.warn(`Converted legacy Atlas seedlist to SRV URI: ${redactMongoUri(uri)}`);
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      family: 4,
    });
    console.log('MongoDB connected');
  } catch (err) {
    // Some DNS resolvers block SRV lookups. In that case, retry the original
    // Atlas seedlist, whose node names are already present in the configured URI.
    if (uri !== configuredUri && err?.code === 'ECONNREFUSED' && err?.syscall === 'querySrv') {
      console.warn('Atlas SRV DNS lookup was refused; retrying the configured seedlist URI.');
      try {
        await mongoose.connect(configuredUri, {
          serverSelectionTimeoutMS: 15000,
          connectTimeoutMS: 15000,
          family: 4,
        });
        console.log('MongoDB connected using the configured seedlist URI');
        return;
      } catch (fallbackError) {
        err = fallbackError;
      }
    }
    const tlsAlert = err?.cause?.code === 'ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR' || /SSL alert number 80/i.test(err?.message || '');
    const reason = err?.reason?.type ? ` Topology: ${err.reason.type}.` : '';
    const msg = tlsAlert
      ? `MongoDB TLS handshake failed.${reason} Check Atlas IP allowlist/cluster status and use the current mongodb+srv URI from Atlas.`
      : `MongoDB connection failed: ${err.message}${reason} Verify the Atlas cluster is running, your current public IP is allowed under Network Access, and the database user/password are valid.`;
    err.message = msg;
    throw err;
  }
}

module.exports = connectDB;
