
from flask import Flask, render_template, request, jsonify
from openpyxl import load_workbook

app = Flask(__name__)

INVENTORY_FILE = "inventory.xlsx"
RESULTS_FILE = "results.xlsx"


def load_inventory():
    wb = load_workbook(INVENTORY_FILE, data_only=True)
    ws = wb[wb.sheetnames[0]]

    inventory = []

    for row in ws.iter_rows(min_row=2, values_only=True):

        name = str(row[1]).strip() if row[1] else ""
        code = str(row[2]).strip() if row[2] else ""
        amount = float(row[5]) if row[5] is not None else 0

        # Ignore duplicate blank-name rows
        if name != "":

            inventory.append({
                "name": name,
                "code": code,
                "amount": amount
            })

    return inventory


def search_product(partial_code):

    inventory = load_inventory()

    matching_rows = []

    for item in inventory:

        if partial_code.lower() in item["code"].lower():
            matching_rows.append(item)

    if not matching_rows:
        return None

    total_amount = sum(item["amount"] for item in matching_rows)

    # Build size list
    sizes = []

    for item in matching_rows:

        words = item["name"].split()

        # Last 2 words are usually the size
        size = " ".join(words[-2:])

        sizes.append({
            "size": size,
            "name": item["name"],
            "system_amount": item["amount"]
        })

    return {
        "name": matching_rows[0]["name"],
        "code": partial_code,
        "system_amount": total_amount,
        "sizes": sizes
    }


def save_result(
    name,
    code,
    system_amount,
    physical_amount,
    variance,
    size_variances
):

    wb = load_workbook(RESULTS_FILE)

    ws = wb[wb.sheetnames[0]]

    ws.append([
        name,
        code,
        system_amount,
        physical_amount,
        variance,
        size_variances
    ])

    wb.save(RESULTS_FILE)

    wb.close()

def load_results():
    wb = load_workbook(RESULTS_FILE, data_only=True)
    ws = wb[wb.sheetnames[0]]

    results = []

    for row in ws.iter_rows(min_row=2, values_only=True):
        if any(row):
            results.append({
                "name": row[0],
                "code": row[1],
                "system": row[2],
                "physical": row[3],
                "variance": row[4]
            })

    return results


@app.route("/")
def index():
    results = load_results()
    return render_template("index.html", results=results)


@app.route("/search", methods=["POST"])
def search():
    data = request.get_json()
    partial_code = data.get("code", "").strip()

    result = search_product(partial_code)

    if not result:
        return jsonify({"success": False})

    return jsonify({
        "success": True,
        "product": result
    })


@app.route("/submit", methods=["POST"])
def submit():

    data = request.get_json()

    name = data["name"]
    code = data["code"]
    system_amount = float(data["system_amount"])
    physical_amount = float(data["physical_amount"])

    size_variances = data.get("size_variances", "")

    difference = physical_amount - system_amount

    if difference > 0:
        variance = f"+{int(difference)}"
    elif difference < 0:
        variance = str(int(difference))
    else:
        variance = "0"

    save_result(
    name,
    code,
    system_amount,
    physical_amount,
    variance,
    size_variances
    )

    return jsonify({
        "success": True,
        "row": {
            "name": name,
            "code": code,
            "system": system_amount,
            "physical": physical_amount,
            "variance": variance,
            "size_variances": size_variances
        }
    })


if __name__ == "__main__":
    app.run(debug=True)
