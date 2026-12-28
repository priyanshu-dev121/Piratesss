const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:5000/api';

let cachedCsrfToken = '';

export function setCsrfToken(token: string) {
  cachedCsrfToken = token;
}

function getCookie(name: string): string {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
}

export interface ImageAsset {
  secure_url: string;
  public_id: string;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!isFormData && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (isMutation) {
    const token = getCookie('pe_csrf_token') || cachedCsrfToken;
    if (token) headers['X-CSRF-Token'] = token;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data?.message || `Request failed (${res.status})`, data?.errors);
  }
  return data as T;
}

function xhrUpload<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}${path}`, true);
    xhr.withCredentials = true;

    const csrf = getCookie('pe_csrf_token') || cachedCsrfToken;
    if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        data = {};
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data as T);
      } else {
        reject(new ApiError(xhr.status, String(data.message || `Upload failed (${xhr.status})`)));
      }
    };

    xhr.onerror = () => reject(new ApiError(0, 'Network error during upload.'));
    xhr.send(formData);
  });
}

export async function uploadSingleImage(
  file: File,
  category: string,
  label?: string,
  onProgress?: (percent: number) => void
): Promise<ImageAsset> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('category', category);
  if (label) formData.append('label', label);

  const data = await xhrUpload<{ image: ImageAsset }>(
    '/admin/uploads/image',
    formData,
    onProgress
  );
  return { secure_url: data.image.secure_url, public_id: data.image.public_id };
}

export async function replaceCloudinaryImage(
  file: File,
  category: string,
  oldPublicId?: string,
  label?: string,
  onProgress?: (percent: number) => void
): Promise<{ image: ImageAsset; oldDeleted: boolean; note?: string }> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('category', category);
  if (oldPublicId) formData.append('oldPublicId', oldPublicId);
  if (label) formData.append('label', label);

  return xhrUpload<{ image: ImageAsset; oldDeleted: boolean; note?: string }>(
    '/admin/uploads/replace',
    formData,
    onProgress
  );
}

export async function uploadMultipleImages(
  files: File[],
  category: string,
  label?: string,
  onProgress?: (percent: number) => void
): Promise<ImageAsset[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('images', file);
  }
  formData.append('category', category);
  if (label) formData.append('label', label);

  const data = await xhrUpload<{ images: ImageAsset[] }>(
    '/admin/uploads/multiple',
    formData,
    onProgress
  );
  return data.images.map((i) => ({ secure_url: i.secure_url, public_id: i.public_id }));
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  if (!publicId) return;
  await apiRequest(`/admin/uploads/${encodeURIComponent(publicId)}`, {
    method: 'DELETE',
  });
}

export async function uploadGameplayVideo(
  file: File,
  category: string,
  label?: string,
  onProgress?: (percent: number) => void
): Promise<ImageAsset> {
  const formData = new FormData();
  formData.append('video', file);
  formData.append('category', category);
  if (label) formData.append('label', label);

  const data = await xhrUpload<{ video: ImageAsset }>(
    '/admin/uploads/video',
    formData,
    onProgress
  );
  return { secure_url: data.video.secure_url, public_id: data.video.public_id };
}
