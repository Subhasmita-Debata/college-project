import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

app.get("/colleges", async (req, res) => {
  const { data, error } = await supabase
    .from("colleges")
    .select("*");

  if (error) return res.status(500).json(error);

  res.json(data);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});