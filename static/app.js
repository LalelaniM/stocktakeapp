
let sizeVariances = [];
let currentSizeIndex = 0;
let currentSizes = [];
let currentProduct = null;

async function searchProduct() {

    const code =
        document.getElementById("productCode").value;

    const response = await fetch("/search", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            code: code
        })

    });

    const data = await response.json();

    const section =
        document.getElementById("productSection");

    if (!data.success) {

        section.innerHTML =
            "<p class='error'>No product found.</p>";

        return;
    }

    currentProduct = data.product;

    section.innerHTML = `

        <div class="product-card">

            <p>
                <strong>Name:</strong>
                ${data.product.name}
            </p>

            <p>
                <strong>Code:</strong>
                ${data.product.code}
            </p>

            <p>
                <strong>System Amount:</strong>
                ${data.product.system_amount}
            </p>

            <input
                type="number"
                id="physicalAmount"
                placeholder="Physical count">

            <button onclick="submitCount()">
                Submit
            </button>

        </div>
    `;
}

async function submitCount() {

    const physicalAmount =
        parseFloat(
            document.getElementById("physicalAmount").value
        );

    const systemAmount =
        parseFloat(currentProduct.system_amount);

    // RESET previous entry data
    sizeVariances = [];
    currentSizeIndex = 0;
    currentSizes = [];

    // If counts are NOT equal
    // go through sizes
    if (physicalAmount !== systemAmount) {

        currentSizes = currentProduct.sizes;

        // Save original total entered
        window.originalPhysicalAmount =
            physicalAmount;

        showNextSize();

        return;
    }

    // If counts match exactly
    finishSubmission(physicalAmount);
}

function showNextSize() {

    // Finished all sizes
    if (currentSizeIndex >= currentSizes.length) {

        finishSubmission(window.originalPhysicalAmount);

        return;
    }

    const sizeItem = currentSizes[currentSizeIndex];

    if (!sizeItem) {
        return;
    }

    const section =
        document.getElementById("productSection");

    section.innerHTML = `

        <div class="product-card">

            <h3>${sizeItem.size}</h3>

            <p>
                System Amount:
                ${sizeItem.system_amount}
            </p>

            <input
                type="number"
                id="sizePhysical"
                placeholder="Physical amount">

            <button onclick="submitSize()">
                Next
            </button>

        </div>
    `;
}


function submitSize() {

    const sizeItem =
        currentSizes[currentSizeIndex];

    if (!sizeItem) {
        return;
    }

    const input =
        document.getElementById("sizePhysical");

    const physical =
        parseFloat(input.value || 0);

    const difference =
        physical - sizeItem.system_amount;

    if (difference !== 0) {

        let varianceText = "";

        if (difference > 0) {

            varianceText =
                `${sizeItem.size} +${difference}`;

        } else {

            varianceText =
                `${sizeItem.size} ${difference}`;
        }

        sizeVariances.push(varianceText);
    }

    currentSizeIndex++;

    showNextSize();
}


async function finishSubmission(physicalAmount) {

    const response = await fetch("/submit", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            name: currentProduct.name,
            code: currentProduct.code,
            system_amount: currentProduct.system_amount,
            physical_amount: physicalAmount,
            size_variances: sizeVariances.join(", ")

        })

    });

    const data = await response.json();

    const table =
        document.querySelector("#resultsTable tbody");

    const row = `
        <tr>
            <td>${data.row.name}</td>
            <td>${data.row.code}</td>
            <td>${data.row.system}</td>
            <td>${data.row.physical}</td>
            <td>${data.row.variance}</td>
            <td>${data.row.size_variances}</td>
        </tr>
    `;

    table.innerHTML += row;
}

// Press Enter in search box
document.getElementById("productCode").addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        searchProduct();
    }

});


// Press Enter in physical count box
document.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {

        const physicalInput = document.getElementById("physicalAmount");

        // Only submit if physical amount input exists
        if (physicalInput) {
            submitCount();
        }
    }

});

function showResults() {

    const table = document.getElementById("resultsTable");

    table.scrollIntoView({
        behavior: "smooth"
    });

}
