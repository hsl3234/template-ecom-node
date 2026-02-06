import express from 'express';
import { Location } from '../../models/Location/index.js';

const router = express.Router();

/**
 * @swagger
 * /api/locations:
 *   get:
 *     summary: Получить список активных местоположений (городов)
 *     tags: [Locations]
 *     responses:
 *       200:
 *         description: Список местоположений
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 */
router.get('/', async (req, res) => {
  try {
    const locationModel = new Location();
    const Model = locationModel.getModel();
    const locations = await Model.findActive();

    res.json({
      success: true,
      data: locations,
    });
  } catch (error) {
    console.error('Ошибка при получении местоположений:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении местоположений',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/locations/{code}:
 *   get:
 *     summary: Получить местоположение по коду
 *     tags: [Locations]
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Местоположение
 *       404:
 *         description: Местоположение не найдено
 */
router.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const locationModel = new Location();
    const Model = locationModel.getModel();
    const location = await Model.findByCode(code);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Местоположение не найдено',
      });
    }

    res.json({
      success: true,
      data: location,
    });
  } catch (error) {
    console.error('Ошибка при получении местоположения:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении местоположения',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/locations/detect:
 *   get:
 *     summary: Определить местоположение пользователя по IP
 *     tags: [Locations]
 *     parameters:
 *       - in: query
 *         name: ip
 *         schema:
 *           type: string
 *         description: IP адрес (опционально, если не указан - используется IP клиента)
 *     responses:
 *       200:
 *         description: Определенное местоположение
 *   post:
 *     summary: Определить местоположение пользователя по IP или координатам
 *     tags: [Locations]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *               ip:
 *                 type: string
 *               cityName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Определенное местоположение
 */
router.get('/detect', async (req, res) => {
  try {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = req.headers['x-real-ip'] || 
               (forwarded ? forwarded.split(',')[0].trim() : null) ||
               req.connection?.remoteAddress ||
               req.socket?.remoteAddress ||
               (req.connection?.socket ? req.connection.socket.remoteAddress : null) ||
               '127.0.0.1';
    
    const { ip: queryIp } = req.query;
    const ipToCheck = queryIp || ip;

    const locationModel = new Location();
    const Model = locationModel.getModel();

    let detectedLocation = null;
    try {
      const ipApiResponse = await fetch(`http://ip-api.com/json/${ipToCheck}?lang=ru&fields=status,message,country,regionName,city,lat,lon`);
      const ipData = await ipApiResponse.json();

      if (ipData.status === 'success' && ipData.city) {
        const cityName = ipData.city;
        detectedLocation = await Model.findOne({
          name: { $regex: new RegExp(cityName, 'i') },
          isActive: true,
        });
        if (!detectedLocation && ipData.regionName) {
          const regionLocations = await Model.find({
            region: { $regex: new RegExp(ipData.regionName, 'i') },
            isActive: true,
          });
          if (regionLocations.length > 0) {
            detectedLocation = regionLocations[0];
          }
        }
      }
    } catch (apiError) {
      console.warn('Ошибка при определении местоположения через ip-api.com:', apiError.message);
    }
    if (!detectedLocation) {
      detectedLocation = await Model.findByCode('MSK');
      if (!detectedLocation) {
        const locations = await Model.findActive();
        detectedLocation = locations[0] || null;
      }
    }

    res.json({
      success: true,
      data: detectedLocation,
    });
  } catch (error) {
    console.error('Ошибка при определении местоположения:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при определении местоположения',
      error: error.message,
    });
  }
});

router.post('/detect', async (req, res) => {
  try {
    const { latitude, longitude, ip, cityName } = req.body;
    const locationModel = new Location();
    const Model = locationModel.getModel();

    let location = null;
    if (cityName) {
      location = await Model.findOne({
        name: { $regex: new RegExp(cityName, 'i') },
        isActive: true,
      });
    }
    if (!location && latitude && longitude) {
      const locations = await Model.findActive();
      let minDistance = Infinity;
      for (const loc of locations) {
        if (loc.latitude && loc.longitude) {
          const R = 6371;
          const dLat = (loc.latitude - latitude) * Math.PI / 180;
          const dLon = (loc.longitude - longitude) * Math.PI / 180;
          const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(latitude * Math.PI / 180) * Math.cos(loc.latitude * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          const distance = R * c;

          if (distance < minDistance) {
            minDistance = distance;
            location = loc;
          }
        }
      }
    }
    if (!location && ip) {
      try {
        const ipApiResponse = await fetch(`http://ip-api.com/json/${ip}?lang=ru&fields=status,message,country,regionName,city,lat,lon`);
        const ipData = await ipApiResponse.json();

        if (ipData.status === 'success' && ipData.city) {
          const cityName = ipData.city;
          location = await Model.findOne({
            name: { $regex: new RegExp(cityName, 'i') },
            isActive: true,
          });

          if (!location && ipData.regionName) {
            const regionLocations = await Model.find({
              region: { $regex: new RegExp(ipData.regionName, 'i') },
              isActive: true,
            });
            if (regionLocations.length > 0) {
              location = regionLocations[0];
            }
          }
        }
      } catch (apiError) {
        console.warn('Ошибка при определении местоположения через ip-api.com:', apiError.message);
      }
    }
    if (!location) {
      location = await Model.findByCode('MSK');
      if (!location) {
        const locations = await Model.findActive();
        location = locations[0] || null;
      }
    }

    res.json({
      success: true,
      data: location,
    });
  } catch (error) {
    console.error('Ошибка при определении местоположения:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при определении местоположения',
      error: error.message,
    });
  }
});

export default router;


