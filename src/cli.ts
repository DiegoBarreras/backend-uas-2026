#!/usr/bin/env node
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import type { IFileInfo, ICliOptions } from './types/file-info.interface.js';
import { formatBytes, formatPermissions } from './utils/formatters.js';

function parseCliArgs(argv: readonly string[]): ICliOptions {
  const userArgs = argv.slice(2);
  let targetPath = '.';
  let showHidden = false;
  let sortBy: ICliOptions['sortBy'] = 'name';

  for (const arg of userArgs) {
    if (arg === '--all' || arg === '-a') {
      showHidden = true;
    } else if (arg.startsWith('--sort=')) {
      const val = arg.split('=')[1];
      if (val === 'name' || val === 'size' || val === 'date') {
        sortBy = val;
      }
    } else if (!arg.startsWith('-')) {
      targetPath = arg;
    }
  }

  return { targetPath, showHidden, sortBy };
}

function sortEntries(entries: IFileInfo[], sortBy: ICliOptions['sortBy']): IFileInfo[] {
  return [...entries].sort((a, b) => {
    if (sortBy === 'size') return b.sizeBytes - a.sizeBytes;
    if (sortBy === 'date') return b.modifiedAt.getTime() - a.modifiedAt.getTime();
    return a.name.localeCompare(b.name);
  });
}

export async function listDirectory(options: ICliOptions): Promise<void> {
  const targetDir = path.resolve(options.targetPath);

  try {
    const rawEntries = await readdir(targetDir);
    const filteredEntries = options.showHidden
      ? rawEntries
      : rawEntries.filter((name) => !name.startsWith('.'));

    // Lectura asincrona concurrente en paralelo con tolerancia a archivos bloqueados o enlaces rotos
    const fileDetails: IFileInfo[] = await Promise.all(
      filteredEntries.map(async (entryName): Promise<IFileInfo> => {
        const fullPath = path.join(targetDir, entryName);
        try {
          const entryStat = await stat(fullPath);
          return {
            name: entryName,
            isDirectory: entryStat.isDirectory(),
            sizeBytes: entryStat.size,
            formattedSize: formatBytes(entryStat.size),
            modifiedAt: entryStat.mtime,
            permissions: formatPermissions(entryStat.mode)
          };
        } catch {
          return {
            name: entryName,
            isDirectory: false,
            sizeBytes: 0,
            formattedSize: 'N/A',
            modifiedAt: new Date(0),
            permissions: 'SIN_ACCESO'
          };
        }
      })
    );

    const sorted = sortEntries(fileDetails, options.sortBy);

    console.log(`\nDirectorio inspeccionado: ${targetDir}`);
    console.table(
      sorted.map((f) => ({
        Tipo: f.isDirectory ? 'DIR' : 'FILE',
        Nombre: f.name,
        Tamaño: f.formattedSize,
        Permisos: f.permissions,
        Modificado: f.modifiedAt.getTime() > 0 ? f.modifiedAt.toISOString() : 'N/A'
      }))
    );
    console.log(`Total de elementos listados: ${sorted.length}\n`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[Error CLI] No se pudo acceder al directorio "${targetDir}": ${message}`);
    process.exit(1);
  }
}

const cliOptions = parseCliArgs(process.argv);
listDirectory(cliOptions).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[Error Fatal CLI]: ${message}`);
  process.exit(1);
});
