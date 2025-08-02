/**
 * Logging Service
 * This service provides logging functionality for the DragonflyDB MCP server.
 */

import fs from 'fs';
import path from 'path';

/**
 * Log levels
 */
export const LogLevel = {
  DEBUG: 'debug',
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error'
};

/**
 * Logger configuration
 */
export interface LoggerConfig {
  logDir: string;
  logFile: string;
  logLevel: string;
  maxLogSize: number;
  maxLogFiles: number;
}

/**
 * Logging service
 */
class LoggingService {
  private static instance: LoggingService;
  private config: LoggerConfig;
  private logStream: fs.WriteStream | null = null;
  private currentLogSize: number = 0;
  private currentLogIndex: number = 0;

  /**
   * Private constructor (singleton pattern)
   */
  private constructor() {
    this.config = {
      logDir: path.join(process.cwd(), 'logs'),
      logFile: 'dragonfly-mcp-server.log',
      logLevel: LogLevel.INFO,
      maxLogSize: 10 * 1024 * 1024, // 10 MB
      maxLogFiles: 5
    };
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): LoggingService {
    if (!LoggingService.instance) {
      LoggingService.instance = new LoggingService();
    }
    return LoggingService.instance;
  }

  /**
   * Configure the logger
   */
  public configure(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config };
    this.initLogDir();
    this.initLogStream();
  }

  /**
   * Initialize log directory
   */
  private initLogDir(): void {
    if (!fs.existsSync(this.config.logDir)) {
      fs.mkdirSync(this.config.logDir, { recursive: true });
    }
  }

  /**
   * Initialize log stream
   */
  private initLogStream(): void {
    if (this.logStream) {
      this.logStream.end();
    }

    const logPath = path.join(this.config.logDir, this.config.logFile);
    
    // Check if log file exists and get its size
    if (fs.existsSync(logPath)) {
      const stats = fs.statSync(logPath);
      this.currentLogSize = stats.size;
    } else {
      this.currentLogSize = 0;
    }

    this.logStream = fs.createWriteStream(logPath, { flags: 'a' });
    this.logStream.on('error', (err) => {
      console.error(`Error writing to log file: ${err.message}`);
    });
  }

  /**
   * Rotate log file if needed
   */
  private rotateLogIfNeeded(): void {
    if (this.currentLogSize >= this.config.maxLogSize) {
      if (this.logStream) {
        this.logStream.end();
      }

      const logPath = path.join(this.config.logDir, this.config.logFile);
      const rotatedLogPath = path.join(
        this.config.logDir,
        `${this.config.logFile}.${this.currentLogIndex}`
      );

      // Remove oldest log file if we've reached max files
      const oldestLogPath = path.join(
        this.config.logDir,
        `${this.config.logFile}.${(this.currentLogIndex + 1) % this.config.maxLogFiles}`
      );
      if (fs.existsSync(oldestLogPath)) {
        fs.unlinkSync(oldestLogPath);
      }

      // Rename current log to rotated log
      if (fs.existsSync(logPath)) {
        fs.renameSync(logPath, rotatedLogPath);
      }

      // Increment log index
      this.currentLogIndex = (this.currentLogIndex + 1) % this.config.maxLogFiles;

      // Create new log stream
      this.initLogStream();
    }
  }

  /**
   * Write log entry
   */
  private writeLog(level: string, message: string, meta?: any): void {
    if (!this.logStream) {
      this.initLogStream();
    }

    this.rotateLogIfNeeded();

    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    const logEntry = `${timestamp} [${level.toUpperCase()}] ${message}${metaStr}\n`;

    if (this.logStream) {
      this.logStream.write(logEntry);
      this.currentLogSize += Buffer.byteLength(logEntry);
    }
  }

  /**
   * Log debug message
   */
  public debug(message: string, meta?: any): void {
    if (this.config.logLevel === LogLevel.DEBUG) {
      this.writeLog(LogLevel.DEBUG, message, meta);
    }
  }

  /**
   * Log info message
   */
  public info(message: string, meta?: any): void {
    if (
      this.config.logLevel === LogLevel.DEBUG ||
      this.config.logLevel === LogLevel.INFO
    ) {
      this.writeLog(LogLevel.INFO, message, meta);
    }
  }

  /**
   * Log warning message
   */
  public warn(message: string, meta?: any): void {
    if (
      this.config.logLevel === LogLevel.DEBUG ||
      this.config.logLevel === LogLevel.INFO ||
      this.config.logLevel === LogLevel.WARN
    ) {
      this.writeLog(LogLevel.WARN, message, meta);
    }
  }

  /**
   * Log error message
   */
  public error(message: string, meta?: any): void {
    this.writeLog(LogLevel.ERROR, message, meta);
  }

  /**
   * Close log stream
   */
  public close(): void {
    if (this.logStream) {
      this.logStream.end();
      this.logStream = null;
    }
  }
}

export default LoggingService;