/**
 * Tool Handlers
 * This file contains handlers for MCP tool requests.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import DragonflyClientService from "../services/dragonfly-client.js";
import LoggingService from "../services/logging-service.js";
import { DRAGONFLY_CONFIG } from "../config/dragonfly.js";

/**
 * Set up tool handlers for DragonflyDB operations
 */
export function setupToolHandlers(server: Server): void {
  const dragonflyService = DragonflyClientService.getInstance();
  const logger = LoggingService.getInstance();

  // Register tool definitions
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    logger.debug("Handling ListToolsRequest");
    
    return {
      tools: [
        // Basic operations
        {
          name: "set",
          description: "Set the value of a DragonflyDB key",
          inputSchema: {
            type: "object",
            properties: {
              key: {
                type: "string",
                description: "DragonflyDB key"
              },
              value: {
                type: "string",
                description: "Value to set"
              },
              expiry: {
                type: "number",
                description: "Expiry time in seconds (optional)"
              }
            },
            required: ["key", "value"]
          }
        },
        {
          name: "get",
          description: "Get the value of a DragonflyDB key",
          inputSchema: {
            type: "object",
            properties: {
              key: {
                type: "string",
                description: "DragonflyDB key"
              }
            },
            required: ["key"]
          }
        },
        {
          name: "delete",
          description: "Delete a DragonflyDB key",
          inputSchema: {
            type: "object",
            properties: {
              key: {
                type: "string",
                description: "DragonflyDB key to delete"
              }
            },
            required: ["key"]
          }
        },
        {
          name: "list",
          description: "Get DragonflyDB keys matching a pattern",
          inputSchema: {
            type: "object",
            properties: {
              pattern: {
                type: "string",
                description: "Pattern to match keys (e.g., user:*, *)"
              }
            },
            required: ["pattern"]
          }
        },
        
        // Stream operations
        {
          name: "stream_publish",
          description: "Publish a message to a DragonflyDB stream",
          inputSchema: {
            type: "object",
            properties: {
              stream: {
                type: "string",
                description: "Stream name"
              },
              message: {
                type: "object",
                description: "Message to publish (key-value pairs)"
              },
              id: {
                type: "string",
                description: "Message ID (optional, defaults to * for auto-generation)"
              }
            },
            required: ["stream", "message"]
          }
        },
        {
          name: "stream_read",
          description: "Read messages from a DragonflyDB stream",
          inputSchema: {
            type: "object",
            properties: {
              stream: {
                type: "string",
                description: "Stream name"
              },
              count: {
                type: "number",
                description: "Maximum number of messages to read"
              },
              id: {
                type: "string",
                description: "Start reading from this ID (optional, defaults to 0 for all messages)"
              }
            },
            required: ["stream"]
          }
        },
        {
          name: "list_streams",
          description: "List all DragonflyDB streams",
          inputSchema: {
            type: "object",
            properties: {
              pattern: {
                type: "string",
                description: "Pattern to match stream names (optional, defaults to *)"
              }
            }
          }
        },
        
        // Vector operations
        {
          name: "vector_create_index",
          description: "Create a new vector index",
          inputSchema: {
            type: "object",
            properties: {
              index: {
                type: "string",
                description: "Index name"
              },
              dimensions: {
                type: "number",
                description: "Number of dimensions for vectors (default: 1536)"
              },
              distance_metric: {
                type: "string",
                description: "Distance metric (COSINE, IP, L2)",
                enum: ["COSINE", "IP", "L2"]
              },
              index_type: {
                type: "string",
                description: "Index type (HNSW, FLAT)",
                enum: ["HNSW", "FLAT"]
              },
              m: {
                type: "number",
                description: "M parameter for HNSW index (default: 16)"
              },
              ef_construction: {
                type: "number",
                description: "EF construction parameter for HNSW index (default: 200)"
              }
            },
            required: ["index", "dimensions"]
          }
        },
        {
          name: "vector_add",
          description: "Add a vector to an index",
          inputSchema: {
            type: "object",
            properties: {
              index: {
                type: "string",
                description: "Index name"
              },
              id: {
                type: "string",
                description: "Vector ID"
              },
              vector: {
                type: "array",
                items: {
                  type: "number"
                },
                description: "Vector values"
              },
              metadata: {
                type: "object",
                description: "Metadata to associate with the vector (optional)"
              }
            },
            required: ["index", "id", "vector"]
          }
        },
        {
          name: "vector_search",
          description: "Search for similar vectors",
          inputSchema: {
            type: "object",
            properties: {
              index: {
                type: "string",
                description: "Index name"
              },
              vector: {
                type: "array",
                items: {
                  type: "number"
                },
                description: "Query vector"
              },
              k: {
                type: "number",
                description: "Number of results to return (default: 10)"
              },
              filter: {
                type: "string",
                description: "Filter expression (optional)"
              }
            },
            required: ["index", "vector"]
          }
        },
        {
          name: "vector_delete",
          description: "Delete a vector from an index",
          inputSchema: {
            type: "object",
            properties: {
              index: {
                type: "string",
                description: "Index name"
              },
              id: {
                type: "string",
                description: "Vector ID to delete"
              }
            },
            required: ["index", "id"]
          }
        },
        {
          name: "vector_list_indexes",
          description: "List all vector indexes",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "vector_get_index_info",
          description: "Get information about a vector index",
          inputSchema: {
            type: "object",
            properties: {
              index: {
                type: "string",
                description: "Index name"
              }
            },
            required: ["index"]
          }
        }
      ]
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    logger.debug("Handling CallToolRequest", { 
      name: request.params.name,
      arguments: request.params.arguments
    });
    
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

      // Handle different basic tools
      switch (request.params.name) {
        case "set": {
          const { key, value, expiry } = request.params.arguments as {
            key: string;
            value: string;
            expiry?: number;
          };

          let result;
          if (expiry) {
            result = await client.set(key, value, "EX", expiry);
          } else {
            result = await client.set(key, value);
          }

          return {
            content: [
              {
                type: "text",
                text: `Successfully set key: ${key}`
              }
            ]
          };
        }

        case "get": {
          const { key } = request.params.arguments as { key: string };
          const value = await client.get(key);

          if (value === null) {
            return {
              content: [
                {
                  type: "text",
                  text: `Key not found: ${key}`
                }
              ]
            };
          }

          // Try to parse as JSON for better formatting
          try {
            const jsonValue = JSON.parse(value);
            return {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(jsonValue, null, 2)
                }
              ]
            };
          } catch (e) {
            // Not JSON, return as is
            return {
              content: [
                {
                  type: "text",
                  text: value
                }
              ]
            };
          }
        }

        case "delete": {
          const { key } = request.params.arguments as { key: string };
          const count = await client.del(key);

          return {
            content: [
              {
                type: "text",
                text: count > 0 ? `Successfully deleted key: ${key}` : `Key not found: ${key}`
              }
            ]
          };
        }

        case "list": {
          const { pattern } = request.params.arguments as { pattern: string };
          const keys = await client.keys(pattern);

          return {
            content: [
              {
                type: "text",
                text: keys.length > 0 
                  ? `Found ${keys.length} keys:\n${keys.join('\n')}`
                  : `No keys found matching pattern: ${pattern}`
              }
            ]
          };
        }

        case "stream_publish": {
          const { stream, message, id = '*' } = request.params.arguments as {
            stream: string;
            message: Record<string, string>;
            id?: string;
          };

          // Convert message object to array of field-value pairs
          const messageArray: string[] = [];
          for (const [field, value] of Object.entries(message)) {
            // Properly serialize complex objects to JSON
            const serializedValue = typeof value === 'object' && value !== null 
              ? JSON.stringify(value) 
              : String(value);
            messageArray.push(field, serializedValue);
          }

          const messageId = await client.xadd(stream, id, ...messageArray);

          return {
            content: [
              {
                type: "text",
                text: `Message published to stream: ${stream}\nMessage ID: ${messageId}`
              }
            ]
          };
        }

        case "stream_read": {
          const { stream, count = 10, id = '0' } = request.params.arguments as {
            stream: string;
            count?: number;
            id?: string;
          };

          const messages = await client.xread('COUNT', count, 'STREAMS', stream, id);

          if (!messages || messages.length === 0) {
            return {
              content: [
                {
                  type: "text",
                  text: `No messages found in stream: ${stream}`
                }
              ]
            };
          }

          // Format messages
          const formattedMessages = messages[0][1].map((msg) => {
            const [messageId, fields] = msg;
            const messageObj: Record<string, string> = {};
            
            // Convert array of field-value pairs to object
            for (let i = 0; i < fields.length; i += 2) {
              messageObj[fields[i]] = fields[i + 1];
            }

            return {
              id: messageId,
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
        }

        case "list_streams": {
          const { pattern = '*' } = request.params.arguments as { pattern?: string };
          
          // Get all keys
          const keys = await client.keys(pattern);
          
          // Filter for stream keys
          const streams: string[] = [];
          for (const key of keys) {
            const type = await client.type(key);
            if (type === 'stream') {
              streams.push(key);
            }
          }

          return {
            content: [
              {
                type: "text",
                text: streams.length > 0 
                  ? `Found ${streams.length} streams:\n${streams.join('\n')}`
                  : `No streams found matching pattern: ${pattern}`
              }
            ]
          };
        }

        case "vector_create_index": {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }

          const { 
            index, 
            dimensions = DRAGONFLY_CONFIG.vectors.dimensions, 
            distance_metric = DRAGONFLY_CONFIG.vectors.distanceMetric, 
            index_type = DRAGONFLY_CONFIG.vectors.indexType,
            m = DRAGONFLY_CONFIG.vectors.M,
            ef_construction = DRAGONFLY_CONFIG.vectors.efConstruction
          } = request.params.arguments as {
            index: string;
            dimensions?: number;
            distance_metric?: string;
            index_type?: string;
            m?: number;
            ef_construction?: number;
          };

          try {
            // Create vector index using FT.CREATE command
            const args = [
              index,
              "ON", "HASH",
              "PREFIX", "1", `${index}:`,
              "SCHEMA", "vector", "VECTOR", 
              "FLAT", dimensions, 
              "TYPE", "FLOAT32", 
              "DIM", dimensions, 
              "DISTANCE_METRIC", distance_metric
            ];

            if (index_type === "HNSW") {
              args.splice(10, 1, "HNSW");
              args.push("M", m.toString(), "EF_CONSTRUCTION", ef_construction.toString());
            }

            await vectorClient.call("FT.CREATE", ...args);

            return {
              content: [
                {
                  type: "text",
                  text: `Successfully created vector index: ${index} with ${dimensions} dimensions`
                }
              ]
            };
          } catch (error) {
            logger.error(`Error creating vector index: ${index}`, { 
              error: error instanceof Error ? error.message : String(error)
            });
            throw new McpError(
              ErrorCode.InternalError,
              `Error creating vector index: ${error instanceof Error ? error.message : String(error)}`
            );
          }
        }

        case "vector_add": {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }

          const { index, id, vector, metadata = {} } = request.params.arguments as {
            index: string;
            id: string;
            vector: number[];
            metadata?: Record<string, any>;
          };

          try {
            // Convert vector to string
            const vectorString = vector.join(",");
            
            // Prepare hash fields
            const hashFields: any = {
              vector: vectorString
            };
            
            // Add metadata fields
            for (const [key, value] of Object.entries(metadata)) {
              hashFields[key] = typeof value === 'object' ? JSON.stringify(value) : String(value);
            }
            
            // Add vector to index
            await vectorClient.hset(`${index}:${id}`, hashFields);

            return {
              content: [
                {
                  type: "text",
                  text: `Successfully added vector with ID: ${id} to index: ${index}`
                }
              ]
            };
          } catch (error) {
            logger.error(`Error adding vector to index: ${index}`, { 
              error: error instanceof Error ? error.message : String(error)
            });
            throw new McpError(
              ErrorCode.InternalError,
              `Error adding vector: ${error instanceof Error ? error.message : String(error)}`
            );
          }
        }

        case "vector_search": {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }

          const { index, vector, k = 10, filter = "" } = request.params.arguments as {
            index: string;
            vector: number[];
            k?: number;
            filter?: string;
          };

          try {
            // Convert vector to string
            const vectorString = vector.join(",");
            
            // Prepare search query
            let query = `*=>[KNN ${k} @vector $vector`;
            if (filter) {
              query += ` ${filter}`;
            }
            query += "]";
            
            // Execute vector search
            const results = await vectorClient.call(
              "FT.SEARCH", 
              index, 
              query,
              "PARAMS", "2", "vector", vectorString,
              "DIALECT", "2",
              "RETURN", "3", "id", "vector", "_distance",
              "SORTBY", "_distance"
            );
            
            // Format results
            const totalResults = results[0];
            const formattedResults = [];
            
            for (let i = 1; i < (results as any[]).length; i += 2) {
              const id = results[i];
              const fields = results[i + 1];
              
              const resultObj: Record<string, any> = { id: id.replace(`${index}:`, '') };
              
              for (let j = 0; j < (fields as any[]).length; j += 2) {
                if (fields[j] === "_distance") {
                  resultObj.distance = parseFloat(fields[j + 1]);
                } else if (fields[j] === "vector") {
                  resultObj.vector = fields[j + 1].split(",").map(Number);
                } else {
                  resultObj[fields[j]] = fields[j + 1];
                }
              }
              
              formattedResults.push(resultObj);
            }

            return {
              content: [
                {
                  type: "text",
                  text: JSON.stringify({
                    total: totalResults,
                    results: formattedResults
                  }, null, 2)
                }
              ]
            };
          } catch (error) {
            logger.error(`Error searching vectors in index: ${index}`, { 
              error: error instanceof Error ? error.message : String(error)
            });
            throw new McpError(
              ErrorCode.InternalError,
              `Error searching vectors: ${error instanceof Error ? error.message : String(error)}`
            );
          }
        }

        case "vector_delete": {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }

          const { index, id } = request.params.arguments as {
            index: string;
            id: string;
          };

          try {
            // Delete vector from index
            const result = await vectorClient.del(`${index}:${id}`);

            return {
              content: [
                {
                  type: "text",
                  text: result === 1 
                    ? `Successfully deleted vector with ID: ${id} from index: ${index}`
                    : `Vector with ID: ${id} not found in index: ${index}`
                }
              ]
            };
          } catch (error) {
            logger.error(`Error deleting vector from index: ${index}`, { 
              error: error instanceof Error ? error.message : String(error)
            });
            throw new McpError(
              ErrorCode.InternalError,
              `Error deleting vector: ${error instanceof Error ? error.message : String(error)}`
            );
          }
        }

        case "vector_list_indexes": {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }

          try {
            // Use FT._LIST to get all indexes
            const indexes = await vectorClient.call("FT._LIST") as string[];

            return {
              content: [
                {
                  type: "text",
                  text: indexes.length > 0 
                    ? `Found ${indexes.length} vector indexes:\n${indexes.join('\n')}`
                    : "No vector indexes found"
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
        }

        case "vector_get_index_info": {
          // Check if vector client is connected
          if (!dragonflyService.isVectorClientConnected()) {
            throw new McpError(
              ErrorCode.InternalError,
              "Vector database connection not available"
            );
          }

          const { index } = request.params.arguments as {
            index: string;
          };

          try {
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
        }

        default:
          throw new McpError(
            ErrorCode.MethodNotFound,
            `Unknown tool: ${request.params.name}`
          );
      }
    } catch (error) {
      logger.error(`Error handling tool request: ${request.params.name}`, { 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      
      if (error instanceof McpError) {
        throw error;
      }
      
      return {
        content: [
          {
            type: "text",
            text: `Error: ${error instanceof Error ? error.message : String(error)}`
          }
        ],
        isError: true
      };
    }
  });
}