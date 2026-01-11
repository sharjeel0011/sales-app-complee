import express from "express";
import "dotenv/config";

const PORT = process.env.PORT || 5001;
const app = express();

app.get("/", (req, res) => {
  res.send("sdfsd");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
