import {createTheme, Theme} from '@mui/material/styles';
import {DesignDirectionId} from '../components/DesignSystemPreview';

export function buildEcoMintMuiTheme(direction: DesignDirectionId = 'mint-ledger'): Theme {
  const isBotanical = direction === 'nairobi-botanical';

  return createTheme({
    palette: {
      mode: 'light',
      primary: {
        main: isBotanical ? '#0B6E4F' : '#2EE59D',
        dark: isBotanical ? '#08523A' : '#1BC985',
        contrastText: isBotanical ? '#FFFFFF' : '#0C291E',
      },
      secondary: {
        main: isBotanical ? '#102A20' : '#0C291E',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isBotanical ? '#F7F4EA' : '#FAF8F2',
        paper: '#FFFFFF',
      },
      text: {
        primary: isBotanical ? '#102A20' : '#0C291E',
        secondary: isBotanical ? '#4B6358' : '#446155',
      },
      success: {
        main: '#0F7B52',
      },
      warning: {
        main: '#F5B700',
        contrastText: '#0C291E',
      },
      error: {
        main: '#B42318',
      },
      info: {
        main: '#0E5A8A',
      },
      divider: isBotanical ? '#DDD8C8' : '#E5E0D5',
    },
    shape: {
      borderRadius: 4,
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
      h4: {
        fontFamily: '"Outfit", system-ui, sans-serif',
        fontWeight: 700,
      },
      h5: {
        fontFamily: '"Outfit", system-ui, sans-serif',
        fontWeight: 700,
      },
      h6: {
        fontFamily: '"Outfit", system-ui, sans-serif',
        fontWeight: 700,
      },
      button: {
        fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        fontWeight: 700,
        textTransform: 'none',
      },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          rounded: {
            borderRadius: isBotanical ? 18 : 16,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            minHeight: 48,
            borderRadius: isBotanical ? 14 : 12,
            fontSize: '0.875rem',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 48,
            minHeight: 48,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: '#FFFFFF',
            borderRadius: isBotanical ? 14 : 12,
            minHeight: 48,
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundColor: isBotanical ? '#F7F4EA' : '#FAF8F2',
            color: isBotanical ? '#102A20' : '#0C291E',
            borderBottom: `1px solid ${isBotanical ? '#DDD8C8' : '#E5E0D5'}`,
          },
        },
      },
    },
  });
}
