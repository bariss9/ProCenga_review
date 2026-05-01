import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase Lazy Initialization
let supabaseClient: any = null;

function getSupabase() {
  if (!supabaseClient) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    if (url && key) {
      supabaseClient = createClient(url, key);
      console.log("Supabase client initialized");
    }
  }
  return supabaseClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Data Store (Used if Supabase is not configured)
  let detections: any[] = [];
  
  // Background Simulator
  setInterval(async () => {
    // Basic Istanbul bounding box for simulation
    const lat = 41.0 + Math.random() * 0.05;
    const lng = 28.9 + Math.random() * 0.1;
    
    const detection = {
      animal_id: `${Math.random() > 0.5 ? 'Cat' : 'Dog'}-${Math.floor(Math.random() * 100)}`,
      type: Math.random() > 0.3 ? "cat" : "dog",
      timestamp: new Date().toISOString(),
      location: { lat, lng },
      confidence: 0.8 + Math.random() * 0.2
    };
    
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { error } = await supabase.from('detections').insert([detection]);
        if (error) console.error("Supabase persistent error:", error);
      } catch (e) {
        console.error("Supabase simulation error:", e);
      }
    } else {
      detections.push({ ...detection, id: Math.random().toString(36).substr(2, 9) });
      if (detections.length > 500) detections.shift();
    }
  }, 5000);
  
  // API Routes
  app.get("/api/detections", async (req, res) => {
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('detections')
          .select('*')
          .order('timestamp', { ascending: false })
          .limit(100);
        
        if (error) throw error;
        return res.json(data);
      } catch (error) {
        console.error("Supabase Fetch Error:", error);
        return res.status(500).json({ error: "Database fetch failed" });
      }
    }
    res.json(detections);
  });

  app.post("/api/detections", async (req, res) => {
    const detection = {
      ...req.body,
      timestamp: new Date().toISOString()
    };
    
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('detections')
          .insert([detection])
          .select()
          .single();
        
        if (error) throw error;
        return res.status(201).json(data);
      } catch (error) {
        console.error("Supabase Write Error:", error);
        return res.status(500).json({ error: "Database write failed" });
      }
    }

    const mockDetection = { ...detection, id: Math.random().toString(36).substr(2, 9) };
    detections.push(mockDetection);
    if (detections.length > 1000) detections.shift();
    res.status(201).json(mockDetection);
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
