export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
  description?: string;
  parents?: string[];
}

export interface DriveListResponse {
  files: DriveFileItem[];
  nextPageToken?: string;
}

export class DriveAuthError extends Error {
  constructor(message = 'Session Google Drive expirée.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

export const FOLDER_MIME = 'application/vnd.google-apps.folder';
export const DOC_MIME = 'application/vnd.google-apps.document';
export const SHEET_MIME = 'application/vnd.google-apps.spreadsheet';
export const SLIDE_MIME = 'application/vnd.google-apps.presentation';

function escapeDriveQuery(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function listDriveFiles(
  accessToken: string,
  options: {
    folderId?: string | null;
    searchQuery?: string;
    category?: 'all' | 'folders' | 'docs' | 'slides' | 'sheets' | 'pdf';
    pageSize?: number;
  } = {}
): Promise<DriveFileItem[]> {
  const { folderId, searchQuery, category = 'all', pageSize = 60 } = options;

  const clauses: string[] = ['trashed = false'];

  if (searchQuery && searchQuery.trim().length > 0) {
    clauses.push(`name contains '${escapeDriveQuery(searchQuery.trim())}'`);
  } else if (folderId) {
    clauses.push(`'${escapeDriveQuery(folderId)}' in parents`);
  } else if (folderId === null) {
    clauses.push(`'root' in parents`);
  }

  if (category === 'folders') {
    clauses.push(`mimeType = '${FOLDER_MIME}'`);
  } else if (category === 'docs') {
    clauses.push(`(mimeType = '${DOC_MIME}' or mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' or mimeType = 'text/plain' or mimeType = 'text/markdown')`);
  } else if (category === 'slides') {
    clauses.push(`(mimeType = '${SLIDE_MIME}' or mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation')`);
  } else if (category === 'sheets') {
    clauses.push(`(mimeType = '${SHEET_MIME}' or mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' or mimeType = 'text/csv')`);
  } else if (category === 'pdf') {
    clauses.push(`mimeType = 'application/pdf'`);
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: String(pageSize),
    orderBy: 'folder,modifiedTime desc',
    fields: 'files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink,description,parents)',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401 || res.status === 403) {
    throw new DriveAuthError('Accès Google Drive expiré ou insuffisant. Veuillez vous reconnecter.');
  }

  if (!res.ok) {
    throw new Error(`Erreur Google Drive (${res.status}).`);
  }

  const data = (await res.json()) as DriveListResponse;
  return data.files ?? [];
}

export async function fetchDriveFilePreview(
  accessToken: string,
  file: DriveFileItem
): Promise<{ text: string; kind: 'text' | 'unsupported' }> {
  let url: string | null = null;

  if (file.mimeType === DOC_MIME) {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/plain`;
  } else if (file.mimeType === SHEET_MIME) {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/csv`;
  } else if (file.mimeType === SLIDE_MIME) {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/plain`;
  } else if (
    file.mimeType.startsWith('text/') ||
    file.mimeType === 'application/json'
  ) {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`;
  }

  if (!url) {
    return {
      text: '',
      kind: 'unsupported',
    };
  }

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401 || res.status === 403) {
    throw new DriveAuthError('Session expirée pendant la lecture du document.');
  }

  if (!res.ok) {
    return {
      text: '',
      kind: 'unsupported',
    };
  }

  const rawText = await res.text();
  return {
    text: rawText.slice(0, 18000),
    kind: 'text',
  };
}

export function getFileCategoryLabel(mimeType: string): string {
  if (mimeType === FOLDER_MIME) return 'Dossier';
  if (mimeType === DOC_MIME) return 'Google Doc';
  if (mimeType === SHEET_MIME) return 'Google Sheet';
  if (mimeType === SLIDE_MIME) return 'Google Slides';
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('text/')) return 'Texte';
  if (mimeType.includes('wordprocessingml')) return 'Word';
  if (mimeType.includes('spreadsheetml')) return 'Excel';
  if (mimeType.includes('presentationml')) return 'PowerPoint';
  return 'Fichier';
}

export function formatFileSize(bytesStr?: string): string {
  if (!bytesStr) return '';
  const bytes = Number(bytesStr);
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export function formatModifiedDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
