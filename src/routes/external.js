import { Router } from 'express';
import axios from 'axios';
import NodeCache from 'node-cache';

const router = Router();
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// GET /api/weather?city=London
router.get('/weather', async (req, res) => {
  const city = (req.query.city || '').toString().trim();
  if (!city) return res.status(400).json({ error: 'city is required' });
  const key = `weather:${city.toLowerCase()}`;

  const cached = cache.get(key);
  if (cached) return res.json({ data: cached, cached: true });

  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) {
    return res.status(501).json({ error: 'Weather API not configured' });
  }

  try {
    const url = 'https://api.openweathermap.org/data/2.5/weather';
    const resp = await axios.get(url, { params: { q: city, appid: apiKey, units: 'metric' } });
    const data = {
      city: resp.data.name,
      tempC: resp.data.main?.temp,
      conditions: resp.data.weather?.[0]?.description || 'n/a',
    };
    cache.set(key, data);
    return res.json({ data, cached: false });
  } catch (err) {
    return res.status(502).json({ error: 'Upstream weather API failed' });
  }
});

export default router;
