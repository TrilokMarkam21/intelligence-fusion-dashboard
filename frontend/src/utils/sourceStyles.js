export const SOURCE_STYLES = {
  OSINT: {
    color: '#4ecdc4',
    label: 'OSINT'
  },
  HUMINT: {
    color: '#f4b860',
    label: 'HUMINT'
  },
  IMINT: {
    color: '#ff6b6b',
    label: 'IMINT'
  }
};

export const confidenceLabel = (confidence = 0) => {
  if (confidence >= 0.8) {
    return 'High';
  }
  if (confidence >= 0.55) {
    return 'Medium';
  }
  return 'Low';
};

