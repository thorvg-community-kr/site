import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const contentMounts = [
  {
    dir: fileURLToPath(new URL('../content/blog/', import.meta.url)),
    urlSegment: 'blog-assets',
  },
  {
    dir: fileURLToPath(new URL('../content/wiki/', import.meta.url)),
    urlSegment: 'wiki-assets',
  },
  {
    dir: fileURLToPath(new URL('../content/archive/', import.meta.url)),
    urlSegment: 'archive-assets',
  },
];
const mediaPattern = /\.(?:png|jpe?g|gif|webp|svg|json|lottie|pdf)$/i;

const contentTypes = {
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json',
  '.lottie': 'application/octet-stream',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

async function dirExists(dir) {
  try {
    await access(dir);
    return true;
  } catch {
    return false;
  }
}

async function collectMediaFiles(dir, prefix = '') {
  if (!(await dirExists(dir))) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const localPath = path.join(dir, entry.name);
    const relativePath = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectMediaFiles(localPath, relativePath));
    } else if (entry.isFile() && mediaPattern.test(entry.name)) {
      files.push({ localPath, relativePath });
    }
  }

  return files;
}

async function copyAllMediaAssets(outputDir) {
  const distDir = fileURLToPath(outputDir);
  for (const mount of contentMounts) {
    const outRoot = path.join(distDir, mount.urlSegment);
    const files = await collectMediaFiles(mount.dir);
    for (const file of files) {
      const outputPath = path.join(outRoot, file.relativePath);
      await mkdir(path.dirname(outputPath), { recursive: true });
      await writeFile(outputPath, await readFile(file.localPath));
    }
  }
}

export default function blogMediaAssets({ base = '/' } = {}) {
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const mountRoutes = contentMounts.map((mount) => ({
    ...mount,
    prefixes: [...new Set([`/${mount.urlSegment}/`, `${cleanBase}${mount.urlSegment}/`])],
  }));

  return {
    name: 'blog-media-assets',
    hooks: {
      'astro:server:setup': ({ server, logger }) => {
        for (const mount of contentMounts) {
          server.watcher.add(mount.dir);
        }
        let reloadTimer;
        server.watcher.on('all', (event, filePath) => {
          const matchedMount = contentMounts.find((mount) => filePath.startsWith(mount.dir));
          if (
            ['add', 'change', 'unlink'].includes(event)
            && matchedMount
            && mediaPattern.test(filePath)
          ) {
            clearTimeout(reloadTimer);
            reloadTimer = setTimeout(() => {
              logger.info(`Reloading after media update: ${path.relative(matchedMount.dir, filePath)}`);
              server.ws.send({ type: 'full-reload' });
            }, 150);
          }
        });

        server.middlewares.use(async (request, response, next) => {
          const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
          for (const mount of mountRoutes) {
            const prefix = mount.prefixes.find((candidate) => pathname.startsWith(candidate));
            if (!prefix) continue;

            const relativePath = path.posix.normalize(pathname.slice(prefix.length));
            if (!relativePath || relativePath.startsWith('../') || !mediaPattern.test(relativePath)) {
              return next();
            }

            try {
              const localPath = path.join(mount.dir, relativePath);
              response.setHeader('Content-Type', contentTypes[path.extname(localPath).toLowerCase()] ?? 'application/octet-stream');
              response.setHeader('Cache-Control', 'no-store');
              response.end(await readFile(localPath));
              return;
            } catch {
              return next();
            }
          }
          return next();
        });
      },
      'astro:build:done': async ({ dir }) => {
        await copyAllMediaAssets(dir);
      },
    },
  };
}
