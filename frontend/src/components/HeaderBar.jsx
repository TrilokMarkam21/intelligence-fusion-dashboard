import Logout from '@mui/icons-material/Logout';
import Refresh from '@mui/icons-material/Refresh';
import SatelliteAlt from '@mui/icons-material/SatelliteAlt';
import UploadFile from '@mui/icons-material/UploadFile';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext.jsx';
import { useIntelligence } from '../context/IntelligenceContext.jsx';

export const HeaderBar = ({ onUploadClick }) => {
  const { loading, lastUpdated, refresh } = useIntelligence();
  const { user, logout } = useAuth();

  return (
    <AppBar position="sticky" elevation={0} sx={{ backgroundColor: 'rgba(16, 20, 20, 0.88)', backdropFilter: 'blur(18px)' }}>
      <Toolbar sx={{ gap: 2, minHeight: 72 }}>
        <SatelliteAlt color="primary" />
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
            Intelligence Fusion Dashboard
          </Typography>
          <Breadcrumbs separator=">" sx={{ color: 'text.secondary', mt: 0.5 }}>
            <Link underline="none" color="inherit" href="#map">
              Fusion Console
            </Link>
            <Link underline="none" color="inherit" href="#filters">
              Filters
            </Link>
            <Link underline="none" color="inherit" href="#stream">
              Stream
            </Link>
          </Breadcrumbs>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>
          {user?.name ? `${user.name} - ` : ''}
          {lastUpdated ? `Updated ${formatDistanceToNow(lastUpdated, { addSuffix: true })}` : 'Awaiting sync'}
        </Typography>
        <Button startIcon={<UploadFile />} variant="contained" color="secondary" onClick={onUploadClick}>
          Upload
        </Button>
        <Button startIcon={loading ? <CircularProgress color="inherit" size={16} /> : <Refresh />} variant="outlined" onClick={refresh}>
          Refresh
        </Button>
        <Button startIcon={<Logout />} variant="text" onClick={logout}>
          Sign Out
        </Button>
      </Toolbar>
    </AppBar>
  );
};

