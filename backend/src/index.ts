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

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
