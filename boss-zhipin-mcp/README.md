# BOSS Zhipin MCP Server

MCP server for BOSS Zhipin recruitment platform. Supports login via QR code scan and batch JD search.

## Tools

- `boss_check_status` — Check login status
- `boss_login` — Open browser for QR code login (manual scan)
- `boss_search_jd` — Search job descriptions by keyword
- `boss_close` — Close browser and clean up resources

## Usage

Add to your MCP client configuration:

```json
{
  "mcpServers": {
    "boss-zhipin": {
      "command": "node",
      "args": ["path/to/boss-zhipin-mcp/dist/index.js"]
    }
  }
}
```

First call `boss_login`, scan the QR code in the opened browser window, then use `boss_search_jd`.

> **Disclaimer:** This tool is for personal learning and job search purposes only. Do not use for commercial data collection.
