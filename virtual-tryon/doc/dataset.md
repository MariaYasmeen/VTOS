# Dataset

## Structure
- PNGs with transparent backgrounds for garments
- Categories: kameez, shalwar, dupatta, waistcoat, full_suit
- Metadata: size options, color variants, brand, SKU, anchor points

## Storage
- `app/assets/` for local samples
- Production: object storage (S3-compatible) with CDN

## Annotation (Future)
- Anchor points for overlay alignment (e.g., shoulders, waist)
- Layering order per garment type

## Import/Export
- CSV/JSON definitions for batch import
- Admin API endpoints for CRUD