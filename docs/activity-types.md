# Meraki Workflow Activity Types Reference

This document details the available activity types in Meraki Workflows and their proper configuration formats.

## Core Activity Categories

### 1. Web Service Activities

#### HTTP Request
The primary activity for interacting with Meraki Dashboard API.

**Type**: `web-service.http_request`

**Essential Properties**:
```json
{
  "accept": "application/json",
  "action_timeout": 180,
  "allow_auto_redirect": true,
  "content_type": "application/json",
  "continue_on_error_status_code": false,
  "continue_on_failure": false,
  "custom_headers": [
    {
      "name": "X-Cisco-Meraki-API-Key",
      "value": "$workflow.WORKFLOW_ID.local.VARIABLE_ID$"
    }
  ],
  "display_name": "Descriptive Name",
  "method": "GET|POST|PUT|DELETE",
  "relative_url": "/networks/{networkId}/devices",
  "request_body": "JSON string for POST/PUT",
  "runtime_user": {
    "override_target_runtime_user": false,
    "target_default": true
  },
  "skip_execution": false,
  "target": {
    "override_workflow_target": true,
    "target_id": "definition_target_XXXXX"
  }
}
```

**Common Patterns for Meraki**:
- Always include `X-Cisco-Meraki-API-Key` header
- Use JSON content type for API calls
- Set appropriate timeouts (180+ seconds for device operations)
- Target should point to `api.meraki.com/api/v1`

#### Swagger HTTP Request
For APIs with OpenAPI/Swagger specifications.

**Type**: `web-service.swagger_http_request`

### 2. Python Script Activities

#### Execute Python Script
For data processing, filtering, and custom logic.

**Type**: `python3.script`

**Essential Properties**:
```json
{
  "action_timeout": 180,
  "continue_on_failure": false,
  "display_name": "Script Description",
  "script": "# Python code here\nresult = process_data(input_data)\nprint(f'Processed {len(result)} items')",
  "script_queries": [
    {
      "script_query": "result",
      "script_query_name": "processed_data",
      "script_query_type": "string|integer|boolean"
    }
  ],
  "skip_execution": false
}
```

**Common Use Cases**:
- Filter devices by model (MR for APs, MS for switches)
- Parse JSON responses
- Generate dynamic payloads
- Process arrays and lists
- String manipulation

**Example Scripts**:
```python
# Filter MR devices
devices = $activity.get_devices.output.response_body$
access_points = [d for d in devices if 'MR' in d.get('model', '')]
ap_count = len(access_points)

# Generate serial list for batch operations
serials = [device['serial'] for device in access_points]
serial_string = ','.join(serials)

# Process SSID updates
ssids = $activity.get_ssids.output.response_body$
enabled_ssids = [s for s in ssids if s.get('enabled', False)]
```

### 3. Core Java Activities

#### JSONPath Query
Extract specific data from JSON responses using JSONPath expressions.

**Type**: `corejava.jsonpathquery`

**Essential Properties**:
```json
{
  "action_timeout": 180,
  "continue_on_failure": false,
  "display_name": "Extract Device Serials",
  "input_json": "$activity.get_devices.output.response_body$",
  "jsonpath_queries": [
    {
      "jsonpath_query": "$[*].serial",
      "jsonpath_query_name": "device_serials",
      "jsonpath_query_type": "string"
    }
  ],
  "skip_execution": false
}
```

**Common JSONPath Expressions**:
- `$[*].serial` - All device serials
- `$[?(@.model =~ /MR.*/)]` - Filter devices by model pattern
- `$.ssids[?(@.enabled == true)]` - Enabled SSIDs only
- `$[*].['name','serial']` - Multiple fields

#### Read Table from JSON
Convert JSON arrays to table format for iteration.

**Type**: `corejava.read_table_from_json`

**Essential Properties**:
```json
{
  "action_timeout": 180,
  "continue_on_failure": false,
  "display_name": "Parse Device Table",
  "input_json": "$activity.get_devices.output.response_body$",
  "jsonpath_query": "$",
  "persist_output": true,
  "populate_columns": false,
  "table_columns": [
    {
      "column_name": "serial",
      "column_type": "string"
    },
    {
      "column_name": "model",
      "column_type": "string"
    },
    {
      "column_name": "name",
      "column_type": "string"
    }
  ]
}
```

#### Convert XML to JSON
Convert XML responses to JSON format.

**Type**: `core.xml2json`

### 4. Logic Activities

#### For Each Loop
Iterate over arrays or tables.

**Type**: `logic.for_each`

**Essential Properties**:
```json
{
  "continue_on_failure": false,
  "display_name": "For Each Device",
  "skip_execution": false,
  "source_array": "$activity.parse_devices.output.read_table_from_json$"
}
```

**Accessing Current Item**:
- `$activity.FOREACH_ID.input.source_array[@].serial$`
- `$activity.FOREACH_ID.input.source_array[@].model$`

#### Condition Block (If/Else)
Conditional logic branching.

**Type**: `logic.if_else`

