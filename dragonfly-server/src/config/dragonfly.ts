/**
 * DragonflyDB configuration
 * This file contains the configuration for the DragonflyDB connection.
 */

export const DRAGONFLY_CONFIG = {
  // Connection options
  connection: {
    host: '127.0.0.1',
    port: 18000,
    password: 'dragonfly-password-f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2',
    db: 0,
    retryStrategy: (times: number) => Math.min(times * 50, 2000),
    connectTimeout: 10000,
    maxRetriesPerRequest: 3
  },
  
  // Vector database configuration
  vector: {
    host: '127.0.0.1',
    port: 18000,
    password: 'dragonfly-password-f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2',
    db: 0
  },
  
  // Default key configuration
  keys: {
    prefix: 'dragonfly:',
    separator: ':',
    defaultExpiry: 86400 // 1 day in seconds
  },
  
  // Default stream configuration
  streams: {
    maxLen: 1000,
    trimStrategy: 'MAXLEN',
    consumerGroupPrefix: 'dragonfly-cg'
  },
  
  // Default vector configuration
  vectors: {
    dimensions: 1536,
    distanceMetric: 'COSINE',
    indexType: 'HNSW',
    M: 16,
    efConstruction: 200,
    efRuntime: 10
  }
};