namespace SignalRLabs.Models;

public static class OrderStore
{
    private static readonly object SyncRoot = new();
    private static int _nextId = 1;

    public static List<Order> Orders { get; } = new();

    public static void Initialize()
    {
        lock (SyncRoot)
        {
            if (Orders.Count > 0)
            {
                return;
            }

            AddInternal(new Order { Name = "Laura", ItemName = "Food4", Count = 3 });
            AddInternal(new Order { Name = "Ben", ItemName = "Food2", Count = 1 });
            AddInternal(new Order { Name = "John", ItemName = "Food1", Count = 2 });
        }
    }

    public static Order Add(Order order)
    {
        lock (SyncRoot)
        {
            var newOrder = new Order
            {
                Id = _nextId++,
                Name = order.Name,
                ItemName = order.ItemName,
                Count = order.Count
            };

            Orders.Add(newOrder);
            return newOrder;
        }
    }

    private static void AddInternal(Order order)
    {
        order.Id = _nextId++;
        Orders.Add(order);
    }
}
