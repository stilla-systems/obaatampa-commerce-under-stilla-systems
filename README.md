# Obaatampa Commerce

A retail operations and inventory management platform by Stilla Systems.

## Project status

Foundation setup is in progress. The initial implementation will establish the application structure, secure workspace access, product catalogue, inventory workflows, and controlled imports from the existing product workbook.

## Data integrity

Imported stock quantities are treated as an initial snapshot and must be reconciled against POSNIC before being treated as live inventory. Product ingredients, benefits, and usage information must be verified against reliable product or manufacturer sources; unknown information will remain marked as unverified.

## Planned integrations

- Supabase for application data and authentication
- Vercel for deployment
- POSNIC for inventory reconciliation and synchronization, subject to confirming supported integration methods
- WhatsApp and ElevenLabs for customer conversations and the product guidance experience, after secure backend integration is established
