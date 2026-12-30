# Add wellness goal management

## Purpose

Create and track personal wellness goals with target dates, progress values, and completion status.

## Module location

feature-modules/aurahealth30/wellness-goal-manager.js

## Capabilities

- Create records with generated identifiers.
- Retrieve records by identifier.
- List records with exact-field filtering.
- Update existing records.
- Remove records.
- Count records and clear the in-memory collection.

## Data handling

This module uses in-memory storage and does not connect to external
healthcare systems or retrieve medical records.

## Integration considerations

Before production use, connect this module to AuraHealth's approved
persistence layer and apply appropriate authentication, authorization,
privacy controls, and audit logging.

Any wellness information should remain under the user's control.
This module does not provide medical diagnosis or treatment advice.

## Exported members

- Feature key
- Feature title
- Feature description
- AuraHealthWellnessGoalManager service class
