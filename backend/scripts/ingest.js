"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const sync_1 = require("csv-parse/sync");
const prisma = new client_1.PrismaClient();
async function main() {
    const csvFilePath = path.resolve(__dirname, '../../media.csv');
    const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });
    const records = (0, sync_1.parse)(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
    });
    console.log(`Parsed ${records.length} records from CSV.`);
    for (const record of records) {
        const artistName = record.full_name.trim();
        const artistType = record.artist_type.trim();
        const mediaName = record.media_name.trim();
        const mediaType = record.media_type.trim();
        if (!artistName || !mediaName)
            continue;
        // Create or update artist
        const artist = await prisma.artist.upsert({
            where: {
                name_artistType: {
                    name: artistName,
                    artistType: artistType,
                },
            },
            update: {},
            create: {
                name: artistName,
                artistType: artistType,
            },
        });
        // Create or update media item
        const media = await prisma.media.upsert({
            where: {
                name_mediaType: {
                    name: mediaName,
                    mediaType: mediaType,
                },
            },
            update: {},
            create: {
                name: mediaName,
                mediaType: mediaType,
            },
        });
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
        }
        catch (error) {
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
