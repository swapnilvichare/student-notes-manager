import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from "@mui/material";

function Login({ setToken, setShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const res = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.error);

    localStorage.setItem("token", data.token);
    setToken(data.token);
  };

  return (
    <Box
  sx={{
    minHeight: "100vh",
    width: "100vw",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background:
      "linear-gradient(135deg, #020617, #0f172a, #020617)",
  }}
>

      <Card
  sx={{
    width: 420,
    borderRadius: 4,
    backgroundColor: "#ffffff",
    boxShadow: "0 25px 60px rgba(0,0,0,0.45)",
  }}
>

        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h5"
            align="center"
            fontWeight="bold"
            gutterBottom
          >
            Student Notes Login
          </Typography>

          <Typography
            align="center"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Welcome back 👋
          </Typography>

          <TextField
            fullWidth
            label="Email"
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
  fullWidth
  variant="contained"
  onClick={login}   // ✅ THIS WAS MISSING
  sx={{
    mt: 3,
    py: 1.3,
    fontWeight: 600,
    borderRadius: 2,
    background: "linear-gradient(90deg, #2563eb, #1d4ed8)",
    textTransform: "none",
    fontSize: "1rem",
    "&:hover": {
      background: "linear-gradient(90deg, #1d4ed8, #1e40af)",
    },
  }}
>
  Login
</Button>



          <Typography align="center" sx={{ mt: 3 }}>
            New user?{" "}
            <Button
              variant="text"
              onClick={() => setShowRegister(true)}
            >
              Create Account
            </Button>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Login;
