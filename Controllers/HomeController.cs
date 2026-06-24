using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using SignalRLabs.Hubs;
using SignalRLabs.Models;

namespace SignalRLabs.Controllers;

public class HomeController : Controller
{
    private readonly IHubContext<OrderHub> _hubContext;

    public HomeController(IHubContext<OrderHub> hubContext)
    {
        _hubContext = hubContext;
    }

    [HttpGet]
    public IActionResult Index()
    {
        var orders = OrderStore.Orders;
        return View(orders);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Order order)
    {
        if (string.IsNullOrWhiteSpace(order.Name) || string.IsNullOrWhiteSpace(order.ItemName) || order.Count <= 0)
        {
            return BadRequest(new { message = "Please provide Name, ItemName, and a Count greater than 0." });
        }

        var createdOrder = OrderStore.Add(order);
        await _hubContext.Clients.All.SendAsync("ReceiveOrder", createdOrder);

        return Ok(createdOrder);
    }
}
