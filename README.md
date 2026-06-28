
# Inventory Stocktake Web App

## Features

- Search inventory using partial product code
- Reads inventory directly from Excel
- Displays:
  - Product Name
  - Product Code
  - System Stock Amount
- Enter physical stock count
- Automatically calculates variance
- Saves results into results.xlsx
- Displays submitted results in a HTML table

## Setup

1. Install Python

2. Install packages:

pip install -r requirements.txt

3. Place these files in the project folder:
- inventory.xlsx
- results.xlsx

4. Run:

python app.py

5. Open browser:

http://127.0.0.1:5000
