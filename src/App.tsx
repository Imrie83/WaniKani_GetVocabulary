import React, { useEffect, useState, useMemo } from 'react'
import { useStore } from './store'
import {
    Container,
    Typography,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    Box,
    Grid,
    Paper,
    TextField,
    Button,
    Stack,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Switch,
    FormControlLabel,
    Divider,
    createTheme,
    ThemeProvider,
    CssBaseline
} from '@mui/material'

const App: React.FC = () => {
    const {
        userData,
        subjectsData,
        customData,
        subjectsPages,
        loading,
        error,
        limit,
        levelInput,
        selectedPos,
        setLimit,
        setLevelInput,
        setSelectedPos,
        fetchUserData,
        fetchSubjects,
        fetchNextSubjects
    } = useStore()

    // Local state for inputs to prevent global re-renders on keystroke
    const [localLimit, setLocalLimit] = useState(limit);
    const [localLevelInput, setLocalLevelInput] = useState(levelInput);
    const [localSelectedPos, setLocalSelectedPos] = useState(selectedPos);

    const [viewMode, setViewMode] = useState<'json' | 'custom'>('json');
    const [darkMode, setDarkMode] = useState(false);

    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode: darkMode ? 'dark' : 'light',
                },
            }),
        [darkMode],
    );

    // Sync local state if store changes externally (optional but good practice)
    useEffect(() => {
        setLocalLimit(limit);
        setLocalLevelInput(levelInput);
        setLocalSelectedPos(selectedPos);
    }, [limit, levelInput, selectedPos]);

    const handleApply = () => {
        setLimit(localLimit);
        setLevelInput(localLevelInput);
        setSelectedPos(localSelectedPos);
        fetchSubjects();
    };

    useEffect(() => {
        if (!loading && subjectsData && subjectsData.length < limit && subjectsPages?.next_url) {
            fetchNextSubjects();
        }
    }, [subjectsData, loading, subjectsPages, fetchNextSubjects]);

    useEffect(() => {
        fetchUserData()
        fetchSubjects()
    }, [fetchUserData, fetchSubjects])

    if (loading && !subjectsData) return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
            <CircularProgress />
        </Box>
    )

    if (error) return (
        <Container maxWidth="sm" sx={{ mt: 4 }}>
            <Alert severity="error">{error}</Alert>
        </Container>
    )

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Typography variant="h3" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
                    WaniKani Dashboard
                </Typography>

                {/* Filter Controls */}
                <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
                    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                        <FormControl size="small" sx={{ width: 200 }}>
                            <InputLabel>Part of Speech</InputLabel>
                            <Select
                                value={localSelectedPos}
                                label="Part of Speech"
                                onChange={(e) => setLocalSelectedPos(e.target.value)}
                            >
                                <MenuItem value="All">All</MenuItem>
                                <MenuItem value="Verb">Verb</MenuItem>
                                <MenuItem value="Adjective">Adjective</MenuItem>
                                <MenuItem value="Adverb">Adverb</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            label="Max Items"
                            type="number"
                            value={localLimit}
                            onChange={(e) => setLocalLimit(parseInt(e.target.value) || 0)}
                            size="small"
                            sx={{ width: 120 }}
                        />
                        <TextField
                            label="Levels (e.g. 1-10, 15)"
                            value={localLevelInput}
                            onChange={(e) => setLocalLevelInput(e.target.value)}
                            size="small"
                            sx={{ flexGrow: 1, minWidth: 200 }}
                        />
                        <Button
                            variant="contained"
                            onClick={handleApply}
                            disabled={loading}
                            sx={{ whiteSpace: 'nowrap', width: 100 }}
                        >
                            Apply
                        </Button>
                        <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={viewMode === 'custom'}
                                    onChange={(e) => setViewMode(e.target.checked ? 'custom' : 'json')}
                                />
                            }
                            label="Custom View"
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={darkMode}
                                    onChange={(e) => setDarkMode(e.target.checked)}
                                />
                            }
                            label="Dark Mode"
                        />
                    </Stack>
                </Paper>

                <Grid container spacing={4}>
                    {userData && (
                        <Grid size={12}>
                            <Card elevation={3}>
                                <CardContent>
                                    <Typography variant="h5" gutterBottom color="primary">
                                        User Profile
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid size={12}>
                                            <Typography variant="subtitle1"><strong>Username:</strong> {userData.username}</Typography>
                                        </Grid>
                                        <Grid size={12}>
                                            <Typography variant="subtitle1"><strong>Level:</strong> {userData.level}</Typography>
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>
                    )}

                    {subjectsData && subjectsData.length > 0 && (
                        <Grid size={12}>
                            <Paper elevation={3} sx={{ p: 2 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                    <Typography variant="h5" color="primary">
                                        Subjects ({viewMode === 'json' ? 'Raw JSON' : 'Custom Format'})
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight="bold">
                                        Found: {subjectsData.length} / {limit}
                                        {loading && <CircularProgress size={20} sx={{ ml: 2 }} />}
                                    </Typography>
                                </Box>

                                {viewMode === 'json' ? (
                                    <Box sx={{ mt: 2, bgcolor: darkMode ? '#333' : '#f5f5f5', p: 2, borderRadius: 1, overflowX: 'auto', maxHeight: '500px' }}>
                                        <pre style={{ margin: 0 }}>
                                            {JSON.stringify(subjectsData, null, 2)}
                                        </pre>
                                    </Box>
                                ) : (
                                    <Grid container spacing={2}>
                                        <Grid size={6}>
                                            <Typography variant="h6" gutterBottom>Verbs ({customData.verbs.length})</Typography>
                                            <Box sx={{ maxHeight: 600, overflowY: 'auto' }}>
                                                {customData.verbs.map((v, i) => (
                                                    <Card key={i} sx={{ mb: 1, p: 1 }} variant="outlined">
                                                        <Stack spacing={0.5}>
                                                            <Box sx={{ fontSize: '1.2rem', '& ruby rt': { fontSize: '0.6em' } }}>
                                                                <ruby>
                                                                    {v.kanji}
                                                                    <rt>{v.reading}</rt>
                                                                </ruby>
                                                            </Box>
                                                            <Typography variant="body2" color="text.secondary">Type: {v.type} {v.group ? `(${v.group})` : ''}</Typography>
                                                            <Typography variant="body2">{v.eng}</Typography>
                                                        </Stack>
                                                    </Card>
                                                ))}
                                                {customData.verbs.length === 0 && <Typography color="text.secondary">No verbs found.</Typography>}
                                            </Box>
                                        </Grid>
                                        <Grid size={6}>
                                            <Typography variant="h6" gutterBottom>Adjectives ({customData.adjectives.length})</Typography>
                                            <Box sx={{ maxHeight: 600, overflowY: 'auto' }}>
                                                {customData.adjectives.map((a, i) => (
                                                    <Card key={i} sx={{ mb: 1, p: 1 }} variant="outlined">
                                                        <Stack spacing={0.5}>
                                                            <Box sx={{ fontSize: '1.2rem', '& ruby rt': { fontSize: '0.6em' } }}>
                                                                <ruby>
                                                                    {a.kanji}
                                                                    <rt>{a.reading}</rt>
                                                                </ruby>
                                                            </Box>
                                                            <Typography variant="body2" color="text.secondary">Type: {a.type}</Typography>
                                                            <Typography variant="body2">{a.eng}</Typography>
                                                        </Stack>
                                                    </Card>
                                                ))}
                                                {customData.adjectives.length === 0 && <Typography color="text.secondary">No adjectives found.</Typography>}
                                            </Box>
                                        </Grid>
                                    </Grid>
                                )}
                            </Paper>
                        </Grid>
                    )}
                </Grid>
            </Container>
        </ThemeProvider>
    )
}

export default App
