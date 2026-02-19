import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

const prisma = new PrismaClient();

async function main() {
  const csvFilePath = path.resolve(__dirname, '../../media.csv');
  const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });

  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  console.log(`Parsed ${records.length} records from CSV.`);

  for (const record of records as any[]) {
    const artistName: string = record.full_name.trim();
    const artistType: string = record.artist_type.trim();
    const mediaName: string = record.media_name.trim();
    const mediaType: string = record.media_type.trim();

    if (!artistName || !mediaName) continue;

    // Create or update artist
    let artist = await prisma.artist.findFirst({
      where: {
        name: { equals: artistName, mode: 'insensitive' },
        artistType: { equals: artistType, mode: 'insensitive' },
      },
    });

    if (artist) {
      artist = await prisma.artist.update({
        where: { id: artist.id },
        data: {
          name: artistName,
          artistType: artistType,
        },
      });
    } else {
      artist = await prisma.artist.create({
        data: {
          name: artistName,
          artistType: artistType,
        },
      });
    }

    let existing_media_type = await prisma.mediaType.findFirst({
      where: {
        name: { equals: mediaType, mode: 'insensitive' }
      }
    })

    if (!existing_media_type) {
      existing_media_type = await prisma.mediaType.create({
        data: {
          name: mediaType,
        },
      });
    }

    // Create or update media item
    let media = await prisma.media.findFirst({
      where: {
        name: { equals: mediaName, mode: 'insensitive' },
        mediaTypeId: existing_media_type.id,
      },
    });

    if (media) {
      media = await prisma.media.update({
        where: { id: media.id },
        data: {
          name: mediaName,
          mediaTypeId: existing_media_type.id
        },
      });
    } else {
      media = await prisma.media.create({
        data: {
          name: mediaName,
          mediaTypeId: existing_media_type.id,
        },
      });
    }

    // Create association
    try {
      await prisma.artistMedia.upsert({
        where: {
          artistId_mediaId: {
            artistId: artist.id,
            mediaId: media.id,
          },
        },
        update: {},
        create: {
          artistId: artist.id,
          mediaId: media.id,
        },
      });
    } catch (error) {
      console.error(`Error connecting artist "${artistName}" to media "${mediaName}":`, error);
    }
  }

  console.log('Ingestion completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
