'use server';

import { db } from '@/lib/db';

export async function getMaps() {
  let maps = await db.map.findMany();
  
  if (maps.length === 0) {
    // Auto seed for dev
    await db.map.create({
      data: { name: 'dust2', radarUrl: '/assets/dust2-radar.webp' }
    });
    // mirage map is optional
    maps = await db.map.findMany();
  }
  
  return maps;
}

export async function getMapByName(name: string) {
  return await db.map.findUnique({
    where: { name },
    include: { 
      targets: {
        include: { lineups: true }
      } 
    }
  });
}
