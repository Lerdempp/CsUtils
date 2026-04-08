'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function uploadVideo(formData: FormData) {
  const file = formData.get('file') as File;
  if (!file) throw new Error("No file uploaded");

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const uploadDir = join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadDir, { recursive: true });

  const path = join(uploadDir, filename);
  await writeFile(path, buffer);

  return `/uploads/${filename}`;
}

export async function createUtility(data: {
  title: string;
  description: string;
  videoUrl: string;
  type: string;
  technique: string;
  targetX: number;
  targetY: number;
  standX: number;
  standY: number;
  mapId: string;
}) {
  await db.target.create({
    data: {
      mapId: data.mapId,
      title: data.title,
      type: data.type,
      positionX: data.targetX,
      positionY: data.targetY,
      lineups: {
        create: {
          videoUrl: data.videoUrl,
          technique: data.technique,
          standX: data.standX,
          standY: data.standY,
          description: data.description,
        }
      }
    }
  });

  const map = await db.map.findUnique({ where: { id: data.mapId } });
  if (map) {
    revalidatePath(`/maps/${map.name}`);
  }
}

export async function createLineupForTarget(data: {
  targetId: string;
  videoUrl: string;
  technique: string;
  standX: number;
  standY: number;
  description: string;
  mapId: string;
}) {
  await db.lineup.create({
    data: {
      targetId: data.targetId,
      videoUrl: data.videoUrl,
      technique: data.technique,
      standX: data.standX,
      standY: data.standY,
      description: data.description,
    }
  });

  const map = await db.map.findUnique({ where: { id: data.mapId } });
  if (map) {
    revalidatePath(`/maps/${map.name}`);
  }
}

export async function deleteLineup(lineupId: string, mapId: string) {
  const lineup = await db.lineup.findUnique({
    where: { id: lineupId },
    select: { targetId: true }
  });

  if (!lineup) return;

  await db.lineup.delete({
    where: { id: lineupId }
  });

  const remainingLineups = await db.lineup.count({
    where: { targetId: lineup.targetId }
  });

  if (remainingLineups === 0) {
    await db.target.delete({
      where: { id: lineup.targetId }
    });
  }

  const map = await db.map.findUnique({ where: { id: mapId } });
  if (map) {
    revalidatePath(`/maps/${map.name}`);
  }
}