**Structure**:
```json
{
  "continue_on_failure": false,
  "display_name": "Check Device Type",
  "skip_execution": false,
  "blocks": [
    {
      "unique_name": "definition_activity_XXXXX",
      "name": "Condition Branch",
      "title": "Is Access Point",
      "type": "logic.condition_block",
      "properties": {
        "condition": {
          "left_operand": "$activity.foreach.input.source_array[@].model$",
          "operator": "mw",
          "right_operand": "MR"
        }
      },
      "actions": [...]
    }
  ]
}
```

**Condition Operators**:
- `eq` - equals
- `ne` - not equals
- `mw` - matches wildcard/contains
- `sw` - starts with
- `ew` - ends with
- `gt` - greater than
- `lt` - less than

#### While Loop
Repeat until condition is met.

**Type**: `logic.while`

#### Group Activity
Organize activities logically.

**Type**: `logic.group`

**Properties**:
```json
{
  "continue_on_failure": false,
  "display_name": "Device Management Group",
  "skip_execution": false
}
```

### 5. Core System Activities

#### Set Variables
Update workflow variables.

**Type**: `core.set_multiple_variables`

**Properties**:
```json
{
  "continue_on_failure": false,
  "display_name": "Set Network ID",
  "variables_to_update": [
    {
      "variable_to_update": "$workflow.WORKFLOW_ID.local.VARIABLE_ID$",
      "variable_value_new": "N_123456789"
    }
  ]
}
```

#### Calculate Date
Date/time manipulation.

**Type**: `core.calculate_date`

**Properties**:
```json
{
  "adjustment": -3600,
  "continue_on_failure": false,
  "display_name": "One Hour Ago",
  "original_date": "$workflow.WORKFLOW_ID.output.start_time$"
}
```

#### Sleep/Wait
Pause workflow execution.

**Type**: `core.sleep`

**Properties**:
```json
{
  "continue_on_failure": false,
  "display_name": "Wait 30 Seconds",
  "sleep_interval": 30
}
```

#### Completed Activity
End workflow with status.

**Type**: `logic.completed`

**Properties**:
```json
{
  "completion_type": "succeeded|failed-completed",
  "continue_on_failure": false,
  "display_name": "Workflow Complete",
  "result_message": "Successfully rebooted 5 access points"
}
```

### 6. Meraki-Specific Activities

#### Native Meraki Activities
These are built-in Meraki activities (limited set):

- **Get Organizations**: `meraki.get_organizations`
- **List Networks**: `meraki.list_networks` 
- **Create Network**: `meraki.create_network`
- **Delete Network**: `meraki.delete_network`
- **List VLANs**: `meraki.list_vlans`
- **Update Network**: `meraki.update_network`
- **Bind Network to Template**: `meraki.bind_template`
- **Claim Device**: `meraki.claim_device`

**Note**: For most operations, HTTP Request activities are more flexible and complete.

### 7. Table Activities

#### Create Table
Initialize empty tables for data collection.

**Type**: `table.create_table`

#### Add Row to Table
Append data to existing tables.

**Type**: `table.add_row`

### 8. File Operations

#### File Upload
Upload files to workflow storage.

**Type**: `file.upload`

#### File Download
Download files from URLs or storage.

**Type**: `file.download`

### 9. Email Activities

#### Send Email
Send email notifications.

**Type**: `email.send_email`

**Properties**:
```json
{
  "from_address": "workflows@university.edu",
  "to_address": "admin@university.edu",
  "subject": "Device Reboot Complete",
  "message_body": "Successfully rebooted devices: $activity.script.output.script_queries.device_list$",
  "content_type": "text/plain"
}
```

## Activity Best Practices

### 1. Naming Conventions
- Use descriptive display names
- Include operation type in name (GET, POST, Filter, etc.)
- Reference the target resource

### 2. Error Handling
- Set `continue_on_failure: true` for non-critical activities
- Use condition blocks to check status codes
- Implement retry logic for rate-limited operations

### 3. Timeouts
- Device operations: 180+ seconds
- API calls: 60-180 seconds
- Python scripts: 60-300 seconds depending on complexity

### 4. Variable Usage
- Use meaningful variable names
- Scope variables appropriately (local vs global)
- Store API keys as secure_string type

### 5. Performance
- Minimize API calls in loops
- Use batch operations when available
- Consider rate limiting in design

### 6. Security
- Never hardcode API keys
- Use secure_string variables
- Validate inputs in Python scripts
- Sanitize data before API calls

## Common Activity Patterns

### 1. API Call with Error Handling
```json
[
  {
    "type": "web-service.http_request",
    "properties": {
      "continue_on_error_status_code": true
    }
  },
  {
    "type": "logic.if_else",
    "condition": {
      "left_operand": "$activity.api_call.output.status_code$",
      "operator": "eq", 
      "right_operand": 200
    }
  }
]
```

### 2. Device Iteration Pattern
```json
[
  {
    "type": "web-service.http_request",
    "purpose": "Get devices"
  },
  {
    "type": "python3.script",
    "purpose": "Filter device list"
  },
  {
    "type": "logic.for_each",
    "source": "filtered_devices",
    "actions": [
      {
        "type": "web-service.http_request",
        "purpose": "Process individual device"
      }
    ]
  }
]
```

### 3. Rate Limiting Pattern
```json
[
  {
    "type": "web-service.http_request",
    "purpose": "API call"
  },
  {
    "type": "core.sleep",
    "properties": {
      "sleep_interval": 5
    }
  }
]
```