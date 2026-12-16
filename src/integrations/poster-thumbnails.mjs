import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parse } from 'yaml';

const resizeOptions = { width: 640, height: 800, fit: 'inside', withoutEnlargement: true };
const webpOptions = { quality: 82 };
const recipe = JSON.stringify({ resizeOptions, webpOptions, versions: sharp.versions });
const thumbnailDirectory = '/assets/posters/thumbnails/';

async function writeThumbnail(file, contents) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  await mkdir(path.dirname(file), { recursive: true });
  try {
    await writeFile(temporary, contents);
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

export default {
  name: 'poster-thumbnails',
  hooks: {
    async 'astro:build:done'({ dir, logger }) {
      const posters = parse(await readFile(new URL('../data/posters.yml', import.meta.url), 'utf8')) ?? [];
      const outputDir = fileURLToPath(dir);
      const cacheDir = fileURLToPath(new URL('../../node_modules/.astro/poster-thumbnails/', import.meta.url));
      const outputs = new Set();
      let generated = 0;

      for (const { id, image, thumbnail } of posters) {
        if (typeof thumbnail !== 'string' || path.posix.dirname(thumbnail) + '/' !== thumbnailDirectory ||
            path.posix.extname(thumbnail) !== '.webp' || thumbnail.includes('\\')) {
          throw new Error(`Poster "${id}" needs a .webp thumbnail path under ${thumbnailDirectory}`);
        }
        const output = path.join(outputDir, thumbnail);
        const outputKey = output.toLowerCase();
        if (outputs.has(outputKey)) {
          throw new Error(`Poster "${id}" uses a duplicate thumbnail path: ${thumbnail}`);
        }
        outputs.add(outputKey);

        if (typeof image !== 'string' || !image.startsWith('/assets/posters/') ||
            path.posix.normalize(image) !== image || image.includes('\\')) {
          throw new Error(`Poster "${id}" needs an image path under /assets/posters/`);
        }
        try {
          const source = await readFile(path.join(outputDir, image));
          const key = createHash('sha256').update(recipe).update(source).digest('hex');
          const cachedFile = path.join(cacheDir, `${key}.webp`);
          let preview;
          try {
            preview = await readFile(cachedFile);
          } catch (error) {
            if (error.code !== 'ENOENT') throw error;
            preview = await sharp(source).resize(resizeOptions).webp(webpOptions).toBuffer();
            await writeThumbnail(cachedFile, preview);
            generated++;
          }
          await writeThumbnail(output, preview);
        } catch (error) {
          throw new Error(`Could not create the thumbnail for poster "${id}" from ${image}: ${error.message}`, { cause: error });
        }
      }

      logger.info(`Published ${posters.length} poster thumbnails (${generated} generated, ${posters.length - generated} cached).`);
    },
  },
};
