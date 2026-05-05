import fs from 'fs';
import path from 'path';

const REGISTRY_PATH = path.join(__dirname, '../../uploads/registry.json');

interface Registry {
  [videoId: string]: string; // videoId → actual filename
}

export const saveVideoMapping = (videoId: string, filename: string) => {
  let registry: Registry = {};
  if (fs.existsSync(REGISTRY_PATH)) {
    registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf-8'));
  }
  registry[videoId] = filename;
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2));
};

export const getVideoFilename = (videoId: string): string | null => {
  if (!fs.existsSync(REGISTRY_PATH)) return null;
  const registry: Registry = JSON.parse(
    fs.readFileSync(REGISTRY_PATH, 'utf-8')
  );
  return registry[videoId] || null;
};