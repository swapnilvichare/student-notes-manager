import { useEffect, useState } from "react";
import Login from "./Login";
import Register from "./Register";


import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  Grid,
  IconButton,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [showRegister, setShowRegister] = useState(false);

  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [tag, setTag] = useState("General");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;

    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL}/notes`, {
      headers: { Authorization: token },
    })
      .then((res) => res.json())
      .then((data) => setNotes(data))
      .finally(() => setLoading(false));
  }, [token]);

  const addNote = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    await fetch(`${import.meta.env.VITE_API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ text, tag }),
    });

    const res = await fetch(`${import.meta.env.VITE_API_URL}/notes`, {
      headers: { Authorization: token },
    });
    setNotes(await res.json());
    setText("");
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  if (!token) {
    return showRegister ? (
      <Register setShowRegister={setShowRegister} />
    ) : (
      <Login setToken={setToken} setShowRegister={setShowRegister} />
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", background: "#0f172a", p: 4 }}>
      <Box sx={{ maxWidth: 900, mx: "auto" }}>
        <Box display="flex" justifyContent="space-between" mb={3}>
          <Typography variant="h4" color="white" fontWeight="bold">
            Student Notes
          </Typography>
          <Button color="error" variant="outlined" onClick={logout}>
            Logout
          </Button>
        </Box>

        {/* ADD NOTE */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <form onSubmit={addNote}>
              <TextField
                fullWidth
                label="Enter note"
                value={text}
                onChange={(e) => setText(e.target.value)}
                sx={{ mb: 2 }}
              />

              <Select
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                fullWidth
                sx={{ mb: 2 }}
              >
                <MenuItem value="General">General</MenuItem>
                <MenuItem value="Study">Study</MenuItem>
                <MenuItem value="Exam">Exam</MenuItem>
                <MenuItem value="Personal">Personal</MenuItem>
              </Select>

              <Button
                fullWidth
                type="submit"
                variant="contained"
                sx={{
                  py: 1.3,
                  fontWeight: 600,
                  background:
                    "linear-gradient(90deg, #2563eb, #1d4ed8)",
                }}
              >
                Add Note
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* NOTES LIST */}
        {loading ? (
          <Typography color="white">Loading notes...</Typography>
        ) : notes.length === 0 ? (
          <Typography color="gray" align="center">
            No notes yet ✨
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {notes.map((note) => (
              <Grid item xs={12} md={6} key={note.id}>
                <Card sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography fontWeight="bold">
                      {note.text}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      Tag: {note.tag} <br />
                      {new Date(note.created_at).toLocaleString()}
                    </Typography>

                    <Box mt={2}>
                      <IconButton
                        onClick={async () => {
                          const newText = prompt(
                            "Edit note",
                            note.text
                          );
                          if (!newText) return;

                          await fetch(
                            `${import.meta.env.VITE_API_URL}/notes/${note.id}`,
                            {
                              method: "PUT",
                              headers: {
                                "Content-Type": "application/json",
                                Authorization: token,
                              },
                              body: JSON.stringify({ text: newText }),
                            }
                          );

                          setNotes(
                            notes.map((n) =>
                              n.id === note.id
                                ? { ...n, text: newText }
                                : n
                            )
                          );
                        }}
                      >
                        <EditIcon />
                      </IconButton>

                      <IconButton
                        color="error"
                        onClick={async () => {
                          if (
                            !window.confirm(
                              "Delete this note?"
                            )
                          )
                            return;

                          await fetch(
                            `${import.meta.env.VITE_API_URL}/notes/${note.id}`,
                            {
                              method: "DELETE",
                              headers: {
                                Authorization: token,
                              },
                            }
                          );

                          setNotes(
                            notes.filter(
                              (n) => n.id !== note.id
                            )
                          );
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Box>
  );
}

export default App;
