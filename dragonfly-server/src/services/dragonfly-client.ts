/**
 * DragonflyDB Client Service
 * This service provides a client for interacting with DragonflyDB.
 */

import * as IORedis from 'ioredis';
import LoggingService from './logging-service.js';
import { DRAGONFLY_CONFIG } from '../config/dragonfly.js';

/**
 * DragonflyDB Client Service
 */
class DragonflyClientService {
  private static instance: DragonflyClientService;
  private client: IORedis.Redis | null = null;
  private vectorClient: IORedis.Redis | null = null;
  private logger: LoggingService;
  private connected: boolean = false;
  private vectorConnected: boolean = false;

  /**
   * Private constructor (singleton pattern)
   */
  private constructor() {
    this.logger = LoggingService.getInstance();
    this.init();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): DragonflyClientService {
    if (!DragonflyClientService.instance) {
      DragonflyClientService.instance = new DragonflyClientService();
    }
    return DragonflyClientService.instance;
  }

  /**
   * Initialize DragonflyDB client
   */
  private init(): void {
    try {
      this.logger.info("Initializing DragonflyDB client");
      
      // Create main client
      this.client = new IORedis.Redis({
        host: DRAGONFLY_CONFIG.connection.host,
        port: DRAGONFLY_CONFIG.connection.port,
        password: DRAGONFLY_CONFIG.connection.password,
        db: DRAGONFLY_CONFIG.connection.db,
        retryStrategy: DRAGONFLY_CONFIG.connection.retryStrategy,
        connectTimeout: DRAGONFLY_CONFIG.connection.connectTimeout,
        maxRetriesPerRequest: DRAGONFLY_CONFIG.connection.maxRetriesPerRequest
      });
      
      // Create vector client
      this.vectorClient = new IORedis.Redis({
        host: DRAGONFLY_CONFIG.vector.host,
        port: DRAGONFLY_CONFIG.vector.port,
        password: DRAGONFLY_CONFIG.vector.password,
        db: DRAGONFLY_CONFIG.vector.db,
        retryStrategy: DRAGONFLY_CONFIG.connection.retryStrategy,
        connectTimeout: DRAGONFLY_CONFIG.connection.connectTimeout,
        maxRetriesPerRequest: DRAGONFLY_CONFIG.connection.maxRetriesPerRequest
      });
      
      this.setupEventHandlers();
    } catch (error) {
      this.logger.error("Error initializing DragonflyDB client", { 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }

  /**
   * Set up event handlers for Redis clients
   */
  private setupEventHandlers(): void {
    if (!this.client || !this.vectorClient) {
      return;
    }

    // Main client events
    this.client.on('connect', () => {
      this.logger.info("DragonflyDB client connected");
      this.connected = true;
    });

    this.client.on('error', (err) => {
      this.logger.error("DragonflyDB client error", { error: err.message });
      this.connected = false;
    });

    this.client.on('close', () => {
      this.logger.info("DragonflyDB client connection closed");
      this.connected = false;
    });

    this.client.on('reconnecting', () => {
      this.logger.info("DragonflyDB client reconnecting");
    });

    // Vector client events
    this.vectorClient.on('connect', () => {
      this.logger.info("DragonflyDB vector client connected");
      this.vectorConnected = true;
    });

    this.vectorClient.on('error', (err) => {
      this.logger.error("DragonflyDB vector client error", { error: err.message });
      this.vectorConnected = false;
    });

    this.vectorClient.on('close', () => {
      this.logger.info("DragonflyDB vector client connection closed");
      this.vectorConnected = false;
    });

    this.vectorClient.on('reconnecting', () => {
      this.logger.info("DragonflyDB vector client reconnecting");
    });
  }

  /**
   * Check if client is connected
   */
  public isClientConnected(): boolean {
    return this.connected;
  }

  /**
   * Check if vector client is connected
   */
  public isVectorClientConnected(): boolean {
    return this.vectorConnected;
  }

  /**
   * Get Redis client
   */
  public getClient(): IORedis.Redis {
    if (!this.client) {
      throw new Error("DragonflyDB client not initialized");
    }
    return this.client;
  }

  /**
   * Get vector client
   */
  public getVectorClient(): IORedis.Redis {
    if (!this.vectorClient) {
      throw new Error("DragonflyDB vector client not initialized");
    }
    return this.vectorClient;
  }

  /**
   * Create a key with prefix
   */
  public createKey(parts: string[]): string {
    return DRAGONFLY_CONFIG.keys.prefix + parts.join(DRAGONFLY_CONFIG.keys.separator);
  }

  /**
   * Clean up resources
   */
  public async cleanup(): Promise<void> {
    this.logger.info("Cleaning up DragonflyDB client resources");
    
    try {
      // Disconnect main client
      if (this.client) {
        try {
          this.logger.debug("Disconnecting main client");
          await this.client.quit();
        } catch (error) {
          this.logger.error("Error disconnecting main client", { 
            error: error instanceof Error ? error.message : String(error)
          });
        }
      }
      
      // Disconnect vector client
      if (this.vectorClient) {
        try {
          this.logger.debug("Disconnecting vector client");
          await this.vectorClient.quit();
        } catch (error) {
          this.logger.error("Error disconnecting vector client", { 
            error: error instanceof Error ? error.message : String(error)
          });
        }
      }
      
      this.connected = false;
      this.vectorConnected = false;
      this.logger.info("DragonflyDB client resources cleaned up");
    } catch (error) {
      this.logger.error("Error cleaning up DragonflyDB client resources", { 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
    }
  }
}

export default DragonflyClientService;