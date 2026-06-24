(() => {
    const ordersBody = document.getElementById("ordersBody");
    const orderForm = document.getElementById("orderForm");
    const statusMessage = document.getElementById("statusMessage");
    const antiForgeryToken = orderForm.querySelector('input[name="__RequestVerificationToken"]');

    const connection = new signalR.HubConnectionBuilder()
        .withUrl("/orderHub")
        .withAutomaticReconnect()
        .build();

    connection.on("ReceiveOrder", function (order) {
        appendOrderRow(order);
    });

    connection.start().catch(function (error) {
        console.error(error.toString());
        setStatus("SignalR connection failed.", true);
    });

    orderForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const order = {
            name: document.getElementById("Name").value.trim(),
            itemName: document.getElementById("ItemName").value.trim(),
            count: parseInt(document.getElementById("Count").value, 10)
        };

        try {
            const response = await fetch("/Home/Create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "RequestVerificationToken": antiForgeryToken.value
                },
                body: JSON.stringify(order)
            });

            if (!response.ok) {
                const error = await response.json().catch(() => null);
                throw new Error(error?.message || "Unable to create order.");
            }

            orderForm.reset();
            document.getElementById("Count").value = 1;
            setStatus("Order submitted successfully.", false);
        } catch (error) {
            console.error(error);
            setStatus(error.message, true);
        }
    });

    function appendOrderRow(order) {
        const row = document.createElement("tr");
        row.classList.add("order-row-enter");
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${escapeHtml(order.name)}</td>
            <td>${escapeHtml(order.itemName)}</td>
            <td>${order.count}</td>
        `;
        ordersBody.appendChild(row);
    }

    function setStatus(message, isError) {
        statusMessage.textContent = message;
        statusMessage.className = isError ? "mt-3 small text-danger" : "mt-3 small text-success";
    }

    function escapeHtml(value) {
        return String(value)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;");
    }
})();
