import express from 'express';
import { PrismaClient } from '@prisma/client';
import cors from 'cors';

const prisma = new PrismaClient();
const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// User Story 1: Retrieve a list of all artists
app.get('/api/artists', async (req, res) => {
    try {
        const artists = await prisma.artist.findMany({
            orderBy: { name: 'asc' },
        });
        res.json(artists);
    } catch (error) {
        console.error('Error fetching artists:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// User Story 2: Retrieve all media items associated with a specific artist
app.get('/api/artists/:id/media', async (req, res) => {
    const { id } = req.params;
    try {
        const media = await prisma.media.findMany({
            where: {
                artists: {
                    some: {
                        artistId: Number(id)
                    }
                }
            },
            orderBy: { name: 'asc' },
        });
        res.json(media);
    } catch (error) {
        console.error(`Error fetching media for artist ${id}:`, error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// User Story 3: Retrieve the details of a single media item
app.get('/api/media/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const mediaItem = await prisma.media.findUnique({
            where: { id: Number(id) },
            include: {
                artists: {
                    include: {
                        artist: true
                    }
                }
            },
        });
        if (!mediaItem) {
            return res.status(404).json({ error: 'Media item not found' });
        }
        res.json(mediaItem);
    } catch (error) {
        console.error(`Error fetching media item ${id}:`, error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// User Story 4: As a user, I want to retrieve a list of media items that are books so that I can browse book
// content in the catalog.
app.get('/api/media/type/:type', async (req, res) => {
    const media_type = req.params.type;
    try {
        const medias = await prisma.media.findMany({
            where: {
                mediaType: {
                    name: media_type
                }
            },
            orderBy: { name: 'asc' },
            include: {
                artists: {
                    include: {
                        artist: true
                    }
                },
                mediaType: true
            }
        });
        res.json(medias);
    } catch (error) {
        console.error(`Error fetching media of type ${media_type}:`, error);
        res.status(500).json({ error: 'Internal server error' });
    }
})

app.get('/api/media_types', async (req, res) => {
    try {
        const media_types = await prisma.mediaType.findMany()
        res.json(media_types)
    } catch (error) {
        console.error('Error fetching media types:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
})

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
