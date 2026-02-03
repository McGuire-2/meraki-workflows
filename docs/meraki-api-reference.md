# Meraki Dashboard API v1 Reference

This document catalogs the most common Meraki Dashboard API v1 endpoints that university network administrators would typically need in their workflows.

## Base URL

All API requests use the base URL: `https://api.meraki.com/api/v1`

## Authentication

All requests require the `X-Cisco-Meraki-API-Key` header with a valid Meraki API key.

## Core Organizational Operations

### 1. List Organizations
**Endpoint**: `GET /organizations`
- **Purpose**: Retrieve all organizations accessible by the API key
- **Parameters**: None required
- **Rate Limit**: Standard
- **Use Cases**: Initial discovery, multi-org environments

### 2. List Networks in Organization
**Endpoint**: `GET /organizations/{organizationId}/networks`
- **Purpose**: Get all networks within an organization
- **Parameters**: 
  - `organizationId` (required) - Organization identifier
- **Rate Limit**: Standard
- **Use Cases**: Network discovery, bulk operations across campus

## Device Management Operations

### 3. List Network Devices
**Endpoint**: `GET /networks/{networkId}/devices`
- **Purpose**: Retrieve all devices in a specific network
- **Parameters**:
  - `networkId` (required) - Network identifier
- **Response**: Array of device objects with serial, model, name, etc.
- **Use Cases**: Device inventory, filtering by device type

### 4. Reboot Device (CRITICAL for Demo)
**Endpoint**: `POST /devices/{serial}/reboot`
- **Purpose**: Reboot a specific device
- **Parameters**:
  - `serial` (required) - Device serial number
- **Rate Limit**: 1 request per 60 seconds per device
- **Response**: `{"success": true}`
- **Use Cases**: Troubleshooting, maintenance schedules, incident response

### 5. Claim Device into Network
**Endpoint**: `POST /networks/{networkId}/devices/claim`
- **Purpose**: Add devices to a network
- **Parameters**:
  - `networkId` (required)
  - Body: `{"serials": ["Q2XX-XXXX-XXXX"]}`
- **Use Cases**: Device onboarding, network expansions

### 6. Update Device Management Interface
**Endpoint**: `PUT /devices/{serial}/managementInterface`
- **Purpose**: Configure device management settings
- **Parameters**:
  - `serial` (required)
  - Body: Management interface configuration
- **Use Cases**: Network reconfiguration, VLAN changes

## Wireless Operations

### 7. List SSIDs
**Endpoint**: `GET /networks/{networkId}/wireless/ssids`
- **Purpose**: Get all wireless SSIDs in a network
- **Parameters**:
  - `networkId` (required)
- **Response**: Array of SSID configurations (0-14)
- **Use Cases**: Wireless auditing, SSID management

### 8. Update SSID Configuration
**Endpoint**: `PUT /networks/{networkId}/wireless/ssids/{number}`
- **Purpose**: Modify SSID settings
- **Parameters**:
  - `networkId` (required)
  - `number` (required) - SSID number (0-14)
  - Body: SSID configuration object
- **Common Fields**:
  ```json
  {
    "name": "Campus-WiFi",
    "enabled": true,
    "authMode": "psk",
    "psk": "password123",
    "encryptionMode": "wpa",
    "wpaEncryptionMode": "WPA2 only"
  }
  ```
- **Use Cases**: Password changes, enabling/disabling SSIDs, security updates

### 9. List Wireless Clients
**Endpoint**: `GET /networks/{networkId}/wireless/clients`
- **Parameters**:
  - `networkId` (required)
  - `timespan` (optional) - Time range in seconds (max 2592000)
  - `ssid` (optional) - Filter by SSID name
- **Use Cases**: User monitoring, capacity planning

## Client Operations

### 10. List Network Clients
**Endpoint**: `GET /networks/{networkId}/clients`
- **Purpose**: Get clients across all device types in network
- **Parameters**:
  - `networkId` (required)  
  - `timespan` (optional) - Time range in seconds
  - `mac` (optional) - Filter by MAC address
- **Response**: Array of client objects with usage, VLAN, device info
- **Use Cases**: User tracking, bandwidth analysis, security investigations

### 11. Block Client
**Endpoint**: `PUT /networks/{networkId}/clients/{clientId}/policy`
- **Purpose**: Block or allow a specific client
- **Parameters**:
  - `networkId` (required)
  - `clientId` (required) - Client identifier
  - Body: `{"devicePolicy": "Blocked"|"Normal"}`
