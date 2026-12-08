export type Env = {
  PAINT_ROOMS: DurableObjectNamespace;
  PAINT_ASSETS: R2Bucket;
  PAINT_ALLOWED_ORIGINS: string;
  PAINT_LOCAL_ORIGINS?: string;
  PAINT_RELEASE?: string;
  PAINT_ENABLE_V3?: string;
  PAINT_ENABLE_V3_GENERATIONS?: string;
};
