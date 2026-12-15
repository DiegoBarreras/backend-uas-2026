/**
 * Convierte un tamaño en bytes a una representacion legible (B, KB, MB, GB, TB).
 */
export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const k = 1024;
  const units: readonly string[] = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  const value = parseFloat((bytes / Math.pow(k, index)).toFixed(2));
  return `${value} ${units[index]}`;
}

/**
 * Formatea el modo numerico POSIX de un archivo en notacion octal de 3 digitos (ej. 755, 644).
 */
export function formatPermissions(mode: number): string {
  return (mode & 0o777).toString(8).padStart(3, '0');
}
