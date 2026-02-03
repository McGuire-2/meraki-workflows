# Meraki Workflows JSON Schema Reference

This document provides a comprehensive reference for the JSON schema structure used in Meraki Workflows, which is based on the SecureX/XDR orchestration workflow format.

## Top-Level Workflow Object Structure

```json
{
  "workflow": {
    "unique_name": "definition_workflow_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    "name": "workflow-name",
    "title": "Display Title",
    "type": "generic.workflow",
    "base_type": "workflow",
    "variables": [...],
    "properties": {...},
    "object_type": "definition_workflow",
    "actions": [...],
    "categories": [...]
  },
  "categories": {...},
  "targets": {...},
  "runtime_users": {...},
  "triggers": {...},
  "schedules": {...},
  "atomic_workflows": [...]
}
```

## Workflow Unique Names

All workflow unique names follow the pattern: `definition_workflow_` followed by a 27-character alphanumeric ID:
- Format: `definition_workflow_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX`
- Example: `definition_workflow_01PIEPKFEM37W3lKBkKny693Y2zu4vMf00m`

## Variables

Variables define input parameters and workflow-scoped data storage.

### Variable Structure

```json
{
  "schema_id": "datatype.string|datatype.secure_string|datatype.integer|datatype.boolean",
  "properties": {
    "value": "default_value",
    "scope": "local|global|input|output",
    "name": "Variable Name",
    "type": "datatype.string",
    "is_required": true|false,
    "is_invisible": true|false
  },
  "unique_name": "variable_workflow_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "object_type": "variable_workflow"
}
```

### Variable Types

- `datatype.string` - Text string
- `datatype.secure_string` - Encrypted string (for API keys, passwords)
- `datatype.integer` - Numeric integer
- `datatype.boolean` - True/false boolean
- `datatype.large_string` - Large text (up to 10MB)

### Variable Scopes

- `local` - Available within the workflow only
- `global` - Available across workflows
- `input` - Input parameter for the workflow
- `output` - Output from the workflow

## Activities

Activities are the building blocks that perform actions within workflows.

### Activity Base Structure

```json
{
  "unique_name": "definition_activity_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "name": "Activity Type",
  "title": "Activity Display Title",
  "type": "activity.type",
  "base_type": "activity",
  "properties": {
    "continue_on_failure": true|false,
    "display_name": "Activity Display Name",
    "skip_execution": true|false,
    "action_timeout": 180
  },
  "object_type": "definition_activity"
}
```

## Core Activity Types

### 1. HTTP Request Activity

Used for making API calls to Meraki Dashboard API:

```json
{
  "unique_name": "definition_activity_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "name": "HTTP Request",
  "title": "API Call Description",
  "type": "web-service.http_request",
  "base_type": "activity",
  "properties": {
    "accept": "application/json",
    "action_timeout": 180,
    "allow_auto_redirect": true,
    "content_type": "application/json",
    "continue_on_error_status_code": false,
    "continue_on_failure": false,
    "custom_headers": [
      {
        "name": "X-Cisco-Meraki-API-Key",
        "value": "$workflow.definition_workflow_XXX.local.variable_workflow_XXX$"
      }
    ],
    "display_name": "GET Network Devices",
    "method": "GET|POST|PUT|DELETE",
    "relative_url": "/networks/{networkId}/devices",
    "runtime_user": {
      "override_target_runtime_user": false,
      "target_default": true
    },
    "skip_execution": false,
    "target": {
      "override_workflow_target": true,
      "target_id": "definition_target_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
    }
  },
  "object_type": "definition_activity"
}
```

### 2. Python Script Activity

For data processing and logic:

```json
{
  "unique_name": "definition_activity_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "name": "Execute Python Script",
  "title": "Script Description",
  "type": "python3.script",
  "base_type": "activity",
  "properties": {
    "action_timeout": 180,
    "continue_on_failure": false,
    "display_name": "Filter MR Devices",
    "script": "devices = $activity.definition_activity_XXX.output.response_body$\nfiltered = [d for d in devices if 'MR' in d.get('model', '')]\nprint(f'Found {len(filtered)} MR devices')",
    "script_queries": [
      {
        "script_query": "filtered",
        "script_query_name": "filtered_devices",
        "script_query_type": "string"
      }
    ],
    "skip_execution": false
  },
  "object_type": "definition_activity"
}
```

### 3. JSON Path Query Activity

For extracting data from JSON responses:

```json
{
  "unique_name": "definition_activity_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "name": "JSONPath Query",
  "title": "Extract Device Serials",
  "type": "corejava.jsonpathquery",
  "base_type": "activity",
  "properties": {
    "action_timeout": 180,
    "continue_on_failure": false,
    "display_name": "Extract Device Serials",
    "input_json": "$activity.definition_activity_XXX.output.response_body$",
    "jsonpath_queries": [
      {
        "jsonpath_query": "$[*].serial",
        "jsonpath_query_name": "device_serials",
        "jsonpath_query_type": "string"
      }
    ],
    "skip_execution": false
  },
  "object_type": "definition_activity"
}
```

