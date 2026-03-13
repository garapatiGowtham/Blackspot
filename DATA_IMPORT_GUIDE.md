# Data Import Guide

## How to Import Your Blackspot Data

### Step 1: Prepare Your Excel File

Save your blackspot data as an Excel file (.xlsx) in a location you can easily access, for example:
- `C:\Blackspot\data\blackspots.xlsx`

The Excel file should have these columns:
- Sl. No.
- Name of the District (Traffic Unit)
- Name of Jurisdictional Police Station
- Type of Roads (NH/SH/MDR/ORs)
- Name of the location/place
- Starting from (Km)
- Ending to (Km)
- Number of Accidents columns (2023, 2024, 2025, Total)
- Number of Fatalities columns (2023, 2024, 2025, Total)
- Latitude
- Longitude

### Step 2: Run the Import Script

Open PowerShell in the backend directory and run:

```powershell
cd C:\Blackspot\backend
node scripts/importBlackspots.js "C:\path\to\your\blackspots.xlsx"
```

For example:
```powershell
node scripts/importBlackspots.js "C:\Blackspot\data\blackspots.xlsx"
```

### Step 3: What the Script Does

The import script will:
1. ✅ Connect to your MongoDB database
2. ✅ Read the Excel file
3. ✅ Create blackspot records with exact coordinates
4. ✅ Generate sample accident records for each blackspot (distributed across years)
5. ✅ Link accidents to their respective blackspots
6. ✅ Calculate severity levels automatically
7. ✅ Show progress for each imported blackspot

### Step 4: Verify the Import

After running the import:
1. Refresh your browser at http://localhost:3000
2. Login as Admin or Field Officer
3. View the map - you should see all your blackspots displayed
4. Click on individual blackspots to see the accident data

## Alternative: Convert Images to Excel

If you only have the images:

### Option 1: Manual Entry (Small Dataset)
Create an Excel file with the column structure above and copy the data

### Option 2: Use OCR Tool
1. Use an OCR tool to extract text from images
2. Copy to Excel
3. Clean up any formatting issues
4. Run the import script

### Option 3: I Can Help
Send me the actual Excel file (.xlsx) or copy-paste the data in a format I can work with, and I'll ensure the import script works perfectly with your data structure.

## Troubleshooting

### "Invalid coordinates"
- Check that Latitude and Longitude columns have proper decimal values
- Latitude should be between 10-20 (for India)
- Longitude should be between 70-90 (for India)

### "Cannot find file"
- Make sure the file path is correct
- Use quotes around paths with spaces: `"C:\My Files\data.xlsx"`

### "Field officer not found"
- The script will automatically create one if needed

## After Import

Once imported, you can:
- ✅ View all blackspots on the interactive map
- ✅ See accident statistics in the admin dashboard
- ✅ Export the data back to Excel (with additional details)
- ✅ Add new field-reported accidents that will link to these blackspots
