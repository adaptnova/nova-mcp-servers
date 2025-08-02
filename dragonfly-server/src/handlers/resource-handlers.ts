/**
 * Resource Handlers
 * This file contains handlers for MCP resource requests.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  ReadResourceRequestSchema,
  ListResourcesRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import DragonflyClientService from "../services/dragonfly-client.js";
import LoggingService from "../services/logging-service.js";

/**
 * Set up resource handlers for DragonflyDB
 */
export function setupResourceHandlers(server: Server): void {
  const dragonflyService = DragonflyClientService.getInstance();
  const logger = LoggingService.getInstance();

  // Register resource definitions
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    logger.debug("Handling ListResourcesRequest");
    
    return {
      resources: [
        {
          uri: "dragonfly://info",
          description: "DragonflyDB Server Information",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://keys",
          description: "List of DragonflyDB Keys",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://keys/{pattern}",
          description: "List of DragonflyDB Keys matching a pattern",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://key/{key}",
          description: "Value of a specific DragonflyDB key",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://streams",
          description: "List of DragonflyDB Streams",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://streams/{stream}",
          description: "Information about a specific DragonflyDB stream",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://streams/{stream}/messages",
          description: "Recent messages from a specific DragonflyDB stream",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://vector/indexes",
          description: "List of Vector Indexes",
          contentType: "application/json"
        },
        {
          uri: "dragonfly://vector/indexes/{index}",
          description: "Information about a specific Vector Index",
          contentType: "application/json"
        }
      ]
    };
  });

  // Handle resource requests
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    logger.debug("Handling ReadResourceRequest", { uri: request.params.uri });
    
    try {
      // Check if DragonflyDB is connected
      if (!dragonflyService.isClientConnected()) {
        throw new McpError(
          ErrorCode.InternalError,
          "DragonflyDB connection not available"
        );
      }

      const client = dragonflyService.getClient();
      const vectorClient = dragonflyService.getVectorClient();
      const uri = request.params.uri;

      // Handle different resource URIs
      if (uri === "dragonfly://info") {
        // Get server information
        try {
          const info = await client.info();
          return {
            content: [
              {
                type: "text",
                text: info
              }
            ]
          };
        } catch (error) {
          logger.error("Error getting server info", { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error getting server info: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri === "dragonfly://keys") {
        // List all keys
        try {
          const keys = await client.keys("*");
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(keys, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error("Error listing keys", { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error listing keys: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri.startsWith("dragonfly://keys/")) {
        // List keys matching a pattern
        const pattern = uri.substring("dragonfly://keys/".length);
        try {
          const keys = await client.keys(pattern);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(keys, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error(`Error listing keys with pattern: ${pattern}`, { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error listing keys: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri.startsWith("dragonfly://key/")) {
        // Get value of a specific key
        const key = uri.substring("dragonfly://key/".length);
        try {
          const type = await client.type(key);
          let value;
          
          switch (type) {
            case "string":
              value = await client.get(key);
              break;
            case "list":
              value = await client.lrange(key, 0, -1);
              break;
            case "set":
              value = await client.smembers(key);
              break;
            case "zset":
              value = await client.zrange(key, 0, -1, "WITHSCORES");
              break;
            case "hash":
              value = await client.hgetall(key);
              break;
            case "stream":
              value = await client.xrange(key, "-", "+", "COUNT", 10);
              break;
            default:
              value = null;
          }
          
          // Try to parse as JSON if it's a string
          if (type === "string" && value) {
            try {
              const jsonValue = JSON.parse(value);
              return {
                content: [
                  {
                    type: "text",
                    text: JSON.stringify({
                      key,
                      type,
                      value: jsonValue
                    }, null, 2)
                  }
                ]
              };
            } catch {
              // Not JSON, return as is
            }
          }
          
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  key,
                  type,
                  value
                }, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error(`Error getting key: ${key}`, { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error getting key: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri === "dragonfly://streams") {
        // List all streams
        try {
          const keys = await client.keys("*");
          const streams = [];
          
          for (const key of keys) {
            const type = await client.type(key);
            if (type === "stream") {
              streams.push(key);
            }
          }
          
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(streams, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error("Error listing streams", { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error listing streams: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri.startsWith("dragonfly://streams/") && !uri.endsWith("/messages")) {
        // Get information about a specific stream
        const stream = uri.substring("dragonfly://streams/".length);
        try {
          const info = await client.xinfo("STREAM", stream);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(info, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error(`Error getting stream info: ${stream}`, { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error getting stream info: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri.startsWith("dragonfly://streams/") && uri.endsWith("/messages")) {
        // Get recent messages from a specific stream
        const stream = uri.substring("dragonfly://streams/".length, uri.length - "/messages".length);
        try {
          const messages = await client.xrange(stream, "-", "+", "COUNT", 10);
          
          // Format messages
          const formattedMessages = messages.map(msg => {
            const [id, fields] = msg;
            const messageObj: Record<string, string> = {};
            
            // Convert array of field-value pairs to object
            for (let i = 0; i < fields.length; i += 2) {
              messageObj[fields[i]] = fields[i + 1];
            }
            
            return {
              id,
              data: messageObj
            };
          });
          
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(formattedMessages, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error(`Error getting stream messages: ${stream}`, { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error getting stream messages: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri === "dragonfly://vector/indexes") {
        // List all vector indexes
        try {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }
          
          // Use FT._LIST to get all indexes
          const indexes = await vectorClient.call("FT._LIST");
          
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(indexes, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error("Error listing vector indexes", { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error listing vector indexes: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else if (uri.startsWith("dragonfly://vector/indexes/")) {
        // Get information about a specific vector index
        const index = uri.substring("dragonfly://vector/indexes/".length);
        try {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }
          
          // Use FT.INFO to get index information
          const info = await vectorClient.call("FT.INFO", index) as any[];
          
          // Format the info response
          const formattedInfo = {};
          for (let i = 0; i < info.length; i += 2) {
            formattedInfo[info[i]] = info[i + 1];
          }
          
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(formattedInfo, null, 2)
              }
            ]
          };
        } catch (error) {
          logger.error(`Error getting vector index info: ${index}`, { 
            error: error instanceof Error ? error.message : String(error)
          });
          throw new McpError(
            ErrorCode.InternalError,
            `Error getting vector index info: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      } else {
        throw new McpError(
          ErrorCode.InvalidRequest,
          `Resource not found: ${uri}`
        );
      }
    } catch (error) {
      logger.error(`Error handling resource request: ${request.params.uri}`, { 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      
      if (error instanceof McpError) {
        throw error;
      }
      
      throw new McpError(
        ErrorCode.InternalError,
        `Error handling resource request: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  });
}