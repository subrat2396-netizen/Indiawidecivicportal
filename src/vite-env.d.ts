/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_MOCK_SERVICES?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_WS_URL?: string;
  readonly VITE_MAP_TILE_SERVER?: string;
  readonly VITE_MAX_UPLOAD_SIZE_MB?: string;
  readonly VITE_DEFAULT_COUNTRY?: string;
  readonly VITE_DEFAULT_CITY?: string;
  readonly VITE_DEFAULT_STATE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
