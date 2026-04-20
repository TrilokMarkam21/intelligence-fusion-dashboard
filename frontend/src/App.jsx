import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import { ActivityStream } from './components/ActivityStream.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { HeaderBar } from './components/HeaderBar.jsx';
import { IntelligenceMap } from './components/IntelligenceMap.jsx';
import { MetadataInspector } from './components/MetadataInspector.jsx';
import { SummaryCards } from './components/SummaryCards.jsx';
import { UploadPanel } from './components/UploadPanel.jsx';
import { LoginScreen } from './components/LoginScreen.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { IntelligenceProvider, useIntelligence } from './context/IntelligenceContext.jsx';

function Dashboard() {
  const { summary, error, clearError } = useIntelligence();
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <Box className="app-shell">
      <HeaderBar onUploadClick={() => setUploadOpen(true)} />
      <Container maxWidth={false} sx={{ py: 2.5, px: { xs: 1.5, md: 3 } }}>
        <Stack spacing={2}>
          <SummaryCards summary={summary} />
          <FilterBar />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1fr) 360px' },
              gap: 2,
              alignItems: 'start'
            }}
          >
            <IntelligenceMap />
            <ActivityStream />
          </Box>
        </Stack>
      </Container>
      <MetadataInspector />
      <UploadPanel open={uploadOpen} onClose={() => setUploadOpen(false)} />
      <Snackbar open={Boolean(error)} autoHideDuration={6000} onClose={clearError}>
        <Alert severity="error" onClose={clearError} variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function App() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <Box className="auth-loading">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <IntelligenceProvider>
      <Dashboard />
    </IntelligenceProvider>
  );
}
