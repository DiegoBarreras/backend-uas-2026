/** Representa los metadatos detallados de un archivo o directorio del sistema */
export interface IFileInfo {
  name: string;
  isDirectory: boolean;
  sizeBytes: number;
  formattedSize: string;
  modifiedAt: Date;
  permissions: string;
}

/** Opciones fuertemente tipadas para la ejecucion del utilitario CLI */
export interface ICliOptions {
  targetPath: string;
  showHidden: boolean;
  sortBy: 'name' | 'size' | 'date';
}
