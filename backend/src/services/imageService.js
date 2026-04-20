import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const imagesDir = path.resolve('uploads/images');

export const storeImage = async (file) => {
  await fs.mkdir(imagesDir, { recursive: true });

  const id = crypto.randomUUID();
  const imageName = `${id}.jpg`;
  const thumbName = `${id}-thumb.jpg`;
  const imagePath = path.join(imagesDir, imageName);
  const thumbPath = path.join(imagesDir, thumbName);

  await sharp(file.path)
    .rotate()
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(imagePath);

  await sharp(file.path)
    .rotate()
    .resize({ width: 640, withoutEnlargement: true })
    .jpeg({ quality: 74, mozjpeg: true })
    .toFile(thumbPath);

  await fs.rm(file.path, { force: true });

  return {
    url: `/uploads/images/${imageName}`,
    thumbnailUrl: `/uploads/images/${thumbName}`,
    path: imagePath,
    contentType: 'image/jpeg',
    originalName: file.originalname,
    size: file.size
  };
};