## Logic Activities

### For Each Loop

```json
{
  "unique_name": "definition_activity_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "name": "For Each",
  "title": "Process Each Device",
  "type": "logic.for_each",
  "base_type": "activity",
  "properties": {
    "continue_on_failure": false,
    "display_name": "For Each Device",
    "skip_execution": false,
    "source_array": "$activity.definition_activity_XXX.output.script_queries.filtered_devices$"
  },
  "object_type": "definition_activity",
  "actions": [
    // Nested activities here
  ]
}
```

### Conditional Logic

```json
{
  "unique_name": "definition_activity_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "name": "Condition Block",
  "title": "Check Device Type",
  "type": "logic.if_else",
  "base_type": "activity",
  "properties": {
    "continue_on_failure": false,
    "display_name": "Is Access Point?",
    "skip_execution": false
  },
  "object_type": "definition_activity",
  "blocks": [
    {
      "unique_name": "definition_activity_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
      "name": "Condition Branch",
      "title": "Is MR Device",
      "type": "logic.condition_block",
      "base_type": "activity",
      "properties": {
        "condition": {
          "left_operand": "$activity.definition_activity_XXX.input.source_array[@].model$",
          "operator": "mw",
          "right_operand": "MR"
        },
        "continue_on_failure": false,
        "display_name": "Is MR Device",
        "skip_execution": false
      },
      "object_type": "definition_activity",
      "actions": [
        // Actions for true condition
      ]
    }
  ]
}
```

## Variable Reference Syntax

Variables are referenced using this syntax:
- Workflow variables: `$workflow.{workflow_unique_name}.local.{variable_unique_name}$`
- Activity outputs: `$activity.{activity_unique_name}.output.{property_name}$`
- For Each iterations: `$activity.{foreach_unique_name}.input.source_array[@].{property}$`

### Common Variable References

```json
// Workflow variable
"$workflow.definition_workflow_01PIEPKFEM37W3lKBkKny693Y2zu4vMf00m.local.variable_workflow_01PIEPKF8V1710pMo4xTY8s3woditBIOEso$"

// HTTP Response body
"$activity.definition_activity_01MYFQVJOCU091pVFNiI8XStRXheBTcAgE5.output.response_body$"

// HTTP Status code
"$activity.definition_activity_01MYFQVJOCU091pVFNiI8XStRXheBTcAgE5.output.status_code$"

// Python script output
"$activity.definition_activity_01PIEPP9AJDGQ5AdRgD0BEl30a4C1zvpcVd.output.script_queries.EC2_Instance$"

// For Each current item property
"$activity.definition_activity_01MYFQWPUO4RE0bX30T7nr6anXJEDcU80Oy.input.source_array[@].serial$"
```

## Targets

Targets define connection endpoints for activities.

### HTTP Endpoint Target (for Meraki API)

```json
{
  "definition_target_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX": {
    "unique_name": "definition_target_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    "name": "Meraki API",
    "title": "Meraki Dashboard API",
    "type": "web-service.endpoint",
    "base_type": "target",
    "object_type": "definition_target",
    "properties": {
      "disable_certificate_validation": false,
      "display_name": "Meraki Dashboard API",
      "host": "api.meraki.com",
      "ignore_proxy": false,
      "no_runtime_user": true,
      "path": "/api/v1",
      "protocol": "https"
    }
  }
}
```

## Workflow Properties

```json
"properties": {
  "atomic": {
    "is_atomic": false
  },
  "delete_workflow_instance": false,
  "description": "Workflow description text",
  "display_name": "Workflow Display Name",
  "runtime_user": {
    "override_target_runtime_user": false,
    "specify_on_workflow_start": false,
    "target_default": true
  },
  "target": {
    "execute_on_target_group": false,
    "execute_on_workflow_target": false,
    "no_target": true,
    "specify_on_workflow_start": false
  }
}
```

## Common Operators for Conditions

- `eq` - equals
- `ne` - not equals
- `gt` - greater than
- `ge` - greater than or equal
- `lt` - less than
- `le` - less than or equal
- `mw` - contains/matches wildcard
- `nmw` - does not contain
- `sw` - starts with
- `ew` - ends with

## Error Handling

Activities can be configured for error handling:
- `continue_on_failure: true` - Workflow continues if activity fails
- `continue_on_error_status_code: true` - HTTP requests continue on non-2xx status codes

## Best Practices

1. **Unique Names**: Always generate unique identifiers for all objects
2. **Timeouts**: Set appropriate timeouts (default 180 seconds)
3. **Error Handling**: Plan for failure scenarios
4. **Variable Scoping**: Use local scope unless global access is needed
5. **Rate Limiting**: Consider Meraki API rate limits (especially device operations)
6. **Security**: Use secure_string type for API keys and sensitive data
7. **Naming**: Use descriptive display names for maintainability