# Landlord Watch - API Research

## Spain Data Sources

### 1. Catastro WSICE (Web Services)

**Base URL:** `https://www.catastro.hacienda.gob.es/wsice/`

**Available Endpoints:**
- `GET /municipio?provincia={name}` - List municipalities by province
- `POST /rc` - Get property details by coordinates or cadastral reference

**Authentication:** None required (public service)

**Rate Limits:** No official limit documented, but recommended to add delays

**Data Available:**
- Cadastral reference (refcat)
- Property address
- Coordinates (lat/lon)
- Property type (residential, commercial, industrial)
- Surface area
- Tax value

**Implementation:** See `src/scripts/catastro-api.ts`

---

### 2. INE Spain (Instituto Nacional de Estadística)

**Base URL:** `https://servicios.ine.es/wstempus/js/EN/`

**Important Datasets:**
- **25171:** Housing Price Index (general)
- **25172:** Housing Price Index (new housing)
- **25173:** Housing Price Index (used housing)
- **3544:** Rental prices by municipality

**Usage Example:**
```
GET https://servicios.ine.es/wstempus/js/EN/DATOS_TABLA/25171?date=20200101:20241231
```

**Authentication:** None required

**Rate Limits:** ~1 request/second recommended

**Data Available:**
- Price indices over time
- By autonomous community
- By province
- By municipality (for rent data)

**Implementation:** See `src/scripts/ine-api.ts`

---

### 3. Estadística Registral Inmobiliaria (Banco de España)

**URL:** https://www.bde.es/wbe/en/estadisticas/anuncios/microdatos-de-la-estadistica-registral-inmobiliaria-prop-231888e6d1bdb91.html

**Data Available:**
- Property transaction records
- Buyer type (natural vs legal person)
- Transaction prices
- Geographic location

**Format:** CSV/Excel microdata (requires processing)

---

## Portugal Data Sources

### 1. dados.gov.pt (Open Data Portal)

**Base URL:** `https://dados.gov.pt/api/`

**Important Resources:**
- Property transaction records
- Housing price data
- Geographic identifiers

**API Endpoint:**
```
GET https://dados.gov.pt/api/3/action/datastore_search?resource_id={resource_id}
```

**Data Available:**
- Transaction prices
- Property type
- Municipality, parish (freguesia)
- Date of transaction
- Coordinates (when available)

**Implementation:** See `src/scripts/portugal-api.ts`

---

### 2. INE Portugal

**URL:** https://www.ine.pt/

**Available Data:**
- Housing price indices
- Rental statistics
- Property transactions

**Note:** More detailed data may require direct request to INE

---

## Fund Identification Strategies

Since explicit data about fund ownership is often not directly available:

### 1. Pattern Analysis
- **Volume:** Properties purchased in bulk (>10 in same area within 6 months)
- **Frequency:** Multiple purchases by same entity
- **SICAV Detection:** Look for patterns in company names (SICAV, FI, REIF structures)

### 2. Land Registry Analysis
- Cross-reference with company registries
- Identify special purpose vehicles (SPVs)
- Track corporate ownership chains

### 3. External Datasets
- Commercial databases (Scenarium, Informa D&B)
- EU beneficial ownership registers
- Real estate fund registrations

---

## Recommended Data Pipeline

```typescript
// 1. Daily Cron Jobs
async function dailyETL() {
  // Fetch new cadastral data
  await syncCatastroData()
  
  // Update price indices
  await syncINEPrices()
  
  // Check Portugal open data
  await syncPortugalData()
  
  // Run fund identification algorithm
  await identifyFundPurchases()
}

// 2. Weekly Deep Sync
async function weeklySync() {
  // Full refresh of all data
  await fullSync()
  
  // Update aggregations
  await recalculateZoneStats()
}
```

---

## Data Quality Notes

| Source | Update Frequency | Reliability | Coverage |
|--------|-----------------|-------------|----------|
| Catastro | Real-time | High | Spain only |
| INE ES | Monthly/Quarterly | High | Spain only |
| dados.gov.pt | Variable | Medium | Portugal partial |
| INE PT | Annual | High | Portugal only |

---

## Next Steps

1. **Immediate:** Set up Prisma migrations and local DB
2. **Short-term:** Implement Catastro WSICE integration
3. **Medium-term:** INE Spain API integration for rent data
4. **Long-term:** Fund identification algorithm development
