import Chip from '@mui/material/Chip';
import { SOURCE_STYLES } from '../utils/sourceStyles.js';

export const SourceBadge = ({ type, size = 'small' }) => {
  const style = SOURCE_STYLES[type] || SOURCE_STYLES.OSINT;

  return (
    <Chip
      size={size}
      label={style.label}
      sx={{
        borderColor: style.color,
        color: style.color,
        fontWeight: 800,
        backgroundColor: `${style.color}18`
      }}
      variant="outlined"
    />
  );
};
