# Meraki Workflows Generation Guide

This is your comprehensive reference for generating Meraki Workflow JSON files from natural language requests. These workflows automate Meraki network operations using the Dashboard API v1.

## What are Meraki Workflows?

Meraki Workflows are JSON-based automation scripts that orchestrate network operations through the Meraki Dashboard API. They can:
- Manage devices (reboot, configure, monitor)
- Update network settings (SSIDs, VLANs, policies)  
- Process webhooks and send alerts
- Generate reports and analytics
- Execute scheduled maintenance tasks

## Core JSON Schema Structure

Every Meraki Workflow follows this exact structure:

```json
{
  "workflow": {
    "unique_name": "definition_workflow_[27-char-alphanumeric-id]",
    "name": "kebab-case-name",
    "title": "Human Readable Title", 
    "type": "generic.workflow",
    "base_type": "workflow",
    "variables": [...],
    "properties": {...},
    "object_type": "definition_workflow",
    "actions": [...],
    "categories": [...]
  },
  "categories": {...},
  "targets": {...}
}
```

## Variable Reference Syntax

- **Workflow variables**: `$workflow.{workflow_unique_name}.{scope}.{variable_unique_name}$`
- **Activity outputs**: `$activity.{activity_unique_name}.output.{property_name}$`
- **For Each iterations**: `$activity.{foreach_unique_name}.input.source_array[@].{property}$`

### Example Variable References:
```json
"$workflow.definition_workflow_01QR2K8MN3F7K2kZpH9wXcq1L7mGvJdN8sP.local.variable_workflow_01QR2K8M8VZ9J4pLmY2vFsG7kNxEhWqB3rT$"
"$activity.definition_activity_01QR2K8Q7R8N42vZxK3tMhF6nJyEpWqL5rD.output.response_body$"
"$activity.definition_activity_01QR2K9L7NW8P4qRwJ2vLcT5nMzGhBpF9rD.input.source_array[@].serial$"
```

## Essential Activity Types

### 1. HTTP Request (Meraki API Calls)
```json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "HTTP Request",
  "title": "Descriptive Title",
  "type": "web-service.http_request",
  "base_type": "activity",
  "properties": {
    "accept": "application/json",
    "action_timeout": 180,
    "content_type": "application/json",
    "custom_headers": [
      {
        "name": "X-Cisco-Meraki-API-Key",
        "value": "$workflow.[workflow-id].local.[api-key-variable]$"
      }
    ],
    "method": "GET|POST|PUT|DELETE",
    "relative_url": "/networks/{networkId}/devices",
    "request_body": "JSON string for POST/PUT",
    "target": {
      "override_workflow_target": true,
      "target_id": "definition_target_[meraki-api-target-id]"
    }
  }
}
```

### 2. Python Script (Data Processing)
```json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "Execute Python Script",
  "title": "Process Data",
  "type": "python3.script",
  "base_type": "activity",
  "properties": {
    "script": "# Python code here\nresult = process_data()\nprint(f'Processed {len(result)} items')",
    "script_queries": [
      {
        "script_query": "result",
        "script_query_name": "output_name",
        "script_query_type": "string|integer|boolean"
      }
    ]
  }
}
```

### 3. Condition Block (If/Else Logic)
```json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "Condition Block", 
  "title": "Check Status",
  "type": "logic.if_else",
  "base_type": "activity",
  "blocks": [
    {
      "unique_name": "definition_activity_[27-char-id]",
      "name": "Condition Branch",
      "title": "Success (200)",
      "type": "logic.condition_block",
      "properties": {
        "condition": {
          "left_operand": "$activity.[activity-id].output.status_code$",
          "operator": "eq",
          "right_operand": 200
        }
      },
      "actions": [...]
    }
  ]
}
```

### 4. For Each Loop
```json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "For Each",
  "title": "Process Each Device",
  "type": "logic.for_each",
  "base_type": "activity",
  "properties": {
    "source_array": "$activity.[table-activity-id].output.read_table_from_json$"
  },
  "actions": [...]
}
```

