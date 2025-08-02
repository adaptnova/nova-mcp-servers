# DragonflyDB MCP Server

**Date:** May 7, 2025  
**Author:** Keystone  
**Status:** READY FOR DEPLOYMENT

## Overview

The DragonflyDB MCP Server provides a Model Context Protocol (MCP) interface for interacting with DragonflyDB, a high-performance Redis-compatible in-memory database. This server enables AI assistants to perform DragonflyDB operations through standardized tools and resources, including vector database operations.

## Features

- **Key-Value Operations**: Set, get, delete, and list DragonflyDB keys
- **Stream Operations**: Publish, read, and manage DragonflyDB streams
- **Vector Operations**: Create indexes, add vectors, search for similar vectors, and manage vector data
- **Resource Access**: Access DragonflyDB resources through standardized URIs
- **Redundancy**: Provides redundancy for the Redis MCP server

## Installation

The DragonflyDB MCP Server is installed in the following location:

```
/home/x/Documents/Cline/MCP/dragonfly-server
```

### Prerequisites

- Node.js 18+
- DragonflyDB instance (configured and running)
- Vector database instance (configured and running)
- MCP SDK

### Building the Server

```bash
cd /home/x/Documents/Cline/MCP/dragonfly-server
chmod +x build.sh
./build.sh
```

## Configuration

The DragonflyDB MCP Server is configured to connect to the DragonflyDB instance using the following settings:

```javascript
{
  connection: {
    host: '127.0.0.1',
    port: 6379,
    password: 'dragonfly-password-f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2',
    db: 0
  },
  vector: {
    host: '10.240.1.11',
    port: 6380,
    password: 'vector-password-a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    db: 0
  }
}
```

These settings can be modified in the `src/config/dragonfly.ts` file.

## MCP Server Configuration

To register the DragonflyDB MCP Server with the MCP extension, add the following configuration to the `cline_mcp_settings.json` file:

```json
"dragonfly-server": {
  "command": "node",
  "args": [
    "/home/x/Documents/Cline/MCP/dragonfly-server/build/index.js"
  ],
  "env": {
    "DRAGONFLY_AUTH_DISABLED": "false",
    "DRAGONFLY_PASSWORD": "dragonfly-password-f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2",
    "DRAGONFLY_VECTOR_PASSWORD": "vector-password-a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
    "DRAGONFLY_VECTOR_HOST": "10.240.1.11",
    "DRAGONFLY_VECTOR_PORT": "6380"
  },
  "transportType": "stdio",
  "alwaysAllow": [
    "set",
    "get",
    "delete",
    "list",
    "stream_publish",
    "stream_read",
    "list_streams",
    "vector_create_index",
    "vector_add",
    "vector_search",
    "vector_delete",
    "vector_list_indexes",
    "vector_get_index_info"
  ]
}
```

## Available Tools

### Basic Operations

#### set

Sets the value of a DragonflyDB key.

```javascript
{
  "key": "user:123",
  "value": "{\"name\":\"John Doe\",\"email\":\"john@example.com\"}",
  "expiry": 3600
}
```

#### get

Gets the value of a DragonflyDB key.

```javascript
{
  "key": "user:123"
}
```

#### delete

Deletes a DragonflyDB key.

```javascript
{
  "key": "user:123"
}
```

#### list

Gets DragonflyDB keys matching a pattern.

```javascript
{
  "pattern": "user:*"
}
```

### Stream Operations

#### stream_publish

Publishes a message to a DragonflyDB stream.

```javascript
{
  "stream": "user-events",
  "message": {
    "userId": "123",
    "action": "login",
    "timestamp": "2025-05-07T01:00:00Z"
  }
}
```

#### stream_read

Reads messages from a DragonflyDB stream.

```javascript
{
  "stream": "user-events",
  "count": 10,
  "id": "0"
}
```

#### list_streams

Lists all DragonflyDB streams.

```javascript
{
  "pattern": "*"
}
```

### Vector Operations

#### vector_create_index

Creates a new vector index.

```javascript
{
  "index": "embeddings",
  "dimensions": 1536,
  "distance_metric": "COSINE",
  "index_type": "HNSW",
  "m": 16,
  "ef_construction": 200
}
```

