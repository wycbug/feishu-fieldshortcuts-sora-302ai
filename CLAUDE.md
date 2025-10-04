# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Lark Base Field Extension that integrates with the 302.ai Sora API to generate AI videos. It's built using the `@lark-opdev/block-basekit-server-api` framework and allows users to create video generation tasks directly from Lark Base fields.

## Core Architecture

### Single-File Structure
The entire application logic is contained in [src/index.ts](src/index.ts), which defines:

1. **Authorization**: Uses Header Bearer Token authentication (`sora_api_auth`) for the 302.ai API
2. **Field Definition**: Defines a custom field type with:
   - Form inputs (prompt, orientation)
   - Result object structure (taskId, status, videoUrl, createdAt)
   - i18n support (zh-CN, en-US, ja-JP)
3. **Execute Function**: The main async workflow at [src/index.ts:135](src/index.ts#L135)

### API Integration Pattern

The execute function follows a two-step async pattern:
1. **Task Creation** (line 172): POST to `https://api.302.ai/sora/v2/video`
2. **Polling Loop** (line 214): GET from `https://api.302.ai/sora/v2/video/{taskId}` every 10 seconds, max 15 minutes (90 retries)

**Important**: The API uses the custom `context.fetch()` method with the auth ID as the third parameter, not standard fetch.

### Domain Whitelist
All API domains must be registered via `basekit.addDomainList()` at [src/index.ts:13](src/index.ts#L13). Currently whitelisted:
- `api.302.ai` - API endpoint
- `filesystem.site` - Video file hosting

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (local testing of field execution)
npm run dev

# Start field server
npm start

# Build for production
npm run build

# Package for deployment
npm run pack
```

The `npm run pack` command creates `output/output.zip` for publishing to Lark Base.

## Key Configuration Files

- [package.json](package.json) - Uses `@lark-opdev/block-basekit-cli` version 1.0.5
- [tsconfig.json](tsconfig.json) - Targets ES2020, CommonJS modules, source in `src/`
- [config.json](config.json) - Local auth config for testing (not for production)
- [apidocs.md](apidocs.md) - API endpoint documentation with curl examples

## Development Notes

### Form Parameter Handling
The `orientation` parameter can arrive as either an object `{value, label}` or a string. Always handle both cases (see [src/index.ts:143](src/index.ts#L143)).

### Debugging
Use the `debugLog()` function at [src/index.ts:149](src/index.ts#L149) instead of `console.log` - it serializes all context for better logging in the Lark Base environment.

### API Response Handling
Task creation returns different field name variations (`created_at`, `createdAt`, `created`). Always check all variants (see [src/index.ts:206](src/index.ts#L206)).

### Error States
The function returns `FieldCode.Success` even for API errors, embedding the error in the taskId field for user visibility. Only return `FieldCode.Error` for unexpected exceptions.

## Lark Base Field Extension Framework

This project uses the block-basekit framework which:
- Runs field execute functions in a sandboxed environment
- Requires all external domains to be pre-whitelisted
- Uses a custom fetch implementation with built-in auth handling
- Returns structured data matching the `resultType.extra.properties` schema
