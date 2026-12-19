"use client";

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  typography: {
    fontFamily: 'var(--font-inter), "Inter", Arial, sans-serif',
    fontWeightRegular: 400,
  },
  components: {
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 5,
          padding: 0,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          paddingTop: 40,
        },
      },
      defaultProps: {
        fontWeight: 700,
      },
    },
    // MuiTypography: {
    //   styleOverrides: {
    //     fontFamily: "revert-layer",
    //   },
    // },

    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          textTransform: "none",
        },
        contained: {
          textTransform: "none",
        },
        outlined: {
          textTransform: "none",
        },
        text: {
          textTransform: "none",
        },
      },
    },
  },

  palette: {
    mode: "light",
    primary: {
      main: "#007f63",
      light: "#009b77",
      dark: "#006b53",
      contrastText: "#fff",
    },
    secondary: {
      main: "#f2c94c",
      contrastText: "#102a43",
    },
    background: {
      default: "#f5f7fa",
      paper: "#ffffff",
    },
    text: {
      primary: "#263746",
      secondary: "#5b6b7b",
    },
  },
});

export default theme;