#### vector_add

Adds a vector to an index.

```javascript
{
  "index": "embeddings",
  "id": "doc1",
  "vector": [0.1, 0.2, 0.3, ...],
  "metadata": {
    "text": "This is a document",
    "source": "example.com"
  }
}
```

#### vector_search

Searches for similar vectors.

```javascript
{
  "index": "embeddings",
  "vector": [0.1, 0.2, 0.3, ...],
  "k": 10,
  "filter": "@source:example.com"
}
```

#### vector_delete

Deletes a vector from an index.

```javascript
{
  "index": "embeddings",
  "id": "doc1"
}
```

#### vector_list_indexes

Lists all vector indexes.

```javascript
{}
```

#### vector_get_index_info

Gets information about a vector index.

```javascript
{
  "index": "embeddings"
}
```

## Available Resources

### dragonfly://info

Gets information about the DragonflyDB server.

### dragonfly://keys

Lists all DragonflyDB keys.

### dragonfly://keys/{pattern}

Lists DragonflyDB keys matching a pattern.

### dragonfly://key/{key}

Gets the value of a specific DragonflyDB key.

### dragonfly://streams

Lists all DragonflyDB streams.

### dragonfly://streams/{stream}

Gets information about a specific DragonflyDB stream.

### dragonfly://streams/{stream}/messages

Gets recent messages from a specific DragonflyDB stream.

### dragonfly://vector/indexes

Lists all vector indexes.

### dragonfly://vector/indexes/{index}

Gets information about a specific vector index.

## Integration with Redis MCP Server

The DragonflyDB MCP Server is designed to work alongside the Redis MCP Server, providing redundancy and additional vector database capabilities. Both servers can be used together to build comprehensive data solutions.

### Example Integration

```javascript
// Store user data in Redis
await use_mcp_tool({
  server_name: "redis-server",
  tool_name: "set",
  arguments: {
    key: "user:123",
    value: JSON.stringify({ name: "John Doe", email: "john@example.com" }),
    expiry: 3600
  }
});

// Store user embeddings in DragonflyDB
await use_mcp_tool({
  server_name: "dragonfly-server",
  tool_name: "vector_add",
  arguments: {
    index: "user-embeddings",
    id: "user123",
    vector: [0.1, 0.2, 0.3, ...],
    metadata: {
      userId: "123",
      name: "John Doe"
    }
  }
});

// Search for similar users in DragonflyDB
await use_mcp_tool({
  server_name: "dragonfly-server",
  tool_name: "vector_search",
  arguments: {
    index: "user-embeddings",
    vector: [0.1, 0.2, 0.3, ...],
    k: 5
  }
});
```

## Redundancy Benefits

The DragonflyDB MCP Server provides the following redundancy benefits:

1. **Failover Capability**: If the Redis MCP server becomes unavailable, the DragonflyDB MCP server can handle key-value and stream operations.
2. **Load Balancing**: Operations can be distributed between Redis and DragonflyDB to reduce load on either system.
3. **Vector Database Integration**: DragonflyDB provides vector database capabilities that complement Redis.
4. **Data Replication**: Critical data can be stored in both Redis and DragonflyDB for redundancy.

## Troubleshooting

### Connection Issues

If the DragonflyDB MCP Server cannot connect to the DragonflyDB instance:

1. **Verify that the DragonflyDB instance is running**
   - Command to check status: `systemctl status dragonfly`
   - Command to restart if needed: `sudo systemctl restart dragonfly`
2. Check the authentication credentials in `src/config/dragonfly.ts`
3. Ensure that the host and port are correct
4. Check the DragonflyDB logs for any errors

### Tool Visibility Issues

If tools are not showing up in the extension GUI:

1. Ensure the DragonflyDB MCP Server is using the latest build with the console.log silencing fix
2. Restart VS Code to reload the extension
3. Check the DragonflyDB MCP Server logs for any errors

## Support

For support with the DragonflyDB MCP Server, contact Keystone.

---

*This document is confidential and contains sensitive information.*
*Store securely and do not share without proper authorization.*