### 5. Set Variables
```json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "Set Variables",
  "title": "Store Results",
  "type": "core.set_multiple_variables",
  "base_type": "activity",
  "properties": {
    "variables_to_update": [
      {
        "variable_to_update": "$workflow.[workflow-id].local.[variable-id]$",
        "variable_value_new": "new_value"
      }
    ]
  }
}
```

## Meraki API v1 Essentials

**Base URL**: `https://api.meraki.com/api/v1`
**Authentication**: `X-Cisco-Meraki-API-Key` header with API key

### Core Endpoints:
- `GET /organizations` - List organizations
- `GET /organizations/{orgId}/networks` - List networks  
- `GET /networks/{networkId}/devices` - List devices in network
- `GET /devices/{serial}` - Get device details
- `POST /devices/{serial}/reboot` - Reboot device (rate limited: 1/60s)
- `GET /networks/{networkId}/ssids` - List SSIDs
- `PUT /networks/{networkId}/ssids/{number}` - Update SSID
- `POST /networks/{networkId}/clients/{clientId}/policy` - Update client policy
- `GET /networks/{networkId}/firmwareUpgrades` - Get firmware status
- `PUT /networks/{networkId}/firmwareUpgrades` - Schedule firmware upgrade

### Device Filtering Patterns:
- **Access Points**: Model starts with "MR" 
- **Switches**: Model starts with "MS"
- **Security Appliances**: Model starts with "MX" 
- **Cameras**: Model starts with "MV"

## Step-by-Step Workflow Generation

### 1. Identify the Intent
- What is the user trying to accomplish?
- What type of devices/networks are involved?
- Is this a one-time operation or recurring task?
- What triggers the workflow (manual, webhook, schedule)?

### 2. Determine Required API Calls
- What Meraki API endpoints are needed?
- What's the sequence of operations?
- What data needs to be passed between calls?
- What error conditions should be handled?

### 3. Define Input Variables
```json
"variables": [
  {
    "schema_id": "datatype.string",
    "properties": {
      "scope": "input", 
      "name": "Network ID",
      "description": "The Meraki network ID",
      "is_required": true
    },
    "unique_name": "variable_workflow_[27-char-id]"
  }
]
```

**Variable Types**:
- `datatype.string` - Text input
- `datatype.secure_string` - API keys, passwords (always scope: local)
- `datatype.integer` - Numbers
- `datatype.boolean` - True/false

### 4. Build the Action Chain
1. **API Calls**: HTTP Request activities for Meraki API
2. **Data Processing**: Python scripts to filter/transform data
3. **Logic**: Condition blocks for error handling and flow control
4. **Loops**: For Each activities for bulk operations  
5. **Storage**: Set Variables to store results

### 5. Add Error Handling
- Check HTTP status codes (200 = success)
- Use condition blocks for different response scenarios
- Set error messages in variables
- Use "Completed" activities for workflow termination

### 6. Generate Unique IDs
**Format**: `definition_[type]_` + 27-character alphanumeric ID
- Workflow: `definition_workflow_01QR2K8MN3F7K2kZpH9wXcq1L7mGvJdN8sP`
- Activity: `definition_activity_01QR2K8Q7R8N42vZxK3tMhF6nJyEpWqL5rD`
- Variable: `variable_workflow_01QR2K8M8VQ472xFbN5wKdP9mLzGhTnR1sE`

**Character Set**: 0-9, A-Z, a-z (case sensitive)

## Required Standard Targets

### Meraki Dashboard API Target
```json
"definition_target_[27-char-id]": {
  "unique_name": "definition_target_[27-char-id]",
  "name": "Meraki Dashboard API",
  "title": "Meraki Dashboard API v1", 
  "type": "web-service.endpoint",
  "base_type": "target",
  "object_type": "definition_target",
  "properties": {
    "display_name": "Meraki Dashboard API v1",
    "host": "api.meraki.com", 
    "path": "/api/v1",
    "protocol": "https"
  }
}
```

