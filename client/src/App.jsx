import React from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import { Homepage, Login } from "./components/pages";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#7c3aed", // purple
    },
    background: {
      default: "#222121",
      paper: "#2a2a2a",
    },
    text: {
      primary: "#ffffff",
      secondary: "#e9d5ff", // light purple
    },
  },
  typography: {
    fontFamily: '"Poppins", sans-serif',
    button: {
      fontFamily: '"Poppins", sans-serif',
      fontWeight: 500,
    },
  },
  components: {
    MuiSlider: {
      styleOverrides: {
        markLabel: {
          color: "#e9d5ff !important", // light purple labels
          fontSize: "12px",
          fontWeight: 500,
          fontFamily: '"Poppins", sans-serif',
        },
        rail: {
          backgroundColor: "#6b21a8 !important", // dark purple rail
          opacity: 0.4,
        },
        track: {
          backgroundColor: "#7c3aed !important", // bright purple track
        },
        thumb: {
          backgroundColor: "#ffffff",
          boxShadow: "0 0 12px rgba(124, 58, 237, 0.6)",
        },
      },
    },
  },
});

function App() {
  const [user, setUser] = React.useState({
    name: "",
  });

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <div>
        {user.name !== "" ? (
          <Homepage user={user} />
        ) : (
          <Login setUser={setUser} />
        )}
      </div>
    </ThemeProvider>
  );
}

export default App;