- **Use Cases**: Security incident response, access control

## Firmware Management

### 12. Get Firmware Upgrades
**Endpoint**: `GET /organizations/{organizationId}/firmware/upgrades`
- **Purpose**: Check firmware upgrade status across organization
- **Parameters**:
  - `organizationId` (required)
- **Use Cases**: Maintenance planning, compliance checking

### 13. Schedule Firmware Upgrade
**Endpoint**: `POST /networks/{networkId}/firmwareUpgrades`
- **Purpose**: Schedule firmware upgrades for network devices
- **Parameters**:
  - `networkId` (required)
  - Body: Upgrade schedule configuration
- **Example Body**:
  ```json
  {
    "products": {
      "wireless": {
        "nextUpgrade": {
          "time": "2024-03-15T02:00:00Z",
          "toVersion": "28.7.1"
        }
      }
    }
  }
  ```
- **Use Cases**: Planned maintenance, security patches

## Switch Operations

### 14. List Switch Ports
**Endpoint**: `GET /devices/{serial}/switch/ports`
- **Purpose**: Get configuration of all switch ports
- **Parameters**:
  - `serial` (required) - Switch serial number
- **Use Cases**: Port auditing, VLAN management

### 15. Update Switch Port
**Endpoint**: `PUT /devices/{serial}/switch/ports/{portId}`
- **Purpose**: Configure a specific switch port
- **Parameters**:
  - `serial` (required)
  - `portId` (required)
  - Body: Port configuration
- **Use Cases**: VLAN assignments, port security, PoE settings

## Security Operations

### 16. List L3 Firewall Rules
**Endpoint**: `GET /networks/{networkId}/appliance/firewall/l3FirewallRules`
- **Purpose**: Get Layer 3 firewall rules
- **Use Cases**: Security auditing, compliance

### 17. Update L3 Firewall Rules
**Endpoint**: `PUT /networks/{networkId}/appliance/firewall/l3FirewallRules`
- **Purpose**: Modify firewall rules
- **Parameters**:
  - Body: Array of firewall rule objects
- **Use Cases**: Security policy enforcement, incident response

### 18. List Content Filtering Rules
**Endpoint**: `GET /networks/{networkId}/appliance/contentFiltering`
- **Purpose**: Get content filtering configuration
- **Use Cases**: Policy compliance, access control

## Event and Monitoring Operations

### 19. List Security Events
**Endpoint**: `GET /organizations/{organizationId}/appliance/security/events`
- **Purpose**: Retrieve security events (IDS, malware, etc.)
- **Parameters**:
  - `organizationId` (required)
  - `t0` (optional) - Start time
  - `t1` (optional) - End time
  - `timespan` (optional) - Time range in seconds
- **Use Cases**: Security monitoring, incident investigation

### 20. List Event Types
**Endpoint**: `GET /organizations/{organizationId}/appliance/security/events/types`
- **Purpose**: Get available security event types
- **Use Cases**: Event filtering, alerting configuration

## University-Specific Use Cases by Endpoint

### Device Operations
- **Reboot Device**: Troubleshooting classroom APs, scheduled maintenance
- **List Devices**: Inventory management, filtering by building/floor
- **Claim Device**: Rapid deployment for new buildings/classrooms

### Wireless Operations  
- **Update SSID**: Seasonal password changes, guest network management
- **List Clients**: Capacity planning for events, troubleshooting connectivity
- **Block Client**: Handling security incidents, policy violations

### Security Operations
- **Security Events**: Monitoring for malware, suspicious activity
- **Firewall Rules**: Protecting sensitive research networks, compliance

### Firmware Operations
- **Schedule Upgrades**: Maintenance windows during breaks/summers
- **Check Status**: Ensuring security patches are applied

## Rate Limiting Considerations

- **Device Reboot**: 1 request per 60 seconds per device
- **General API**: 5 requests per second per organization
- **Burst Allowance**: 5x rate limit for short bursts

## Common Response Codes

- `200` - Success
- `201` - Created (POST operations)
- `202` - Accepted (async operations like reboot)
- `400` - Bad Request
- `401` - Unauthorized (API key issues)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Rate Limited

## Error Handling Best Practices

1. Always check HTTP status codes
2. Implement retry logic with exponential backoff for rate limits
3. Parse error messages from response body
4. Use `continue_on_error_status_code: true` when appropriate
5. Consider device reboot rate limits in loop operations