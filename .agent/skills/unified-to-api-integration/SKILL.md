---
name: unified-to-api-integration
description: Unified.to API integration for real-time SaaS data access. Use when building integrations with 300+ services across ATS, CRM, HRIS, accounting, messaging, and storage. Essential for webhook setup, connection management, authentication flows, and data retrieval from third-party APIs.
---

# Unified.to API Integration

Unified API platform for accessing 300+ integrations across 21 categories including ATS, CRM, HRIS, accounting, and messaging.

## When to Apply

- Building integrations with ATS systems (Lever, Greenhouse), CRM (HubSpot, Salesforce), HRIS (BambooHR, Workday)
- Setting up real-time webhooks for data synchronization
- Managing user connections and OAuth flows
- Retrieving unified data across multiple third-party services
- Implementing passthrough API calls to native endpoints

## Critical Rules

**Environment Variables**: Always configure workspace credentials first

```bash
UNIFIED_WORKSPACE_ID=your_workspace_id
UNIFIED_API_KEY=your_api_key
```

**Connection-Based Operations**: All data operations require a connection ID from user authorization

```javascript
// WRONG - Direct API call without connection
const response = await fetch('https://api.unified.to/crm/contact');

// RIGHT - Use connection ID from auth flow
const response = await fetch(`https://api.unified.to/crm/${connectionId}/contact`, {
    headers: { Authorization: `Bearer ${API_KEY}` }
});
```

**Webhook Security**: Verify webhook signatures using HMAC-SHA1

```javascript
// WRONG - Process webhook without verification
app.post('/webhook', (req, res) => {
    processData(req.body.data);
});

// RIGHT - Verify signature before processing
app.post('/webhook', (req, res) => {
    const signature = req.headers['x-unified-signature'];
    const isValid = crypto.createHmac('sha1', webhookSecret)
        .update(JSON.stringify(req.body))
        .digest('hex') === signature;
    if (isValid) processData(req.body.data);
});
```

## Key Patterns

### Authentication Setup

```javascript
// Initialize API client
const unified = new UnifiedTo({
    security: { jwt: process.env.UNIFIED_API_KEY }
});

// Embed authorization widget
<script src="https://api.unified.to/docs/unified.js?wid=${WORKSPACE_ID}&did=unified_widget&env=Sandbox"></script>
<div id="unified_widget"></div>
```

### Connection Management

```javascript
// Create connection programmatically
const connection = await fetch('https://api.unified.to/unified/connection', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        integration_type: 'hubspot',
        permissions: ['crm_contact_read', 'crm_contact_write'],
        categories: ['crm'],
        auth: {
            access_token: 'user_access_token',
            refresh_token: 'user_refresh_token',
            expiry_date: '2024-12-31T23:59:59Z'
        }
    })
});

// Query connections by user ID
const connections = await fetch(`https://api.unified.to/unified/connection?external_xref=${userId}`, {
    headers: { Authorization: `Bearer ${API_KEY}` }
});
```

### Data Retrieval by Category

```javascript
// ATS - Fetch candidates
const candidates = await fetch(`https://api.unified.to/ats/${connectionId}/candidate`, {
    headers: { Authorization: `Bearer ${API_KEY}` }
});

// CRM - Fetch contacts with pagination
const contacts = await fetch(`https://api.unified.to/crm/${connectionId}/contact?limit=100&offset=0`, {
    headers: { Authorization: `Bearer ${API_KEY}` }
});

// HRIS - Fetch employees
const employees = await fetch(`https://api.unified.to/hris/${connectionId}/employee`, {
    headers: { Authorization: `Bearer ${API_KEY}` }
});
```

### Webhook Configuration

```javascript
// Create webhook for real-time updates
const webhook = await fetch('https://api.unified.to/unified/webhook', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        connection_id: connectionId,
        hook_url: 'https://your-app.com/webhook',
        object_type: 'crm_contact',
        event: 'created',
        include_all: true // Get historical data
    })
});
```

### Passthrough API Access

```javascript
// Access native API endpoints directly
const passthroughData = await unified.passthrough.listPassthroughs({
    connectionId: 'conn_123',
    path: '/v2/customers'
});

// POST with custom headers
const created = await unified.passthrough.createPassthrough({
    connectionId: 'conn_123',
    path: '/v2/customers',
    data: { name: 'John Doe', email: 'john@example.com' }
}, {
    fetchOptions: {
        headers: { 'x-api-version': '2023-06-01' }
    }
});
```

## Error Handling

- **403 Permissions**: Check scope configuration in developer account and Unified.to dashboard
- **429 Rate Limiting**: Use webhooks instead of polling; implement exponential backoff
- **5xx Server Errors**: Check third-party service status; retry with delay

```javascript
async function handleUnifiedRequest(url, options) {
    try {
        const response = await fetch(url, options);
        
        if (response.status === 429) {
            // Rate limited - use webhooks instead
            console.warn('Rate limited. Consider using webhooks for real-time data.');
            return null;
        }
        
        if (response.status === 403) {
            throw new Error('Permission denied. Check scopes in integration settings.');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Unified.to API error:', error);
        throw error;
    }
}
```

## Common Mistakes

- **Missing connection ID**: All API calls except auth require a connection ID from user authorization
- **Incorrect scopes**: Match permission scopes between third-party provider and Unified.to configuration  
- **Ignoring webhook signatures**: Always verify webhook authenticity to prevent security issues
- **Polling instead of webhooks**: Use webhooks for real-time data to avoid rate limits