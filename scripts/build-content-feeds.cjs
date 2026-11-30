const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const collections = [
  { folder: 'content/products', output: 'content/products.json', key: 'products' },
  { folder: 'content/articles', output: 'content/articles.json', key: 'articles' },
  { folder: 'content/videos', output: 'content/videos.json', key: 'videos' }
];

for (const collection of collections) {
  const directory = path.join(root, collection.folder);
  const records = fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json') && !entry.name.startsWith('_'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((entry) => {
      const filename = path.join(directory, entry.name);
      const record = JSON.parse(fs.readFileSync(filename, 'utf8'));
      if (!record || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error('Invalid record: ' + filename);
      }
      const validSlug = typeof record.slug === 'string' && record.slug.trim() && !record.slug.includes('{{') && !record.slug.includes('}}');
      if (!validSlug) {
        record.slug = String(record.name || path.basename(entry.name, '.json'))
          .normalize('NFKD')
          .replace(/[\\u0300-\\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }
      return record;
    });

  const payload = { [collection.key]: records };
  fs.writeFileSync(path.join(root, collection.output), JSON.stringify(payload, null, 2) + '\n');
  console.log(collection.output + ': ' + records.length + ' records');
}
