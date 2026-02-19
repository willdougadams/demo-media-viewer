import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Music, Book, ChevronRight, LayoutGrid, List } from 'lucide-react';
import './App.css';

interface Artist {
    id: number;
    name: string;
    artistType: string;
}

interface MediaType {
    id: number;
    name: string;
}

interface Media {
    id: number;
    name: string;
    mediaType: string;
    artists: { artist: Artist }[];
}

function App() {
    const [artists, setArtists] = useState<Artist[]>([]);
    const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
    const [media, setMedia] = useState<Media[]>([]);
    const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);
    const [mediaTypes, setMediaTypes] = useState<MediaType[]>([]);
    const [activeTab, setActiveTab] = useState<string>('Explore');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [artistsRes, typesRes] = await Promise.all([
                    axios.get('/api/artists'),
                    axios.get('/api/media_types')
                ]);
                setArtists(artistsRes.data);
                setMediaTypes(typesRes.data);
            } catch (error) {
                console.error('Error fetching initial data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (activeTab === 'Explore') {
            if (selectedArtist) {
                const fetchMedia = async () => {
                    setLoading(true);
                    try {
                        const response = await axios.get(`/api/artists/${selectedArtist.id}/media`);
                        setMedia(response.data);
                    } catch (error) {
                        console.error('Error fetching media:', error);
                    } finally {
                        setLoading(false);
                    }
                };
                fetchMedia();
            } else {
                setMedia([]);
            }
        } else {
            const fetchMediaByType = async () => {
                setLoading(true);
                try {
                    const response = await axios.get(`/api/media/type/${activeTab}`);
                    setMedia(response.data);
                } catch (error) {
                    console.error('Error fetching media by type:', error);
                } finally {
                    setLoading(false);
                }
            };
            fetchMediaByType();
        }
    }, [selectedArtist, activeTab]);

    const handleArtistClick = (artist: Artist) => {
        setSelectedArtist(artist);
        setSelectedMedia(null);
    };

    const handleMediaClick = async (item: Media) => {
        try {
            const response = await axios.get(`/api/media/${item.id}`);
            setSelectedMedia(response.data);
        } catch (error) {
            console.error('Error fetching media details:', error);
        }
    };

    if (loading && artists.length === 0) {
        return (
            <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="app-container">
            <header className="header">
                <h1 className="title">Media Catalog</h1>
                <p className="subtitle">Browse your favorite artists and their work</p>
            </header>

            <nav className="tabs-nav">
                <button
                    onClick={() => { setActiveTab('Explore'); setSelectedMedia(null); }}
                    className={`tab-button ${activeTab === 'Explore' ? 'active' : ''}`}
                >
                    Explore
                </button>
                {mediaTypes.map((type) => (
                    <button
                        key={type.id}
                        onClick={() => { setActiveTab(type.name); setSelectedMedia(null); setSelectedArtist(null); }}
                        className={`tab-button ${activeTab === type.name ? 'active' : ''}`}
                    >
                        {type.name}s
                    </button>
                ))}
            </nav>

            <main className="main-grid" style={{ gridTemplateColumns: activeTab === 'Explore' ? '1fr 1fr 1fr' : '1fr 1fr' }}>
                {/* Artist List - Only on Explore Tab */}
                {activeTab === 'Explore' && (
                    <section className="section-card">
                        <h2 className="section-title">
                            <User style={{ color: '#60a5fa', width: '20px', height: '20px' }} />
                            Artists
                        </h2>
                        <div className="artist-list custom-scrollbar">
                            {artists.map((artist) => (
                                <button
                                    key={artist.id}
                                    onClick={() => handleArtistClick(artist)}
                                    className={`artist-button ${selectedArtist?.id === artist.id ? 'active' : 'inactive'}`}
                                >
                                    <div>
                                        <div className="artist-name">{artist.name}</div>
                                        <div className="artist-type">{artist.artistType}</div>
                                    </div>
                                    <ChevronRight style={{ width: '16px', height: '16px' }} />
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* Media List */}
                <section className="section-card" style={{ opacity: activeTab !== 'Explore' || selectedArtist ? 1 : 0.5 }}>
                    <h2 className="section-title">
                        <LayoutGrid style={{ color: '#34d399', width: '20px', height: '20px' }} />
                        {activeTab === 'Explore'
                            ? (selectedArtist ? `${selectedArtist.name}'s Catalog` : 'Select an Artist')
                            : `All ${activeTab}s`
                        }
                    </h2>
                    {(activeTab !== 'Explore' || selectedArtist) ? (
                        <div className="media-list custom-scrollbar">
                            {loading && <div className="spinner" style={{ margin: '2rem auto' }}></div>}
                            {!loading && media.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => handleMediaClick(item)}
                                    className={`media-button ${selectedMedia?.id === item.id ? 'active' : ''}`}
                                >
                                    <div className="media-icon">
                                        {item.mediaType === 'Book' ? (
                                            <Book style={{ width: '20px', height: '20px' }} />
                                        ) : (
                                            <Music style={{ width: '20px', height: '20px' }} />
                                        )}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 500 }}>{item.name}</div>
                                        {activeTab !== 'Explore' && item.artists && (
                                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                                {item.artists.map(a => a.artist.name).join(', ')}
                                            </div>
                                        )}
                                    </div>
                                </button>
                            ))}
                            {!loading && media.length === 0 && <div className="subtitle" style={{ textAlign: 'center', padding: '2rem 0' }}>No media found</div>}
                        </div>
                    ) : (
                        <div className="details-placeholder">
                            <List style={{ width: '48px', height: '48px', opacity: 0.2 }} />
                            <p>Choose an artist from the list</p>
                        </div>
                    )}
                </section>

                {/* Details View */}
                <section className="section-card" style={{ opacity: !selectedMedia ? 0.5 : 1 }}>
                    <h2 className="section-title">Details</h2>
                    {selectedMedia ? (
                        <div className="details-content custom-scrollbar">
                            <div className="media-preview">
                                {selectedMedia.mediaType === 'Book' ? (
                                    <Book style={{ width: '96px', height: '96px', color: '#64748b' }} />
                                ) : (
                                    <Music style={{ width: '96px', height: '96px', color: '#64748b' }} />
                                )}
                            </div>
                            <div className="media-info">
                                <h3 className="media-name-title">{selectedMedia.name}</h3>
                                <p className="type-label">{selectedMedia.mediaType}</p>
                                <div className="artist-info">
                                    <div className="info-label">Artist</div>
                                    <div className="info-value">
                                        {selectedMedia.artists.map(a => a.artist.name).join(', ')}
                                    </div>
                                    <div className="info-subvalue">
                                        {selectedMedia.artists[0]?.artist.artistType}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="details-placeholder">
                            <div className="spinner" style={{ opacity: 0.2 }}></div>
                            <p>Select a media item</p>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default App;