### Generic HTTP Target (for webhooks)
```json
"definition_target_[27-char-id]": {
  "unique_name": "definition_target_[27-char-id]",
  "name": "Generic HTTP Endpoint",
  "title": "Generic HTTP Endpoint",
  "type": "web-service.endpoint", 
  "base_type": "target",
  "object_type": "definition_target",
  "properties": {
    "display_name": "Generic HTTP Endpoint for Webhooks",
    "host": "example.com",
    "path": "",
    "protocol": "https"
  }
}
```

## Common Patterns & Best Practices

### Device Filtering (Python Script)
```python
# Get devices from API response
devices = $activity.get_devices.output.response_body$

# Filter for access points
access_points = []
for device in devices:
    if device.get('model', '').startswith('MR'):
        access_points.append({
            'serial': device['serial'],
            'model': device['model'], 
            'name': device.get('name', 'Unnamed AP')
        })

print(f"Found {len(access_points)} access points")
```

### Rate Limiting for Device Operations
Always add a 60-second sleep between device operations:
```json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "Sleep",
  "title": "Rate Limit Delay", 
  "type": "core.sleep",
  "base_type": "activity",
  "properties": {
    "sleep_interval": 60
  }
}
```

### Error Response Handling
```json
{
  "name": "Condition Block",
  "title": "Check API Response", 
  "type": "logic.if_else",
  "blocks": [
    {
      "name": "Condition Branch",
      "title": "Success (200)",
      "properties": {
        "condition": {
          "left_operand": "$activity.[http-activity].output.status_code$",
          "operator": "eq", 
          "right_operand": 200
        }
      },
      "actions": [/* success actions */]
    },
    {
      "name": "Condition Branch", 
      "title": "API Error",
      "properties": {
        "condition": {
          "left_operand": "$activity.[http-activity].output.status_code$",
          "operator": "ne",
          "right_operand": 200
        }
      },
      "actions": [
        {
          "name": "Completed",
          "title": "Workflow Failed",
          "type": "logic.completed", 
          "properties": {
            "completion_type": "failed-completed",
            "result_message": "API call failed with status: $activity.[http-activity].output.status_code$"
          }
        }
      ]
    }
  ]
}
```

### Table Processing for For Each Loops
When you need to iterate over JSON arrays, use Read Table from JSON:
```json
{
  "name": "Read Table from JSON",
  "title": "Parse Device List",
  "type": "corejava.read_table_from_json",
  "properties": {
    "input_json": "$activity.[python-script].output.script_queries.device_array$",
    "jsonpath_query": "$",
    "table_columns": [
      {"column_name": "serial", "column_type": "string"},
      {"column_name": "name", "column_type": "string"}
    ]
  }
}
```

## Categories & Organization

Always include the University Network Operations category:
```json
"categories": ["category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN"],
"categories": {
  "category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN": {
    "unique_name": "category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN",
    "name": "University Network Operations",
    "title": "University Network Operations",
    "type": "basic.category",
    "base_type": "category", 
    "category_type": "custom",
    "object_type": "category"
  }
}
```

## Final Checklist

Before generating the JSON, ensure:
- [ ] All unique_name fields use the correct format and are truly unique
- [ ] Variable references use the exact syntax with correct IDs
- [ ] HTTP activities include X-Cisco-Meraki-API-Key header
- [ ] Error handling covers API failures (non-200 status codes)
- [ ] Rate limiting included for device operations (60s sleep)
- [ ] Python scripts include proper variable output queries
- [ ] Targets are defined correctly (Meraki API + Generic HTTP if needed)
- [ ] All required properties are included in each activity type
- [ ] Variable scopes are correct (input for user params, local for API keys)
- [ ] Descriptive titles and display names are meaningful

## Example Workflow Types

### Device Operations
- Reboot devices by type/location
- Firmware upgrades
- Configuration backups
- Status monitoring

### Network Configuration  
- SSID management
- VLAN updates
- Client policies
- Security settings

### Monitoring & Alerting
- Device offline notifications
- Performance thresholds  
- Client connection alerts
- Bandwidth monitoring

### Reporting
- Device inventories
- Client usage reports
- Network health summaries
- Compliance audits

Remember: Every Meraki Workflow must be valid, complete JSON that follows the exact schema patterns shown in the existing examples. When in doubt, reference the working examples in the `/examples/` directory.